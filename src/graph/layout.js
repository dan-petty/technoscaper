// Places a graph on the ground plane with ELK (layered, nested groups, orthogonal edges). Mermaid x is world x, Mermaid y is world z.
import { straight } from './cables.js';
import { flows, split, turns, joints, guests, guest, pieces, rect, cost, along, islands, extent, direct, slack, room, tee } from './flows.js';
import ELK from 'https://cdn.jsdelivr.net/npm/elkjs@0.12.2/lib/elk.bundled.js/+esm';

const U = 100, elk = new ELK(), DIR = { TB: 'DOWN', TD: 'DOWN', BT: 'UP', LR: 'RIGHT', RL: 'LEFT' }, ROOT = '\u0000root', MAIN = '\u0000main', none = '[top=0,left=0,bottom=0,right=0]', WORK = 200, THIN = 2.5; // THIN: a drawing that is so many times as long as wide should turn a corner. ELK works in U steps per world unit. WORK: 13 ways to draw 16 boxes and 3 ways for 80, so that it takes about half a second
const pad = (t = 0, left = .36) => `[top=${(.36 + (t && .14)) * U},left=${left * U},bottom=${(.36 + t) * U},right=${.36 * U}]`;
const opt = { 'elk.algorithm': 'layered', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.json.edgeCoords': 'ROOT', 'elk.json.shapeCoords': 'ROOT',
  'elk.spacing.nodeNode': .55 * U, 'elk.spacing.edgeNode': .6 * U, 'elk.spacing.edgeEdge': .32 * U, 'elk.spacing.edgeLabel': .07 * U, 'elk.spacing.nodeSelfLoop': .3 * U, 'elk.spacing.componentComponent': .9 * U,
  'elk.layered.spacing.nodeNodeBetweenLayers': .62 * U, 'elk.layered.spacing.edgeNodeBetweenLayers': .5 * U, 'elk.layered.spacing.edgeEdgeBetweenLayers': .26 * U,
  'elk.layered.cycleBreaking.strategy': 'BFS_NODE_ORDER', 'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', 'elk.layered.thoroughness': 12, 'elk.aspectRatio': 1 };
