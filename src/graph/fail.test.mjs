import test from 'node:test'; import assert from 'node:assert/strict'; import { boxes, fail, members, words } from './fail.js';
/** 'a>b', 'a-b' without a head, 'a=b' with two heads. groups: { g: ['a'] }. */
const graph = (text, groups = {}, up = {}) => { const edges = text.split(' ').map(t => { const [, from, k, to] = t.match(/(\w+)([>=-])(\w+)/); return { from, to, fromEnd: k === '=' ? 'point' : 'none', toEnd: k === '-' ? 'none' : 'point' }; }), names = new Set([...edges.flatMap(e => [e.from, e.to]), ...Object.values(groups).flat()].filter(x => !groups[x])); return { nodes: [...names].map(id => ({ id, group: Object.keys(groups).find(g => groups[g].includes(id)) })), groups: Object.keys(groups).map(id => ({ id, parent: up[id] })), edges }; };
const says = (g, ...stop) => { const r = fail(g, stop); return [r.lost.join(), r.less.join(), r.dead.map(e => e.from + e.to).join()]; };
test('what comes only after a stopped box is lost', () => { assert.deepEqual(says(graph('a>b b>c c>d a>e'), 'b'), ['c,d', 'a', 'ab,bc,cd']); });
test('a second way keeps a box in work', () => { assert.deepEqual(says(graph('a>b a>c b>d c>d'), 'b'), ['', 'a', 'ab,bd']); assert.deepEqual(says(graph('a>b a>c b>d c>d'), 'b', 'c'), ['d', 'a', 'ab,ac,bd,cd']); });
test('the last box takes nothing with it', () => { assert.deepEqual(says(graph('a>b b>c'), 'c'), ['', 'b', 'bc']); });
test('a stopped start takes what only it leads to', () => { assert.deepEqual(says(graph('a>b x>c b>c'), 'a'), ['b', '', 'ab,bc']); });
test('a circle at the start goes on without one of its boxes', () => { assert.deepEqual(says(graph('a>b b>a b>c'), 'a'), ['', 'b', 'ab,ba']); assert.deepEqual(says(graph('a>b b>a b>c'), 'b')[0], 'c'); });
test('a line without a head and one with two heads lead both ways', () => { for (const k of '-=') assert.deepEqual(says(graph(`a${k}b b${k}c`), 'b')[0], ''); assert.equal(says(graph('s>a a-b b>c'), 'a')[0], 'b,c'); });
test('a group stands for its boxes', () => {
  const g = graph('a>G b>c G>d', { G: ['b', 'c'], H: ['x'] }, { H: 'G' }); assert.deepEqual(members(g, 'G').sort(), ['b', 'c', 'x']); assert.deepEqual(says(g, 'G'), ['d', 'a', 'aG,bc,Gd']); assert.deepEqual(says(g, 'b'), ['', 'a', 'bc']);
});
test('nothing stopped, nothing lost', () => { assert.deepEqual(says(graph('a>b b>c c>a x>y')), ['', '', '']); });
test('a box that starts again brings the others back', () => { const g = graph('a>b b>c'); assert.equal(fail(g, ['b']).lost.length, 1); assert.equal(fail(g, []).lost.length, 0); });
test('the address keeps the stopped boxes, and gives no name from a diagram of the visitor', () => {
  const nodes = ['web', 'secret-db', 'cache'].map(id => ({ id })), down = new Set(['secret-db', 'cache']); assert.deepEqual(words(nodes, down, false), ['secret-db', 'cache']); assert.deepEqual(words(nodes, down, true), ['1', '2']);
  for (const own of [true, false]) assert.deepEqual(boxes(nodes, words(nodes, down, own), own), ['secret-db', 'cache']); assert.deepEqual(boxes(nodes, ['none', '9', ''], true), []); assert.deepEqual(boxes(nodes, ['none', '1'], false), []);
});
