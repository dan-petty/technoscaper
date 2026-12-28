// Finds the separate flows of a graph, and good ways for the cables that come in from the side of the drawing.
import { straight } from './cables.js';
/**
 * A main flow is every block that one entry leads to. A block is an outermost group with all it holds, or a box in no group. The other blocks are side flows: one for each connected set with an arrow into the main flow.
 * start: the box where the story begins. It can be the entry when it leads to half of the boxes. The other entry to try is the block that leads to most boxes, and of equal blocks the first one in the text.
 * Returns [{ top(id) => block, main: Set of blocks, sides: [Set of blocks, ...] }, ...]: the ways to see the graph, or [] when it is one flow.
 */
export function flows(graph, start) {
  const up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), top = id => { while (up.get(id)) id = up.get(id); return id; };
  const size = new Map([...up.keys()].map(id => [top(id), 0])); for (const n of graph.nodes) size.set(top(n.id), size.get(top(n.id)) + 1);
  const links = graph.edges.filter(e => up.has(e.from) && up.has(e.to)).map(e => [top(e.from), top(e.to)]).filter(([a, b]) => a !== b);
  /** All blocks that a block leads to. out: these blocks do not count, and the way goes on against the arrows too. */
  const reach = (from, out) => { const seen = new Set([from]); for (const x of seen) for (const [a, b] of links) { if (a === x && !out?.has(b)) seen.add(b); if (out && b === x && !out.has(a)) seen.add(a); } return seen; };
  const weight = id => [...reach(id)].reduce((s, b) => s + size.get(b), 0), blocks = [...new Set([...graph.nodes.map(n => top(n.id)), ...size.keys()])], best = blocks.reduce((a, b) => (weight(b) > weight(a) ? b : a), blocks[0]), hint = up.has(start) ? top(start) : best;
  if (weight(best) === graph.nodes.length) return [];
  return [...new Set([hint, best])].filter(b => b === best || weight(b) * 2 >= graph.nodes.length).map(entry => {
    const main = reach(entry), sets = []; for (const b of blocks) if (!main.has(b) && !sets.some(s => s.has(b))) sets.push(reach(b, main));
    const sides = sets.filter(s => links.some(([a, b]) => s.has(a) && main.has(b))); for (const s of sets) if (!sides.includes(s)) for (const b of s) main.add(b); // a part with no line to the main flow stands beside it
    return { top, main, sides };
  }).filter(f => f.sides.length);
}
/** The outermost blocks of a graph: { top(id) => block, blocks: [id], links: [[from, to]], each once, between two blocks }. */
function outline(graph) {
  const up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), top = id => { while (up.get(id)) id = up.get(id); return id; }, seen = new Set();
  return { top, blocks: [...new Set([...graph.nodes, ...graph.groups].map(x => top(x.id)))], links: graph.edges.filter(e => up.has(e.from) && up.has(e.to)).map(e => [top(e.from), top(e.to)]).filter(l => l[0] !== l[1] && !seen.has(l.join('\0')) && seen.add(l.join('\0'))) };
}
/**
 * The graph with these blocks as its main flow. Each connected set of other blocks stands beside it: what comes before the main flow, and what comes after it. So the drawing turns a corner there, and a block can have cables on all its sides.
 * Returns the same as one of flows(), with out: for each side flow, does the main flow lead to it? Returns null when nothing stands beside the main flow or when a block is not there.
 */
