// Places a graph on the ground plane with ELK (layered, nested groups, orthogonal edges). Mermaid x is world x, Mermaid y is world z.
import { straight } from './cables.js';
import { flows, pieces, rect, cost, direct, slack, room } from './flows.js';
import ELK from 'https://cdn.jsdelivr.net/npm/elkjs@0.12.2/lib/elk.bundled.js/+esm';

const U = 100, elk = new ELK(), DIR = { TB: 'DOWN', TD: 'DOWN', BT: 'UP', LR: 'RIGHT', RL: 'LEFT' }, ROOT = '\u0000root', MAIN = '\u0000main', none = '[top=0,left=0,bottom=0,right=0]'; // ELK works in U steps per world unit
const pad = (t = 0) => `[top=${(.36 + (t && .14)) * U},left=${.36 * U},bottom=${(.36 + t) * U},right=${.36 * U}]`;
const opt = { 'elk.algorithm': 'layered', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.json.edgeCoords': 'ROOT', 'elk.json.shapeCoords': 'ROOT',
  'elk.spacing.nodeNode': .55 * U, 'elk.spacing.edgeNode': .6 * U, 'elk.spacing.edgeEdge': .32 * U, 'elk.spacing.edgeLabel': .07 * U, 'elk.spacing.nodeSelfLoop': .3 * U, 'elk.spacing.componentComponent': .9 * U,
  'elk.layered.spacing.nodeNodeBetweenLayers': .62 * U, 'elk.layered.spacing.edgeNodeBetweenLayers': .5 * U, 'elk.layered.spacing.edgeEdgeBetweenLayers': .26 * U,
  'elk.layered.cycleBreaking.strategy': 'BFS_NODE_ORDER', 'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', 'elk.layered.thoroughness': 12, 'elk.aspectRatio': 1 };
