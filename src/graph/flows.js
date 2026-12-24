// Finds the separate flows of a graph, and good ways for the cables that come in from the side of the drawing.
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
const upright = ([a, b]) => Math.abs(a[0] - b[0]) < 1e-6, meet = (a, b) => a.x1 > b.x0 && a.x0 < b.x1 && a.z1 > b.z0 && a.z0 < b.z1;
/** The area of a straight piece, with g around it. */
export const rect = ([a, b], g = 0) => ({ x0: Math.min(a[0], b[0]) - g, x1: Math.max(a[0], b[0]) + g, z0: Math.min(a[1], b[1]) - g, z1: Math.max(a[1], b[1]) + g });
/** The straight pieces of a cable: [[x, z], [x, z]] each. */
export const pieces = path => path.slice(1).map((b, i) => [path[i], b]);
/** How bad a cable is: a crossing with another cable or with a name counts most, then a corner, then the length. path: [[x, z], ...], others: such paths, words: [{ x0, z0, x1, z1 }] */
export const cost = (path, others, words = []) => { const all = others.flatMap(pieces), mine = pieces(path); return mine.reduce((s, p) => s + 4 * (all.filter(q => upright(p) !== upright(q) && meet(rect(p), rect(q))).length + words.filter(w => meet(rect(p), w)).length) + 1 + .1 * Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), 0); };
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
  return at([b.x0 + .3, ...hits.map(([p, q]) => Math.max(p[0], q[0]) + .15).sort((p, q) => p - q)].find(free) ?? b.x0 + .3);
}