export function split(graph, ids, { top, blocks, links } = outline(graph)) {
  if (!ids.length || !ids.every(id => blocks.includes(id))) return null; const main = new Set(ids), sets = [];
  const near = from => { const seen = new Set([from]); for (const x of seen) for (const [a, b] of links) { if (a === x && !main.has(b)) seen.add(b); if (b === x && !main.has(a)) seen.add(a); } return seen; }; for (const b of blocks) if (!main.has(b) && !sets.some(s => s.has(b))) sets.push(near(b));
  const count = (s, out) => links.filter(([a, b]) => (out ? main.has(a) && s.has(b) : s.has(a) && main.has(b))).length, sides = sets.filter(s => count(s, true) + count(s, false)), out = sides.map(s => count(s, true) > count(s, false));
  for (const s of sets) if (!sides.includes(s)) for (const b of s) main.add(b); // a part with no line to the main flow stands beside it
  return sides.length ? { top, main, sides, out } : null;
}
/** Other main flows to try: each piece of the longest way through the blocks. The pieces that hold about as many blocks as the largest side flow come first, because their drawings are closest to a square. */
export function turns(graph) {
  const all = outline(graph), { blocks, links } = all; let steps = 4000; /* a net of many blocks has very many ways */ const long = seen => { let best = seen; for (const [a, b] of links) if (a === seen.at(-1) && !seen.includes(b) && steps-- > 0) { const way = long([...seen, b]); if (way.length > best.length) best = way; } return best; };
  const way = blocks.map(b => long([b])).reduce((a, b) => (b.length > a.length ? b : a), []), found = new Map();
  for (let i = 0; i < way.length; i++) for (let j = i + 1; j <= way.length; j++) { const f = split(graph, way.slice(i, j), all); if (f) found.set([...f.main].sort().join('\0'), f); }
  const uneven = f => Math.abs(f.main.size - Math.max(...f.sides.map(s => s.size))); return [...found.values()].sort((a, b) => uneven(a) - uneven(b));
}
/**
 * The boxes that the main flow does not lead to and that have one arrow, into a box of their own group or of a group in it. Returns [{ id, to, edge, homes: the groups around it, the inner one first, block: what stands in homes[0] and is or holds the target }, ...].
 */
export function guests(graph, start) {
  const up = new Map([...graph.groups.map(g => [g.id, g.parent]), ...graph.nodes.map(n => [n.id, n.group])]), home = id => (up.get(id) ? [up.get(id), ...home(up.get(id))] : []), [f] = flows({ nodes: graph.nodes.map(n => ({ id: n.id })), groups: [], edges: graph.edges }, start), ends = new Set(graph.edges.flatMap(e => [e.from, e.to]));
  return (f?.sides || []).flatMap(set => {
    const [id] = set, all = graph.edges.filter(e => e.from === id || e.to === id), [edge] = all, homes = home(id), way = [edge.to, ...home(edge.to)];
    return set.size === 1 && all.length === 1 && homes.length && way.includes(homes[0]) && !edge.fromSide && !edge.toSide && !homes.some(g => ends.has(g)) ? [{ id, to: edge.to, edge, homes, block: way[way.indexOf(homes[0]) - 1] }] : [];
  });
}
/**
 * Cables that mean the same arrive as one line: without a name, of one line type, from boxes of one group into one box. joint: the number of the first one of them. Not where the same boxes lead to two targets like that: those lines would look like one net.
 * nodes and edges: of a graph, label(edge): its name or nothing. Returns the edges.
 */