/** The boxes and the nested groups of the blocks that has() names. wide: groups with room for a cable beside their name; their boxes stand at the right end. */
function tree(graph, size, options, has = () => true, wide = new Set()) {
  const box = new Map(), top = [], direction = options['elk.direction'], turned = /DOWN|UP/.test(direction); // ELK turns the least size and the place of the boxes with the direction
  for (const g of graph.groups) { const t = size.title(g), w = wide.has(g.id), least = [t.width + (w ? 1.45 : .6), 1.7]; box.set(g.id, { id: g.id, children: [], layoutOptions: { ...opt, ...options, 'elk.padding': pad(t.height), 'elk.nodeSize.constraints': 'MINIMUM_SIZE', 'elk.nodeSize.minimum': `(${(turned ? least.reverse() : least).map(v => v * U)})`, 'elk.contentAlignment': w && { RIGHT: 'V_TOP H_RIGHT', DOWN: 'V_BOTTOM H_LEFT' }[direction] || 'V_TOP H_LEFT' } }); }
  for (const n of graph.nodes) box.set(n.id, { id: n.id, width: size.tile * U, height: size.tile * U });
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
const line = (i, from, to, s) => ({ id: 'e' + i, sources: [from], targets: [to], labels: s ? [{ text: ' ', width: s.width * U, height: s.height * U, layoutOptions: { 'elk.edgeLabels.placement': 'CENTER' } }] : [] });
const move = ({ path, spot }, x, z) => ({ path: path.map(q => [q[0] + x, q[1] + z]), spot: spot && { ...spot, x: spot.x + x, z: spot.z + z } }), shift = (b, x, z) => ({ ...b, x0: b.x0 + x, x1: b.x1 + x, z0: b.z0 + z, z1: b.z1 + z });
/** The same drawing with x and z exchanged. */
const swap = r => ({ w: r.d, d: r.w, at: new Map([...r.at].map(([id, b]) => [id, { ...b, x0: b.z0, x1: b.z1, z0: b.x0, z1: b.x1 }])), edges: new Map([...r.edges].map(([id, { path, spot: s }]) => [id, { path: path.map(([x, z]) => [z, x]), spot: s && { x: s.z, z: s.x, w: s.h, h: s.w } }])) });
/** How bad a drawing is: all its cables, and its size. */
const judge = (r, graph, size) => { const paths = [...r.edges.values()].map(e => straight(e.path)), names = graph.groups.map(g => room(r.at.get(g.id), size.title(g), paths)); return paths.reduce((s, p, i) => s + cost(p, paths.slice(i + 1), names), .3 * (r.w + r.d)); };

/** All in one drawing. back(e): the edge runs against the direction of the drawing. */
function whole(graph, size, drawn, back) {
  const direction = { 'elk.direction': DIR[graph.direction] || 'RIGHT' }, chain = !graph.groups.length && graph.nodes.length > 7; // a long chain without groups folds into rows
  // Keep the order of the text where ELK can: it refuses this option on nested groups.
  return run({ ...direction, 'elk.padding': pad(), 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES', ...(chain ? { 'elk.hierarchyHandling': 'SEPARATE_CHILDREN', 'elk.layered.wrapping.strategy': 'MULTI_EDGE', 'elk.layered.wrapping.additionalEdgeSpacing': .3 * U } : {}) },
    tree(graph, size, direction).top, drawn.map((e, i) => line(i, ...(back(e) ? [e.to, e.from] : [e.from, e.to]), size.label(e))));
}

/**
 * The side flows stand beside the main flow and come in across it. far: for each side flow, does it stand behind the main flow (at its low z, or at its low x when the main flow runs along z)?
 * ELK makes two drawings: first the main flow in a frame with a port for each cable that comes in, then the side flows around this frame. Both are read as if the main flow runs along x.
 */
async function around(graph, size, drawn, { top, main, sides }, far) {
  const along = DIR[graph.direction], flat = /RIGHT|LEFT/.test(along), view = flat ? r => r : swap, across = { 'elk.direction': flat ? 'DOWN' : 'RIGHT' }, [NEAR, FAR] = flat ? ['SOUTH', 'NORTH'] : ['EAST', 'WEST'];
  const place = id => (main.has(top(id)) ? null : far[sides.findIndex(s => s.has(top(id)))] ? FAR : NEAR), side = drawn.map(e => place(e.from)), ports = drawn.flatMap((e, i) => (side[i] && !place(e.to) ? [i] : [])), up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), home = id => (id ? [id, ...home(up.get(id))] : []);
  const port = (id, i, at) => ({ id: id + i, width: 0, height: 0, ...at, layoutOptions: { 'elk.port.side': side[i] } }), fixed = { 'elk.portConstraints': 'FIXED_SIDE' }, tag = ({ spot: s }) => (s ? [{ x0: s.x, z0: s.z, x1: s.x + s.w, z1: s.z + s.h }] : []);
  const wide = new Set(flat ? [...ports.filter(i => side[i] === NEAR).flatMap(i => home(drawn[i].to)), ...graph.groups.map(g => g.id).filter(id => place(id) === FAR)] : []); // a cable comes through the front edge of these slabs
  // The main flow. NETWORK_SIMPLEX fails on a frame with ports on its long sides.
  const options = { 'elk.direction': along, 'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF', 'elk.layered.crossingMinimization.greedySwitchHierarchical.type': 'TWO_SIDED' }, inner = tree(graph, size, options, id => main.has(id), wide);
  for (const i of ports) { const b = inner.box.get(drawn[i].to); (b.ports ??= []).push(port('t', i)); b.layoutOptions = { ...b.layoutOptions, ...fixed }; }
  const one = view(await run(options, [{ id: MAIN, children: inner.top, ports: ports.map(i => port('p', i)), layoutOptions: { ...opt, ...options, ...fixed, 'elk.padding': none } }], drawn.flatMap((e, i) => (!side[i] ? [line(i, e.from, e.to, size.label(e))] : ports.includes(i) ? [line(i, 'p' + i, 't' + i)] : [])))), F = one.at.get(MAIN); one.at.delete(MAIN);
  for (const i of ports) { const e = one.edges.get('e' + i), own = home(drawn[i].to), rest = [...one.edges.values()].filter(o => o !== e); e.path = direct(straight(e.path), [...[...one.at].filter(([id]) => !own.includes(id)).map(([, b]) => b), ...rest.flatMap(tag)], rest.map(o => o.path), .2); }
  // The side flows. Those in front run against the layout direction, so that they end at the frame.
  const box = { id: MAIN, width: (flat ? F.x1 - F.x0 : F.z1 - F.z0) * U, height: (flat ? F.z1 - F.z0 : F.x1 - F.x0) * U, layoutOptions: { 'elk.portConstraints': 'FIXED_POS' }, ports: ports.map(i => { const [x, z] = one.edges.get('e' + i).path[0], at = [(x - F.x0) * U, (z - F.z0) * U]; return port('p', i, flat ? { x: at[0], y: at[1] } : { x: at[1], y: at[0] }); }) };
  const two = view(await run({ ...across, 'elk.padding': pad() }, [...sides.map((s, k) => ({ id: MAIN + k, children: tree(graph, size, across, id => s.has(id), wide).top, layoutOptions: { ...opt, ...across, 'elk.padding': none } })), box], drawn.flatMap((e, i) => { const ends = [e.from, ports.includes(i) ? 'p' + i : e.to]; return side[i] ? [line(i, ...(side[i] === FAR ? ends : ends.reverse()), size.label(e))] : []; }))), M = two.at.get(MAIN);
  for (const id of [MAIN, ...sides.map((_, k) => MAIN + k)]) two.at.delete(id); for (const [i, p] of side.entries()) if (p === NEAR) two.edges.get('e' + i).path.reverse();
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
    const u = a.path.slice(0, -1), v = b.path.slice(1), z = (u.at(-1)[1] + v[0][1]) / 2; res.edges.set(id, { path: [...u, [u.at(-1)[0], z], [v[0][0], z], ...v], spot: a.spot });
  }
  return view(res);
}

