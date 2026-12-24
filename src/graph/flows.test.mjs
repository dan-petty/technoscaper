import test from 'node:test'; import assert from 'node:assert/strict'; import { flows, cost, direct, slack, room } from './flows.js';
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
  const flat = [[0, 0], [4, 0]]; assert.ok(Math.abs(cost(flat, []) - 1.4) < 1e-9); assert.ok(cost(flat, [[[2, -1], [2, 1]]]) > cost([[0, 0], [0, 1], [4, 1]], [])); assert.equal(cost(flat, [[[4, 0], [8, 0]]]), cost(flat, [])); assert.equal(cost(flat, [], [block(1, -1, 2, 1)]), cost(flat, []) + 4);
});
test('a cable from the edge goes the short way when that is free', () => {
  const path = [[6, 0], [6, 1], [2, 1], [2, 4]]; assert.deepEqual(direct(path, [], [], .2), [[2, 0], [2, 4]]); assert.deepEqual(direct(path, [block(1, 0, 3, .8)], [], .2)[0], [.6, 0], 'past the box that is in the way'); assert.equal(direct(path, [block(-9, 0, 7, .8)], [], .2), path, 'no way past the box'); assert.equal(direct(path, [], [[[2.1, -1], [2.1, 3]]], .2), path, 'another cable is too close');
  const long = [[8, 0], [8, .5], [9, .5], [9, 4], [1, 4]]; assert.deepEqual(direct(long, [block(3, 1, 5, 3)], [], .2), [[2.6, 0], [2.6, 4], [1, 4]], 'beside the box');
});
test('things move closer until the first one is in the way', () => { const there = [block(0, 5, 2, 6), block(4, 3, 6, 4)]; assert.equal(slack([block(0, 0, 2, 1)], there, .5), 3.5); assert.equal(slack([block(0, 0, 2, 1), block(4, 0, 5, 1)], there, .5), 1.5); assert.equal(slack([block(9, 0, 10, 1)], there, .5), Infinity); });
test('the name of a slab stands beside a cable that comes through the front edge', () => {
  const slab = block(0, 0, 5, 3), name = { width: 2, height: .3 }, at = (...paths) => room(slab, name, paths).x0; assert.equal(at(), .3); assert.equal(at([[4, 1], [4, 5]]), .3); assert.equal(at([[1, 1], [1, 5]]), 1.15); assert.equal(at([[1, 1], [1, 2]]), .3, 'this one ends before the name'); assert.equal(at([[1, 1], [1, 5]], [[3, 1], [3, 5]]), .3, 'no place is free');
});