export function joints(nodes, edges, label) {
  const group = new Map(nodes.map(n => [n.id, n.group || ''])), key = e => (!label(e) && !e.fromSide && !e.toSide && (e.fromEnd ?? 'none') === 'none' && e.from !== e.to && group.has(e.to) && group.get(e.from) ? [e.to, group.get(e.from), e.line, e.toEnd].join(' ') : null);
  const keys = edges.map(key), sets = edges.map((_, i) => (keys[i] ? edges.flatMap((e, j) => (keys[j] === keys[i] ? [j] : [])) : [])), net = i => edges.some((e, j) => sets[j].length > 1 && e.from === edges[i].from && e.line === edges[i].line && keys[j] !== keys[i]);
  return edges.map((e, i) => (sets[i].length > 1 && !sets[i].some(net) ? { ...e, joint: sets[i][0] } : e));
}
/** Joined cables that come from two sides to one point of a straight one look like a crossing. So the one from the side of low x or z joins a little earlier. path: the cable, mates: the paths of the others of its set, others: all other paths. */
export function tee(path, mates, others) {
  const far = p => Math.hypot(p.at(-1)[0] - p.at(-2)[0], p.at(-1)[1] - p.at(-2)[1]), side = p => (p.length > 3 ? Math.sign(p.at(-3)[0] + p.at(-3)[1] - p.at(-2)[0] - p.at(-2)[1]) : 0), n = far(path); // side: where it comes from
  if (side(path) >= 0 || !mates.some(m => side(m) > 0 && Math.abs(far(m) - n) < .05) || !mates.some(m => far(m) > n + .35)) return path;
  const [a, b, c, end] = path.slice(-4), back = [0, 1].map(k => (c[k] - end[k]) / n), lead = (a[0] - b[0]) * back[0] + (a[1] - b[1]) * back[1], lane = [b, c].map(q => q.map((v, k) => v + back[k] * .3)); // lead: the length of the piece before, which gets shorter
  return (lead > 0 && lead < .45) || others.flatMap(pieces).some(q => meet(rect(q, .15), rect(lane, 1e-3))) ? path : [...path.slice(0, -3), ...lane, end];
}
const upright = ([a, b]) => Math.abs(a[0] - b[0]) < 1e-6, meet = (a, b) => a.x1 > b.x0 && a.x0 < b.x1 && a.z1 > b.z0 && a.z0 < b.z1;
/** The area of a straight piece, with g around it. */
export const rect = ([a, b], g = 0) => ({ x0: Math.min(a[0], b[0]) - g, x1: Math.max(a[0], b[0]) + g, z0: Math.min(a[1], b[1]) - g, z1: Math.max(a[1], b[1]) + g });
/** The straight pieces of a cable: [[x, z], [x, z]] each. */
export const pieces = path => path.slice(1).map((b, i) => [path[i], b]);
/** How bad a cable is: a crossing with another cable or with a name counts most, then a corner, then the length. path: [[x, z], ...], others: such paths, words: [{ x0, z0, x1, z1 }] */
export const cost = (path, others, words = []) => { const all = others.flatMap(pieces), mine = pieces(path); return mine.reduce((s, p) => s + 4 * (all.filter(q => upright(p) !== upright(q) && meet(rect(p), rect(q))).length + words.filter(w => meet(rect(p, .08), w)).length) + 1 + .1 * Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), 0); };
/** How far a cable runs along the edges of these slabs, closer than gap. It looks like a part of the slab there. */
export const along = (path, slabs, gap = .35) => pieces(path).reduce((s, p) => { const r = rect(p), v = upright(p), [a0, a1, b0, b1] = v ? ['x0', 'x1', 'z0', 'z1'] : ['z0', 'z1', 'x0', 'x1']; return s + slabs.reduce((n, b) => n + (Math.min(Math.abs(r[a0] - b[a0]), Math.abs(r[a0] - b[a1])) < gap ? Math.max(0, Math.min(r[b1], b[b1]) - Math.max(r[b0], b[b0]) - gap) : 0), 0); }, 0);
/** The islands: blocks with cables of others on two opposite sides. blocks: [[id, { x0, z0, x1, z1 }], ...], cables: [{ path, ends: [id, id] }], the blocks at both ends. */
export const islands = (blocks, cables) => blocks.filter(([id, b]) => {
  const X = (b.x0 + b.x1) / 2, Z = (b.z0 + b.z1) / 2, at = cables.filter(c => !c.ends.includes(id)).flatMap(c => pieces(c.path)).map(p => { const r = rect(p); return upright(p) ? r.z0 < Z && r.z1 > Z && (r.x0 > X ? 'right' : 'left') : r.x0 < X && r.x1 > X && (r.z0 > Z ? 'front' : 'back'); });
  return (at.includes('left') && at.includes('right')) || (at.includes('front') && at.includes('back'));
}).map(([id]) => id);
/** How high the view must be, about, to show a drawing: { at, edges } as in layout.js. x - z goes to the right on the screen and x + z goes down. The place for the drawing is 1.3 times as wide as high, and the raised slabs take 4.3 of the height. */
export const extent = ({ at, edges }) => { const pts = [...[...at.values()].flatMap(b => [[b.x0, b.z0], [b.x0, b.z1], [b.x1, b.z0], [b.x1, b.z1]]), ...[...edges.values()].flatMap(e => e.path)], span = k => { const v = pts.map(([x, z]) => x + k * z); return Math.max(...v) - Math.min(...v); }; return Math.max(.65 * span(-1), .49 * span(1) + 4.3); };
/**
 * A cable that comes in from the edge z = path[0][1] gets a better way: an upright piece goes on to the edge, or a level piece goes on to a free lane beside a box and there to the edge.
 * boxes: [{ x0, z0, x1, z1 }] that it must not touch, others: the paths of the other cables, gap: the least distance to them.
 */