/**
 * graph: the result of parse(). size: { tile, label(edge) => { width, height } | null, title(group) => { width, height }, ref: the reference diagram, or nothing: the first arrow of its first step is a hint where the main flow starts }
 * Returns { nodes, edges, groups, w, d } in world units, with the middle of the drawing at 0, 0:
 * node { ...node, x, z }, group { ...group, x0, z0, x1, z1, level, word: x of its name }, edge { ...edge, path: [[x, z], ...], spot: { x, z, w, h } | null }.
 */
export async function layout(graph, size) {
  const known = new Set([...graph.nodes, ...graph.groups].map(x => x.id)), drawn = graph.edges.filter(e => known.has(e.from) && known.has(e.to));
  const back = e => /[LT]/.test(e.fromSide || ''); // An architecture edge that leaves on the left or at the top runs against the layout direction.
  const all = await whole(graph, size, drawn, back), story = size.ref?.how?.[0]?.on?.find(x => x.includes('>'))?.split('>')[0]; let best = all, least = judge(all, graph, size) + 10;
  // Side flows can come in from both sides of the main flow: first all from behind, then the first, third, ... in front, then the others. The drawing with the fewest crossings and corners and the shortest way stays. The drawing without side flows stays only when it is much better.
  if (graph.direction) for (const f of flows(graph, story)) { let near = 0; for (const flip of f.sides.length > 1 ? [0, 1, 2] : [0, 1]) try {
    const m = near ^ flip, r = await around(graph, size, drawn, f, f.sides.map((_, i) => !(m >> (i % 2) & 1))), c = judge(r, graph, size); if (c < least) [best, least, near] = [r, c, m];
  } catch {} } // ELK can fail on a graph with ports: the drawing of the whole graph is there
  const { w, d, at, edges } = best, X = w / 2, Z = d / 2, paths = [...edges.values()].map(e => e.path);
  return {
    w, d,
    nodes: graph.nodes.map(n => { const b = at.get(n.id); return { ...n, x: (b.x0 + b.x1) / 2 - X, z: (b.z0 + b.z1) / 2 - Z }; }),
    groups: graph.groups.map(g => { const b = at.get(g.id); return { ...g, ...shift(b, -X, -Z), word: room(b, size.title(g), paths).x0 - X }; }),
    edges: drawn.flatMap((e, i) => { const r = edges.get('e' + i); if (!r) return []; const { path, spot } = move(r, -X, -Z); return [{ ...e, path: straight(back(e) ? path.reverse() : path), spot }]; }),
  };
}
