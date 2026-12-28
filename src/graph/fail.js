// What a stopped box takes with it. The only knowledge is the drawing: a box works as long as a way of arrows leads to it from a start of the drawing.
const ends = e => { const on = e.toEnd !== 'none', back = e.fromEnd && e.fromEnd !== 'none'; return [...(on || !back ? [[e.from, e.to]] : []), ...(back || !on ? [[e.to, e.from]] : [])]; }; // a line without a head leads both ways
/** The boxes in a group, also those of the groups in it. A box is its own only member. */
export const members = ({ nodes, groups = [] }, id) => (nodes.some(n => n.id === id) ? [id] : [...nodes.filter(n => n.group === id).map(n => n.id), ...groups.filter(g => g.parent === id).flatMap(g => members({ nodes, groups }, g.id))]);
/** Stopped boxes as words of an address, and back. The address goes to a server, so a diagram of the visitor (own) gives only the numbers of its boxes and not their names. */
export const words = (nodes, down, own) => nodes.flatMap((n, i) => (down.has(n.id) ? [own ? String(i) : n.id] : []));
export const boxes = (nodes, list, own) => nodes.filter((n, i) => list.includes(own ? String(i) : n.id)).map(n => n.id);
/**
 * graph: { nodes: [{ id, group }], groups: [{ id, parent }], edges: [{ from, to, fromEnd, toEnd }] }, as parse.js gives it. stopped: ids of boxes and groups.
 * Returns { stopped, lost: boxes that no way leads to any more, less: boxes that go on and have an arrow to a stopped one, dead: the edges that carry nothing now }.
 */
export function fail(graph, stopped) {
  const { nodes, edges } = graph, own = new Map(), of = id => own.get(id) || own.set(id, members(graph, id)).get(id), down = new Set([...stopped].flatMap(of)), next = new Map(nodes.map(n => [n.id, new Set()])), live = edges.filter(e => e.line !== 'invisible');
  for (const e of live) for (const [a, b] of ends(e)) for (const p of of(a)) for (const q of of(b)) if (p !== q) next.get(p).add(q); // an arrow at a group counts for each box in it
  const reach = (from, shut = new Set()) => { const seen = new Set(from.filter(id => !shut.has(id))), todo = [...seen]; while (todo.length) for (const q of next.get(todo.pop())) if (!seen.has(q) && !shut.has(q)) { seen.add(q); todo.push(q); } return seen; };
  // A start is a box that nothing leads to, or one of a circle that nothing outside leads to.
  const all = new Map(nodes.map(n => [n.id, reach([n.id])])), starts = nodes.map(n => n.id).filter(id => nodes.every(m => !all.get(m.id).has(id) || all.get(id).has(m.id))), up = reach(starts, down), ids = nodes.map(n => n.id);
  return { stopped: ids.filter(id => down.has(id)), lost: ids.filter(id => !down.has(id) && !up.has(id)), less: ids.filter(id => up.has(id) && [...next.get(id)].some(q => down.has(q))), dead: live.filter(e => ![e.from, e.to].every(id => of(id).some(q => up.has(q)))) };
}