export function direct(path, boxes, others, gap) {
  const edge = path[0][1], lanes = boxes.flatMap(b => [b.x0 - 2 * gap, b.x1 + 2 * gap]), lines = others.flatMap(pieces), free = s => !boxes.some(b => meet(rect(s, gap), b)) && !lines.some(l => upright(l) === upright(s) && meet(rect(s, gap), rect(l, 1e-3)));
  const ways = pieces(path).flatMap(([a, b], i) => { const rest = path.slice(i + 1); return upright([a, b]) ? [[[a[0], edge], ...rest]] : lanes.map(x => [[x, edge], [x, a[1]], ...rest]).filter(w => free([w[1], w[2]])); });
  return [path, ...ways.filter(w => free([w[0], w[1]]))].reduce((a, b) => (cost(b, others) < cost(a, others) ? b : a));
}
/** How far these things can move towards higher z before one comes closer than gap to a thing that lies there. Both: [{ x0, z0, x1, z1 }] */
export const slack = (things, there, gap) => Math.min(...things.flatMap(a => there.filter(b => b.x1 > a.x0 - gap && b.x0 < a.x1 + gap).map(b => b.z0 - a.z1 - gap)));
/** The place of the name of a slab: at its front edge on the left, or beside the cables that come through that edge. b: the slab, t: { width, height } of the name, paths: all cables. */
export function room(b, t, paths) {
  const z0 = b.z1 - .22 - t.height, z1 = b.z1 - .22, at = x => ({ x0: x, x1: x + t.width, z0, z1 }), hits = paths.flatMap(pieces).filter(s => meet(rect(s), { ...b, z0, z1 })), free = x => x + t.width < b.x1 - .2 && !hits.some(s => meet(rect(s, .1), at(x)));
  const left = b.x0 + .3, before = hits.map(([p, q]) => Math.min(p[0], q[0]) - .12 - t.width).filter(x => x > b.x0 + .15 && x < left), after = hits.map(([p, q]) => Math.max(p[0], q[0]) + .15).sort((p, q) => p - q); // before: a little closer to the corner, so that the name ends in front of a cable
  return at([left, ...before, ...after].find(free) ?? left);
}
/** Everything from a line on moves away by some length: the line stands across x (k = 0) or across z (k = 1). A box that ends on it stays. */
const part = (r, k, cut, by) => {
  const [a, b, s, l] = k ? ['z0', 'z1', 'z', 'd'] : ['x0', 'x1', 'x', 'w'], to = v => (v > cut - 1e-6 ? v + by : v);
  return { ...r, [l]: r[l] + by, at: new Map([...r.at].map(([i, o]) => [i, { ...o, [a]: to(o[a]), [b]: o[b] > cut + 1e-6 ? o[b] + by : o[b] }])), edges: new Map([...r.edges].map(([i, { path, spot }]) => [i, { path: path.map(q => q.map((v, j) => (j === k ? to(v) : v))), spot: spot && { ...spot, [s]: to(spot[s]) } }])) };
};
/**
 * Puts a box (see guests) into a drawing without it: behind its target, at low z, so that its cable comes in across the main flow. What is in the way moves as far as it must.
 * r: { w, d, at, edges } as from ELK, key: the name of its edge there, tile: the size of the box, tag: { w, h } of the name of its cable, or null, rims: for each of its homes the room between a box and the back edge, wide: make room for the name on the right too. Returns the new drawing, or null when something is still in the way.
 */