/** The boxes and the nested groups of the blocks that has() names. wide: groups with room for a cable beside their name; their boxes stand at the right end. clear: groups with nothing behind their name. */
function tree(graph, size, options, has = () => true, wide = new Set(), clear = []) {
  const box = new Map(), top = [], direction = options['elk.direction'], turned = /DOWN|UP/.test(direction); // ELK turns the least size and the place of the boxes with the direction
  for (const g of graph.groups) { const t = size.title(g), w = wide.has(g.id), least = [t.width + (w ? 1.45 : .6), 1.7]; box.set(g.id, { id: g.id, children: [], layoutOptions: { ...opt, ...options, 'elk.padding': pad(t.height, clear.includes(g.id) ? t.width + .5 : undefined), 'elk.nodeSize.constraints': 'MINIMUM_SIZE', 'elk.nodeSize.minimum': `(${(turned ? least.reverse() : least).map(v => v * U)})`, 'elk.contentAlignment': w && { RIGHT: 'V_TOP H_RIGHT', DOWN: 'V_BOTTOM H_LEFT' }[direction] || 'V_TOP H_LEFT' } }); }
  for (const n of graph.nodes) box.set(n.id, { id: n.id, width: size.tile * U, height: size.tile * U, ports: graph.edges.flatMap((e, i) => (e.to === n.id && e.joint === i ? [{ id: 'j' + i, width: 0, height: 0 }] : [])) });
  for (const x of [...graph.groups, ...graph.nodes]) { const up = box.get(x.parent ?? x.group); if (up || has(x.id)) (up?.children || top).push(box.get(x.id)); }
  // A group with nothing in it is a plain node for ELK.
  for (const g of graph.groups) { const b = box.get(g.id); if (!b.children.length) { const t = size.title(g); delete b.children; delete b.layoutOptions; b.width = (t.width + .8) * U; b.height = 1.5 * U; } }
  return { box, top };
}
/** Runs ELK. Returns { w, d, at: every box as { x0, z0, x1, z1, level }, edges: every edge as { path, spot } }, in world units. */
async function run(layoutOptions, children, edges) {
  const out = await elk.layout({ id: ROOT, layoutOptions: { ...opt, ...layoutOptions }, children, edges }), at = new Map(), lines = new Map(), S = v => v / U;
  const walk = (b, level) => { for (const c of b.children || []) { at.set(c.id, { x0: S(c.x), z0: S(c.y), x1: S(c.x + c.width), z1: S(c.y + c.height), level }); walk(c, level + 1); } }; walk(out, 1);
  for (const o of out.edges) { const s = o.sections?.[0], l = o.labels?.[0]; if (s) lines.set(o.id, { path: [s.startPoint, ...(s.bendPoints || []), s.endPoint].map(q => [S(q.x), S(q.y)]), spot: l ? { x: S(l.x), z: S(l.y), w: S(l.width), h: S(l.height) } : null }); }
  return { w: S(out.width || U), d: S(out.height || U), at, edges: lines };
}
const end = e => (e.joint >= 0 ? 'j' + e.joint : e.to), line = (i, from, to, s) => ({ id: 'e' + i, sources: [from], targets: [to], labels: s ? [{ text: ' ', width: s.width * U, height: s.height * U, layoutOptions: { 'elk.edgeLabels.placement': 'CENTER' } }] : [] });
const move = ({ path, spot }, x, z) => ({ path: path.map(q => [q[0] + x, q[1] + z]), spot: spot && { ...spot, x: spot.x + x, z: spot.z + z } }), shift = (b, x, z) => ({ ...b, x0: b.x0 + x, x1: b.x1 + x, z0: b.z0 + z, z1: b.z1 + z });
/** The same drawing with x and z exchanged. */
const swap = r => ({ w: r.d, d: r.w, at: new Map([...r.at].map(([id, b]) => [id, { ...b, x0: b.z0, x1: b.z1, z0: b.x0, z1: b.x1 }])), edges: new Map([...r.edges].map(([id, { path, spot: s }]) => [id, { path: path.map(([x, z]) => [z, x]), spot: s && { x: s.z, z: s.x, w: s.h, h: s.w } }])) });
/** The same drawing, seen from behind. */
const flip = r => ({ ...r, at: new Map([...r.at].map(([id, b]) => [id, { ...b, z0: r.d - b.z1, z1: r.d - b.z0 }])), edges: new Map([...r.edges].map(([id, { path, spot: s }]) => [id, { path: path.map(([x, z]) => [x, r.d - z]), spot: s && { ...s, z: r.d - s.z - s.h } }])) });
const LOST = 1e4, square = path => pieces(path).every(([a, b]) => Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < .05);
/** How bad a drawing is: all its cables, what they do to the slabs, and its area on the screen, because a larger drawing has smaller models. A cable that ELK loses, or that goes across at a slant because a part of it is lost, counts more than all of this. ends: for each edge the outermost blocks at its two ends. */
const judge = (r, graph, size, ends) => { const cables = [...r.edges].map(([id, e]) => ({ path: straight(e.path), ends: ends[id.slice(1)] })), paths = cables.map(c => c.path), slabs = graph.groups.map(g => r.at.get(g.id)), names = graph.groups.map((g, i) => room(slabs[i], size.title(g), paths)); return paths.reduce((s, p, i) => s + cost(p, paths.slice(i + 1), names) + 3 * along(p, slabs), .06 * extent(r) ** 2 + LOST * (ends.length - paths.filter(square).length) + 6 * islands([...r.at].filter(([, b]) => b.level === 1), cables).length); };

