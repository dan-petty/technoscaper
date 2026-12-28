import test from 'node:test'; import assert from 'node:assert/strict'; import { flows, split, turns, guests, guest, joints, cost, along, islands, extent, direct, slack, room, tee } from './flows.js';
/** A graph from a short text: 'a>b b>c', with the group of a box as { box: group } and the group of a group as { group: group }. */
const graph = (arrows, inside = {}, over = {}) => { const edges = arrows.split(' ').map(s => { const [from, to] = s.split('>'); return { from, to }; }), groups = [...new Set([...Object.values(inside), ...Object.values(over)])].map(id => ({ id, parent: over[id] })), gs = new Set(groups.map(g => g.id)); return { edges, groups, nodes: [...new Set(edges.flatMap(e => [e.from, e.to]))].filter(id => !gs.has(id)).map(id => ({ id, group: inside[id] })) }; };
const names = f => [[...f.main].sort().join(''), ...f.sides.map(s => [...s].sort().join(''))], block = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
test('one entry that leads to all boxes is one flow', () => { for (const [text, start] of [['a>b b>c', 'a'], ['a>b b>c c>a', 'b'], ['a>b a>c b>d c>d'], ['a>a']]) assert.deepEqual(flows(graph(text), start), []); assert.deepEqual(flows({ nodes: [], groups: [], edges: [] }), []); });
test('blocks that lead into the main flow from another start are side flows, each connected set for itself', () => {
  const [f] = flows(graph('a>b b>c c>d u>s s>c k>d'), 'a'); assert.deepEqual(names(f), ['abcd', 'su', 'k']);
  assert.deepEqual(names(flows(graph('a>b b>c c>d u>s s>c s>x k>d'), 'a')[0]), ['abcd', 'sux', 'k'], 'what only a side flow leads to belongs to it');
});
test('the story starts the main flow when it leads to half of the boxes, and the longest flow is tried too', () => {
  assert.deepEqual(flows(graph('a>b b>c c>d k>c'), 'k').map(names), [['cdk', 'ab'], ['abcd', 'k']]); assert.deepEqual(flows(graph('a>b b>c c>d d>e e>f k>f'), 'k').map(names), [['abcdef', 'k']]); assert.deepEqual(flows(graph('a>b b>c c>d k>c'), 'gone').map(names), [['abcd', 'k']]);
});
test('a group goes with all it holds, and a part with no line to the main flow stays beside it', () => {
  const [f] = flows(graph('a>b b>c u>s s>c', { a: 'g', b: 'h', s: 'q' }, { h: 'g' }), 'a'); assert.deepEqual(names(f), ['cg', 'qu']); assert.equal(f.top('b'), 'g'); assert.equal(f.top('c'), 'c');
  assert.deepEqual(names(flows(graph('a>b b>c k>c x>y'), 'a')[0]), ['abcxy', 'k']); assert.deepEqual(flows(graph('a>b x>y'), 'a'), []);
  assert.deepEqual(names(flows(graph('a>g u>g', { b: 'g' }), 'a')[0]), ['ag', 'u'], 'an arrow can go to a group');
});
test('a crossing costs more than a corner, and a corner more than a short way', () => {
  const flat = [[0, 0], [4, 0]]; assert.ok(Math.abs(cost(flat, []) - 1.4) < 1e-9); assert.ok(cost(flat, [[[2, -1], [2, 1]]]) > cost([[0, 0], [0, 1], [4, 1]], [])); assert.equal(cost(flat, [[[4, 0], [8, 0]]]), cost(flat, [])); assert.equal(cost(flat, [], [block(1, -1, 2, 1)]), cost(flat, []) + 4); assert.equal(cost(flat, [], [block(1, .05, 2, 1)]), cost(flat, []) + 4, 'it touches the letters of a name');
});
test('a cable from the edge goes the short way when that is free', () => {
  const path = [[6, 0], [6, 1], [2, 1], [2, 4]]; assert.deepEqual(direct(path, [], [], .2), [[2, 0], [2, 4]]); assert.deepEqual(direct(path, [block(1, 0, 3, .8)], [], .2)[0], [.6, 0], 'past the box that is in the way'); assert.equal(direct(path, [block(-9, 0, 7, .8)], [], .2), path, 'no way past the box'); assert.equal(direct(path, [], [[[2.1, -1], [2.1, 3]]], .2), path, 'another cable is too close');
  const long = [[8, 0], [8, .5], [9, .5], [9, 4], [1, 4]]; assert.deepEqual(direct(long, [block(3, 1, 5, 3)], [], .2), [[2.6, 0], [2.6, 4], [1, 4]], 'beside the box');
});
test('things move closer until the first one is in the way', () => { const there = [block(0, 5, 2, 6), block(4, 3, 6, 4)]; assert.equal(slack([block(0, 0, 2, 1)], there, .5), 3.5); assert.equal(slack([block(0, 0, 2, 1), block(4, 0, 5, 1)], there, .5), 1.5); assert.equal(slack([block(9, 0, 10, 1)], there, .5), Infinity); });
test('the name of a slab stands beside a cable that comes through the front edge', () => {
  const slab = block(0, 0, 5, 3), name = { width: 2, height: .3 }, at = (...paths) => room(slab, name, paths).x0; assert.equal(at(), .3); assert.equal(at([[4, 1], [4, 5]]), .3); assert.equal(at([[1, 1], [1, 5]]), 1.15); assert.equal(at([[1, 1], [1, 2]]), .3, 'this one ends before the name'); assert.equal(at([[1, 1], [1, 5]], [[3, 1], [3, 5]]), .3, 'no place is free'); assert.ok(Math.abs(at([[2.3, 1], [2.3, 5]]) - .18) < 1e-9, 'a little to the left, in front of the cable');
});
test('a cable that runs along the edge of a slab is counted', () => {
  const slab = block(0, 0, 6, 4), at = z => along([[-2, z], [9, z]], [slab]); assert.ok(Math.abs(at(-.2) - 5.65) < 1e-9 && Math.abs(at(4.2) - 5.65) < 1e-9 && Math.abs(at(.2) - 5.65) < 1e-9, 'outside and inside'); assert.equal(at(-.5), 0); assert.equal(along([[3, -2], [3, 6]], [slab]), 0, 'straight across'); assert.ok(Math.abs(along([[6.1, -1], [6.1, 9]], [slab]) - 3.65) < 1e-9);
});
test('a block between cables of others is an island', () => {
  const blocks = [['a', block(0, 0, 2, 2)]], line = (path, ...ends) => ({ path, ends }), left = [[-1, -3], [-1, 5]], right = [[3, -3], [3, 5]], front = [[-3, 3], [5, 3]]; assert.deepEqual(islands(blocks, [line(left, 'b', 'c'), line(right, 'd', 'e')]), ['a']);
  assert.deepEqual(islands(blocks, [line(left, 'b', 'c'), line(front, 'd', 'e')]), [], 'two open sides'); assert.deepEqual(islands(blocks, [line(left, 'b', 'a'), line(right, 'd', 'e')]), [], 'its own cable'); assert.deepEqual(islands(blocks, [line(left, 'b', 'c'), line([[3, 3], [3, 5]], 'd', 'e')]), [], 'this one ends before it');
});
test('cables that mean the same arrive as one line', () => {
  const nodes = ['a', 'b', 'c'].map(id => ({ id, group: 'g' })).concat({ id: 'x' }, { id: 'y' }, { id: 'z', group: 'g' }), edge = (s, line = 'solid', label) => ({ from: s[0], to: s[1], line, toEnd: 'arrow', fromEnd: 'none', label }), of = (...edges) => joints(nodes, edges, e => e.label).map(e => e.joint);
  assert.deepEqual(of(edge('ax'), edge('bx'), edge('cy')), [0, 0, undefined]); assert.deepEqual(of(edge('ax'), edge('bx', 'dotted'), edge('cx', 'solid', 'reads'), edge('yx')), [undefined, undefined, undefined, undefined], 'another line type, a name, a box in no group');
  assert.deepEqual(of(edge('ax'), edge('bx'), edge('ay'), edge('by')), [undefined, undefined, undefined, undefined], 'this would look like a net'); assert.deepEqual(of(edge('ax'), edge('bx'), edge('ay', 'dotted'), edge('by', 'dotted')), [0, 0, 2, 2]); assert.deepEqual(of({ ...edge('ax'), fromEnd: 'arrow' }, { ...edge('bx'), fromEnd: 'arrow' }), [undefined, undefined], 'both ways');
});
test('a box in the group of its target, which the main flow does not lead to, is a guest', () => {
  const ids = (...a) => guests(graph(...a), 'a').map(g => [g.id, g.to, g.block, g.homes.join('')].join(' ')); assert.deepEqual(ids('a>b b>c c>d k>c', { b: 'g', c: 'g', k: 'g' }), ['k c c g']);
  assert.deepEqual(ids('a>b b>c c>d k>c', { b: 'g', c: 'h', k: 'g' }, { h: 'g' }), ['k c h g'], 'the target stands in a group of its own'); assert.deepEqual(ids('a>b b>c c>d k>c', { b: 'g', c: 'g' }), [], 'in no group'); assert.deepEqual(ids('a>b b>c c>d k>c', { b: 'g', c: 'g', k: 'h' }), [], 'in another group');
  assert.deepEqual(ids('a>b b>c c>d k>c k>b', { b: 'g', c: 'g', k: 'g' }), [], 'two arrows'); assert.deepEqual(ids('a>b b>c c>d k>c g>d', { b: 'g', c: 'g', k: 'g' }), [], 'an arrow starts at the group itself');
});
test('a guest comes in from behind, and only what is in its way moves', () => {
  const at = [['a', block(1, 3, 2.16, 4.16)], ['g', { ...block(4, 2.5, 9, 5), level: 1 }], ['b', block(4.4, 3, 5.56, 4.16)], ['c', block(7, 3, 8.16, 4.16)]], r = more => ({ w: 10, d: 6, at: new Map([...at, ...(more || [])].map(([id, b]) => [id, { ...b }])), edges: new Map([['e0', { path: [[5.56, 3.58], [7, 3.58]] }]]) }), g = { id: 'k', to: 'c', homes: ['g'], block: 'c' };
  const n = guest(r(), g, 'e1', 1.16, null, [.5]), k = n.at.get('k'), c = n.at.get('c'), own = n.at.get('g'), { path } = n.edges.get('e1'); assert.ok(Math.abs(k.x0 - 7) < 1e-9 && Math.abs(c.z0 - k.z1 - .65) < 1e-9 && own.z0 <= k.z0 - .5 + 1e-9 && own.z0 >= .36 - 1e-9, 'behind its target, in its group'); assert.deepEqual(path.map(p => p[0]), [7.58, 7.58]); assert.deepEqual([path[0][1], path[1][1]], [k.z1, c.z0]);
  assert.equal(n.at.get('a').z0 - c.z0, 0, 'the main flow stays straight'); assert.equal(n.edges.get('e0').path[0][1], n.edges.get('e0').path[1][1]); assert.equal(k.level, 2); assert.equal(r().at.get('g').z0, 2.5);
  const far = guest(r([['o', block(6, 0, 9, 1)]]), g, 'e1', 1.16, null, [.5]); assert.ok(far.at.get('g').z0 >= far.at.get('o').z1 + .5 - 1e-9, 'a box behind the group keeps its distance'); assert.equal(far.at.get('o').z0, 0);
  const near = guest(r([['o', block(6, 0, 9, 1)], ['n', block(1, 1.84, 2.16, 3)]]), g, 'e1', 1.16, null, [.5]).at.get('n'); assert.ok(Math.abs(near.z1 - near.z0 - 1.16) < 1e-9, 'a box that ends where the moving part starts keeps its size');
  const tag = { w: 2, h: .3 }; assert.equal(guest(r(), g, 'e1', 1.16, tag, [.5]), null, 'no room for the name'); const { spot } = guest(r(), g, 'e1', 1.16, tag, [.5], true).edges.get('e1'); assert.ok(Math.abs(spot.x - 7.79) < 1e-9 && spot.w === 2);
});
test('the size of a drawing is its size on the screen: the same plan needs less width when it goes away from the viewer and comes back', () => {
  const at = (...l) => ({ at: new Map(l.map((b, i) => [i, b])), edges: new Map() }), across = at(block(0, 8, 2, 10), block(8, 0, 10, 2)), down = at(block(0, 0, 2, 2), block(8, 8, 10, 10)); assert.ok(Math.abs(extent(across) - .65 * 20) < 1e-9); assert.ok(Math.abs(extent(down) - (.49 * 20 + 4.3)) < 1e-9);
  assert.ok(extent({ ...across, edges: new Map([['e', { path: [[0, 12], [2, 12]] }]]) }) > extent(across), 'a cable that goes far outside counts too');
});
test('joined cables from two sides do not meet a straight one at one point', () => {
  const on = [[0, 5], [6, 5]], left = [[0, 8], [4, 8], [4, 5], [6, 5]], right = [[0, 2], [4, 2], [4, 5], [6, 5]]; assert.deepEqual(tee(right, [on, left], []), [[0, 2], [3.7, 2], [3.7, 5], [6, 5]]); assert.equal(tee(left, [on, right], []), left, 'one of the two moves'); assert.equal(tee(right, [on], []), right); assert.equal(tee(right, [left], []), right, 'without the straight one it is no crossing');
  assert.equal(tee(right, [on, left], [[[3.74, 0], [3.74, 4]]]), right, 'another cable is there'); const short = [[3.6, 2], ...right.slice(1)]; assert.equal(tee(short, [on, left], []), short, 'too close to its box'); assert.deepEqual(tee([[2, 0], [2, 4], [5, 4], [5, 6]], [[[5, 0], [5, 6]], [[8, 0], [8, 4], [5, 4], [5, 6]]], []), [[2, 0], [2, 3.7], [5, 3.7], [5, 6]]);
});
test('any blocks can be the main flow, and what comes before and after them stands beside it', () => {
  const g = graph('a>b b>c c>d c>e k>c'), f = split(g, ['b', 'c']); assert.deepEqual(names(f), ['bc', 'a', 'd', 'e', 'k']); assert.deepEqual(f.out, [false, true, true, false]);
  assert.deepEqual(names(split(graph('a>b b>c d>c c>e e>f'), ['b', 'c'])), ['bc', 'a', 'd', 'ef'], 'connected blocks stay together'); assert.deepEqual(names(split(graph('a>b x>y'), ['a'])), ['axy', 'b'], 'a part with no line to the main flow');
  assert.equal(split(g, ['gone']), null, 'a plan for another text'); assert.equal(split(g, []), null); assert.equal(split(g, ['a', 'b', 'c', 'd', 'e', 'k']), null, 'nothing is left');
});
test('a long way turns a corner: each piece of it is tried as the main flow, the most even parts first', () => {
  const all = turns(graph('a>b b>c c>d d>e')); assert.equal(all.length, 14, 'each piece but the whole way'); assert.equal(Math.abs(all[0].main.size - Math.max(...all[0].sides.map(s => s.size))), 0); assert.ok(all.every(f => f.sides.length === f.out.length));
  assert.deepEqual(turns(graph('a>b b>a')).map(f => names(f).join()), ['a,b', 'b,a'], 'a ring ends'); assert.deepEqual(turns({ nodes: [], groups: [], edges: [] }), []);
});