export function guest(r, { id, to, homes, block }, key, tile, tag, rims, wide) {
  const area = s => ({ x0: s.x, x1: s.x + s.w, z0: s.z, z1: s.z + s.h }), solid = r => [...[...r.at].filter(([i]) => !homes.includes(i)).map(([, b]) => b), ...[...r.edges.values()].flatMap(e => (e.spot ? [area(e.spot)] : []))], lines = r => [...r.edges.values()].flatMap(e => pieces(e.path)), h = tile / 2, side = .21; // side: the name stands clear of the arrow
  r = { ...r, edges: new Map([...r.edges].map(([i, e]) => [i, { ...e, path: straight(e.path) }])) }; const right = r.at.get(to).x1 + .1; if (wide && tag) { if (solid(r).some(b => b.x0 < right && b.x1 > right && b.x1 - b.x0 < tile + .01)) return null; r = part(r, 0, right, Math.max(0, tag.w + side - .06 - h)); }
  const X = (r.at.get(to).x0 + r.at.get(to).x1) / 2, front = r.at.get(block).z0, long = Math.max(.65, tag ? tag.h + .5 : 0) + (block === to ? 0 : tag ? .9 : .4), S = { x0: X - h, x1: X + h, z0: front - long - tile, z1: front - long }, level = r.at.get(homes[0]).level + 1;
  let cut = front; for (let last = 0; last !== cut;) { last = cut; for (const b of solid(r)) if (b.z0 < cut - 1e-6 && b.z1 > cut + 1e-6) cut = b.z0; } // all from here on moves: no box and no name may lie across this line
  let z = S.z0; const back = homes.map((g, i) => (z = Math.min(z - rims[i], r.at.get(g).z0))), things = [...solid(r), ...lines(r).map(p => rect(p))], room = [[S, cut], ...homes.map((g, i) => [{ ...r.at.get(g), z0: back[i] }, r.at.get(g).z0])]; // room: what needs a place, and where the things behind it end
  const by = Math.max(0, .36 - z, ...room.flatMap(([n, end]) => things.filter(b => b.z1 < end + 1e-6 && b.x1 > n.x0 - .5 && b.x0 < n.x1 + .5).map(b => b.z1 + .5 - n.z0)));
  r = part(r, 1, cut, by); const grown = homes.map((g, i) => { const b = r.at.get(g), z1 = b.z0; b.z0 = Math.min(z1, back[i] + by); return { ...b, z1 }; }).filter(b => b.z0 < b.z1 - .01); S.z0 += by; S.z1 += by;
  const T = r.at.get(to), path = [[X, S.z1], [X, T.z0]], spot = tag && { ...tag, x: X + side, z: S.z1 + (long - tag.h) / 2 }, own = b => b.x0 < X && b.x1 > X && b.z1 > T.z1 - 1e-6, wall = solid(r), cables = lines(r); // own: the target and the groups around it
  const full = (a, g, skip = () => false) => wall.some(b => !skip(b) && meet({ x0: a.x0 - g, x1: a.x1 + g, z0: a.z0 - g, z1: a.z1 + g }, b)), hit = (a, g, only = () => true) => cables.some(p => only(p) && meet(a, rect(p, g)));
  if (grown.some(b => full(b, .3)) || full(S, .3) || hit(S, .3) || full(rect(path), .2, own) || hit(rect(path), .2, upright) || (spot && (spot.x + spot.w > r.at.get(homes[0]).x1 - .1 || full(area(spot), .05) || hit(area(spot), .05)))) return null;
  r.at.set(id, { ...S, level }); r.edges.set(key, { path, spot }); return r;
}