/** All in one drawing. back(e): the edge runs against the direction of the drawing. */
function whole(graph, size, drawn, back, clear, fold = true) {
  const direction = { 'elk.direction': DIR[graph.direction] || 'RIGHT' }, chain = fold && !graph.groups.length && graph.nodes.length > 7; // a long chain without groups folds into rows
  // Keep the order of the text where ELK can: it refuses this option on nested groups.
  return run({ ...direction, 'elk.padding': pad(), 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES', ...(chain ? { 'elk.hierarchyHandling': 'SEPARATE_CHILDREN', 'elk.layered.wrapping.strategy': 'MULTI_EDGE', 'elk.layered.wrapping.additionalEdgeSpacing': .3 * U } : {}) },
    tree(graph, size, direction, undefined, undefined, clear).top, drawn.map((e, i) => line(i, ...(back(e) ? [e.to, e.from] : [e.from, end(e)]), size.label(e))));
}

/**
 * The side flows stand beside the main flow and come in across it. far: for each side flow, does it stand behind the main flow (at its low z, or at its low x when the main flow runs along z)?
 * ELK makes two drawings: first the main flow in a frame with a port for each cable that comes in, then the side flows around this frame. Both are read as if the main flow runs along x.
 */
async function around(graph, size, drawn, { top, main, sides, out = [] }, far, clear) {
  const ahead = DIR[graph.direction], flat = /RIGHT|LEFT/.test(ahead), view = flat ? r => r : swap, across = { 'elk.direction': flat ? 'DOWN' : 'RIGHT' }, [NEAR, FAR] = flat ? ['SOUTH', 'NORTH'] : ['EAST', 'WEST'];
  const place = id => (main.has(top(id)) ? null : far[sides.findIndex(s => s.has(top(id)))] ? FAR : NEAR), side = drawn.map(e => place(e.from) || place(e.to)), leaves = i => !place(drawn[i].from), ports = drawn.flatMap((e, i) => (side[i] && (leaves(i) || !place(e.to)) ? [i] : [])), mate = i => drawn[i][leaves(i) ? 'from' : 'to'], up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), home = id => (id ? [id, ...home(up.get(id))] : []), first = i => (drawn[i].joint >= 0 && !leaves(i) ? drawn[i].joint : i), only = ports.filter(i => first(i) === i); // joined cables come through one port
  const port = (id, i, at) => ({ id: id + i, width: 0, height: 0, ...at, layoutOptions: { 'elk.port.side': side[i] } }), fixed = { 'elk.portConstraints': 'FIXED_SIDE' }, tag = ({ spot: s }) => (s ? [{ x0: s.x, z0: s.z, x1: s.x + s.w, z1: s.z + s.h }] : []);
  const wide = new Set(flat ? [...ports.filter(i => side[i] === NEAR).flatMap(i => home(mate(i))), ...graph.groups.map(g => g.id).filter(id => place(id) === FAR)] : []); // a cable comes through the front edge of these slabs
  // The main flow. NETWORK_SIMPLEX fails on a frame with ports on its long sides.
  const options = { 'elk.direction': ahead, 'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF', 'elk.layered.crossingMinimization.greedySwitchHierarchical.type': 'TWO_SIDED' }, inner = tree(graph, size, options, id => main.has(id), wide, clear);
  for (const i of only) { const b = inner.box.get(mate(i)); b.ports = [...(b.ports || []).filter(p => p.id !== 'j' + i), port('t', i)]; b.layoutOptions = { ...b.layoutOptions, ...fixed }; }
  const one = view(await run(options, [{ id: MAIN, children: inner.top, ports: only.map(i => port('p', i)), layoutOptions: { ...opt, ...options, ...fixed, 'elk.padding': none } }], drawn.flatMap((e, i) => (!side[i] ? [line(i, e.from, end(e), size.label(e))] : only.includes(i) ? [line(i, 'p' + i, 't' + i)] : [])))), F = one.at.get(MAIN); one.at.delete(MAIN);
  for (const i of only) { const e = one.edges.get('e' + i), own = home(mate(i)), rest = [...one.edges.values()].filter(o => o !== e); e.path = direct(straight(e.path), [...[...one.at].filter(([id]) => !own.includes(id)).map(([, b]) => b), ...rest.flatMap(tag)], rest.map(o => o.path), .2); }
  for (const i of ports) one.edges.set('e' + i, one.edges.get('e' + first(i)));
  // The side flows. Those in front run against the layout direction, so that they end at the frame.
  const box = { id: MAIN, width: (flat ? F.x1 - F.x0 : F.z1 - F.z0) * U, height: (flat ? F.z1 - F.z0 : F.x1 - F.x0) * U, layoutOptions: { 'elk.portConstraints': 'FIXED_POS' }, ports: only.map(i => { const [x, z] = one.edges.get('e' + i).path[0], at = [(x - F.x0) * U, (z - F.z0) * U]; return port('p', i, flat ? { x: at[0], y: at[1] } : { x: at[1], y: at[0] }); }) };
  const kin = i => sides.findIndex(s => s.has(top(leaves(i) ? drawn[i].to : drawn[i].from))), against = i => (ports.includes(i) ? (side[i] === FAR) === leaves(i) : (side[i] === FAR) === !!out[kin(i)]); // against: ELK gets the edge the other way around
  const two = view(await run({ ...across, 'elk.padding': pad() }, [...sides.map((s, k) => ({ id: MAIN + k, children: tree(graph, size, across, id => s.has(id), wide, clear).top, layoutOptions: { ...opt, ...across, 'elk.padding': none } })), box], drawn.flatMap((e, i) => { const ends = [ports.includes(i) && leaves(i) ? 'p' + i : e.from, ports.includes(i) && !leaves(i) ? 'p' + first(i) : end(e)]; return side[i] ? [line(i, ...(against(i) ? ends.reverse() : ends), size.label(e))] : []; }))), M = two.at.get(MAIN);
  for (const id of [MAIN, ...sides.map((_, k) => MAIN + k)]) two.at.delete(id); for (const [i, p] of side.entries()) if (p && (ports.includes(i) ? p === NEAR : against(i))) two.edges.get('e' + i).path.reverse(); // the cable of a port runs to the frame here
  const at = new Map([...one.at].map(([id, b]) => [id, shift(b, M.x0 - F.x0, M.z0 - F.z0)])), edges = new Map([...one.edges].map(([id, e]) => [id, move(e, M.x0 - F.x0, M.z0 - F.z0)]));
  /** The frame is as deep as the main flow at its deepest place. So the side flows move closer, as far as nothing is in the way, and a cable keeps .6 for its arrow. */
  const closer = (p, k) => {
    const face = b => (k > 0 ? b : { ...b, z0: -b.z1, z1: -b.z0 }), mine = drawn.flatMap((e, i) => (side[i] === p ? ['e' + i] : [])); if (!mine.length) return 0;
    const things = [...[...two.at].filter(([id]) => place(id) === p).map(([, b]) => b), ...mine.flatMap(id => { const o = two.edges.get(id); return [...tag(o), ...pieces(o.path).slice(0, edges.has(id) ? -1 : undefined).map(s => rect(s))]; })], there = [...at.values(), ...[...edges].flatMap(([id, o]) => [...tag(o), ...pieces(o.path).slice(two.edges.has(id) ? 1 : 0).map(s => rect(s))])];
    return k * Math.max(0, Math.min(slack(things.map(face), there.map(face), .5), ...mine.filter(id => edges.has(id)).map(id => k * (edges.get(id).path[1][1] - two.edges.get(id).path.at(-2)[1]) - .6)));
  };
  const by = { [FAR]: closer(FAR, 1), [NEAR]: closer(NEAR, -1), [null]: 0 }, res = { w: two.w, d: two.d - by[FAR] + by[NEAR], at: new Map(), edges: new Map() };
  for (const [id, b] of [...two.at, ...at]) res.at.set(id, { ...shift(b, 0, by[place(id)] - by[FAR]), level: b.level - 1 }); // the frames are no level
  for (const [i, p] of side.entries()) {
    const id = 'e' + i, a = p && move(two.edges.get(id), 0, by[p] - by[FAR]), b = edges.has(id) && move(edges.get(id), 0, -by[FAR]); if (!a || !b) { res.edges.set(id, a || b); continue; }
    const u = a.path.slice(0, -1), v = b.path.slice(1), z = (u.at(-1)[1] + v[0][1]) / 2, path = [...u, [u.at(-1)[0], z], [v[0][0], z], ...v]; res.edges.set(id, { path: leaves(i) ? path.reverse() : path, spot: a.spot });
  }
  return view(res);
}

/**
 * graph: the result of parse(). sizes: { tile, label(edge, direction) => { width, height } | null, title(group, short) => { width, height }, ref: the reference diagram, or nothing }. The first arrow of the first step of a reference is a hint where the main flow starts.
 * ref.plan: the best way to draw it, which tools/plans.mjs found: { direction, main: the blocks of the main flow, near: which side flows stand in front, late: some boxes come in afterwards, short: the groups whose name stands in more rows }. With it only this one way is drawn. search: try all ways.
 * Returns { nodes, edges, groups, w, d, direction, plan } in world units, with the middle of the drawing at 0, 0:
 * node { ...node, x, z }, group { ...group, x0, z0, x1, z1, level, word: x of its name, turned: x of its name for a view from behind }, edge { ...edge, path: [[x, z], ...], spot: { x, z, w, h } | null }.
 */
export async function layout(given, sizes, search) {
  let graph = given, size = sizes;
  const known = new Set([...graph.nodes, ...graph.groups].map(x => x.id)), all = graph.edges.filter(e => known.has(e.from) && known.has(e.to)), up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), top = id => (up.get(id) ? top(up.get(id)) : id), ends = all.map(e => [top(e.from), top(e.to)]);
  const back = e => /[LT]/.test(e.fromSide || ''); // An architecture edge that leaves on the left or at the top runs against the layout direction.
  const story = size.ref?.how?.[0]?.on?.find(x => x.includes('>'))?.split('>')[0], struck = r => graph.groups.filter(g => { const paths = [...r.edges.values()].map(e => straight(e.path)), name = room(r.at.get(g.id), size.title(g), paths); return paths.some(p => cost(p, [], [name]) - cost(p, []) > 1); }).map(g => g.id);
  let best = null, least = Infinity, left = search ? Infinity : WORK / graph.nodes.length; const attempt = async (draw, drawn, more, plan) => { if (best && left <= 0) return; left--; try { const r = await draw(), c = judge(r, graph, size, ends) + more; if (c < least) [best, least] = [{ r, draw, drawn, more, plan, graph, size }, c]; } catch (e) { if (!best) throw e; } }; // ELK can fail on a graph with ports: the drawing of the whole graph is there
  /** All ways to draw a graph. late: boxes that are not in it and come in from the side afterwards, each one from the better side. */
  const tries = async (late, plan) => {
    const out = new Set(late.map(g => g.id)), edges = all.filter(e => !out.has(e.from)), drawn = joints(graph.nodes, edges, size.label), part = { ...graph, nodes: graph.nodes.filter(n => !out.has(n.id)), edges: drawn }, view = /DOWN|UP/.test(DIR[graph.direction]) ? swap : r => r;
    const add = (r, g) => { const s = size.label(g.edge), tag = s && (view === swap ? { w: s.height, h: s.width } : { w: s.width, h: s.height }), rims = near => g.homes.map(id => (view === swap ? .36 : near ? .36 + size.title(graph.groups.find(o => o.id === id)).height : .5)), put = (r, near) => [false, true].reduce((a, wide) => a || guest(r, g, 'e' + all.indexOf(g.edge), size.tile, tag, rims(near), wide), null), a = put(view(r), false), b = put(flip(view(r)), true), ways = [[a && view(a), g.block === g.to ? 0 : 5], [b && view(flip(b)), 0]].filter(w => w[0]).map(([w, more]) => [w, judge(w, graph, size, ends) + more]); if (!ways.length) throw Error('no place'); return ways.reduce((p, q) => (q[1] < p[1] ? q : p))[0]; }; // 5: from behind, a cable climbs to a raised slab against its way on the screen
    const full = async draw => { const r = await draw; return late.reduce(add, { ...r, edges: new Map([...r.edges].map(([id, e]) => ['e' + all.indexOf(edges[id.slice(1)]), e])) }); };
    const one = (f, near) => attempt(clear => full(f ? around(part, size, drawn, f, f.sides.map((_, i) => !(near >> (i % 2) & 1)), clear) : whole(part, size, drawn, back, clear)), drawn, f ? 0 : late.length ? 2 : 5, { direction: graph.direction, ...(f && { main: [...f.main], near }), ...(late.length && { late: true }) }); // The drawing without side flows stays only when it is clearly better. With late, some boxes come in from the side in it too.
    if (plan) { const f = plan.main && split(part, plan.main); if (f || !plan.main) await one(f, plan.near); return; } await one(); if (!graph.direction) return;
    // Side flows can come in from both sides of the main flow: all from behind or from the front, or the first, third, ... from the other side than the others. The drawing with the fewest crossings and corners and the shortest way stays.
    const each = async (list, most = Infinity) => { for (const f of list) for (const near of f.sides.length > 1 ? [0, 1, 2, 3] : [0, 1]) if (most-- > 0) await one(f, near); }; await each(flows(part, story)); if (search) await each(turns(part)); else if (best && Math.max(best.r.w / best.r.d, best.r.d / best.r.w) > THIN) await each(turns(part), 2);
  };
  const late = () => (graph.direction ? guests({ ...graph, edges: all }, story) : []), turn = (direction, short = []) => { graph = { ...given, direction }; size = { ...sizes, label: e => sizes.label(e, direction), title: g => sizes.title(g, short.includes(g.id)) }; }, plan = !search && sizes.ref?.plan;
  if (plan) { turn(plan.direction, plan.short); await tries(plan.late ? late() : [], plan); if (least > LOST) [best, least] = [null, Infinity]; }
  if (!best) for (const direction of search ? [given.direction, { LR: 'TB', TB: 'LR' }[given.direction]].filter(Boolean) : [given.direction]) {
    turn(direction); await tries([]); if (least > LOST) { left++; await attempt(() => whole(graph, size, all, back, [], false), all, 0, { direction }); } // ELK can lose a cable where a chain folds
    const some = late(); if (some.length) await tries(some);
  }
  ({ graph, size } = best); if (plan?.short) best.plan = plan;
  // A name that is longer than the boxes of its group are wide makes the slab too wide. There the name goes into more rows.
  if (search) {
    const { at } = best.r, short = graph.groups.filter(g => { const own = [...graph.nodes.filter(n => n.group === g.id), ...graph.groups.filter(o => o.parent === g.id)].map(x => at.get(x.id)), b = at.get(g.id); return own.length && Math.max(Math.min(...own.map(o => o.x0)) - b.x0, b.x1 - Math.max(...own.map(o => o.x1))) > 1.2 && sizes.title(g, true).width < sizes.title(g).width - .2; }).map(g => g.id);
    if (short.length) { const was = size; turn(best.plan.direction, short); least += 2; const { plan: p } = best; await attempt(() => best.draw([]), best.drawn, best.more, { ...p, short }); if (best.plan === p) { size = was; least -= 2; } }
  }
  const tight = struck(best.r); if (tight.length) await attempt(() => best.draw(tight), best.drawn, best.more, best.plan); // a cable runs over a name: once more, with room for it
  const { w, d, at, edges } = best.r, X = w / 2, Z = d / 2, paths = [...edges.values()].map(e => e.path), behind = b => ({ x0: -b.x1, x1: -b.x0, z0: -b.z1, z1: -b.z0 }), turned = paths.map(p => p.map(q => q.map(v => -v)));
  const lines = all.flatMap((e, i) => { const r = edges.get('e' + i), { joint } = best.drawn.find(o => o.from === e.from && o.to === e.to && o.label === e.label && o.line === e.line) || {}; if (!r) return []; const { path, spot } = move(r, -X, -Z); return [{ ...e, joint, path: straight(back(e) ? path.reverse() : path), spot }]; });
  for (const e of lines) if (e.joint >= 0) { const at = same => lines.filter(o => o !== e && (o.joint === e.joint) === same).map(o => o.path); e.path = tee(e.path, at(true), at(false)); }
  return {
    w, d, direction: graph.direction, plan: best.plan, bad: least,
    nodes: graph.nodes.map(n => { const b = at.get(n.id); return { ...n, x: (b.x0 + b.x1) / 2 - X, z: (b.z0 + b.z1) / 2 - Z }; }),
    groups: graph.groups.map(g => { const b = at.get(g.id); return { ...g, ...shift(b, -X, -Z), short: !!best.plan?.short?.includes(g.id), word: room(b, size.title(g), paths).x0 - X, turned: -room(behind(b), size.title(g), turned).x0 - X }; }),
    edges: lines,
  };
}
