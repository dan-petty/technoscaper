import test from 'node:test'; import assert from 'node:assert/strict'; import { covers, height, heights, trace, straight, beside } from './cables.js';
const T = .2, slab = (x0, z0, x1, z1, top) => ({ x0, z0, x1, z1, top });
/** Every point of a line that a slab covers. */
const hidden = (line, slabs) => line.slice(1).flatMap((b, i) => Array.from({ length: 21 }, (_, k) => line[i].map((v, j) => v + (b[j] - v) * k / 20))).filter(([x, y, z]) => slabs.some(a => covers(a, x, z, y, T)));
test('a slab covers what lies behind it, as far as it is higher', () => { const a = slab(0, 0, 4, 4, 1); assert.ok(covers(a, -.5, 1, 0, T)); assert.ok(!covers(a, -1.2, 1, 0, T)); assert.ok(!covers(a, 4.5, 1, 0, T)); assert.ok(!covers(a, -.5, 1, 1, T)); });
test('a cable that goes into a raised slab climbs where the viewer sees it, and arrives flat', () => {
  const low = slab(-6, -4, 6, 4, .2), high = slab(0, -2, 4, 3, 1.2), runs = [{ line: [[-1.3, 0], [0, 0]], floor: .2 }, { line: [[0, 0], [1, 0]], floor: 1.2 }]; for (const r of runs) r.y = height(r.line, r.floor, [low, high], T);
  const line = trace(runs, .2, 1.2); assert.deepEqual(line, [[-1.3, .2, 0], [-1.3, 1.2, 0], [0, 1.2, 0], [1, 1.2, 0]]); assert.deepEqual(hidden(line, [high]).filter(p => p[0] > -1.29), []);
});
test('a cable that runs past a slab stays above its edge', () => { const a = slab(0, 0, 8, 4, 1), pts = [[-2, -.4], [9, -.4]]; assert.equal(height(pts, 0, [a], T), 1); assert.equal(height([[-2, -1.5], [9, -1.5]], 0, [a], T), 0); assert.equal(height([[-2, 4.5], [9, 4.5]], 0, [a], T), 0); });
test('a cable that comes from above comes down in front of its arrow', () => { const line = trace([{ line: [[0, 0], [3, 0]], y: 1 }], 0, 0); assert.deepEqual(line, [[0, 0, 0], [0, 1, 0], [2.5, 1, 0], [2.5, 0, 0], [3, 0, 0]]); assert.deepEqual(trace([{ line: [[0, 0], [.3, 0]], y: 0 }], 0, 0), [[0, 0, 0], [.3, 0, 0]]); });
test('a cable has no gap: each piece starts where the last one ends', () => { const line = trace([{ line: [[0, 0], [1, 0]], y: .5 }, { line: [[1, 0], [1, 2], [3, 2]], y: 1.5 }, { line: [[3, 2], [5, 2]], y: .2 }], 0, .2); for (const [i, b] of line.slice(1).entries()) assert.equal(b.filter((v, k) => Math.abs(v - line[i][k]) > 1e-9).length, 1); });
test('steps too small to mean anything go away, real corners stay', () => {
  assert.deepEqual(straight([[0, 0], [1, 0], [1, .05], [4, .05]]), [[0, .05], [4, .05]]); assert.deepEqual(straight([[0, 0], [3, 0], [3, 2], [3.1, 2], [3.1, 5]]).length, 3); assert.deepEqual(straight([[0, 0], [1, 0], [1, 2], [4, 2]]), [[0, 0], [1, 0], [1, 2], [4, 2]]); assert.deepEqual(straight([[0, 0], [2, 0], [5, 0]]), [[0, 0], [5, 0]]); assert.deepEqual(straight([[0, 0], [2, .02], [2, 3]]), [[0, 0], [2, 0], [2, 3]], 'a slant');
});
test('the heights follow the corner of the viewer', () => { const a = slab(0, 0, 4, 4, 1); assert.ok(covers(a, 4.5, 4.5, 0, T, [-1, -1])); assert.ok(!covers(a, 4.5, 4.5, 0, T, [1, 1])); assert.equal(height([[4.4, 1], [6, 1]], 0, [a], T, [-1, 1]), 1); });
test('a tag behind a model moves to the free side of its cable', () => {
  const spot = { x: -.7, z: -1.1, w: .6, h: .3 }, node = { x: 0, z: 0 }, path = [[.1, -3], [.1, -.6]], far = { x: -2, z: -2.8, w: .6, h: .3 }; assert.equal(beside(far, [node], 1.16, path, []), far);
  const moved = beside(spot, [node], 1.16, path, []); assert.ok(Math.abs(moved.x - .3) < 1e-9 && moved.z === spot.z); const wall = { x: .2, z: -3, w: 1, h: 3 }, slid = beside(spot, [node], 1.16, path, [wall]); assert.ok(slid.x === spot.x && slid.z < spot.z, 'along the cable'); assert.equal(beside(spot, [node], 1.16, path, [wall, { x: -1, z: -3, w: 1, h: 3 }]), spot);
  const up = { ...node, top: 1 }, clear = { x: -2.2, z: -2, w: .6, h: .3 }; assert.equal(beside(clear, [node], 1.16, path, []), clear); assert.notEqual(beside(clear, [up], 1.16, path, []), clear, 'a raised box hides more');
});
test('lines that do not cross in plan do not cross on the screen: they get one height', () => {
  const low = slab(6, 4, 9, 7, .2), high = slab(6, -4, 9, 2, 1.2), slabs = [low, high], one = (pts, floor, on = null) => ({ start: 2, pieces: [{ pts, floor, on }] }), y = list => heights(list, slabs, T).map(r => r[0].y); // as in "From kubectl apply to a running Pod"
  const third = [[0, 0], [2.5, 0], [2.5, 1.5], [6, 1.5]], fourth = [[0, .4], [2, .4], [2, 5], [6, 5]];
  assert.deepEqual(y([one(third, 1.2), one(fourth, .2), one([[0, 20], [6, 20]], 0)]), [1.2, 1.2, 0]); // the far line keeps its own height
  assert.deepEqual(y([one(third, 1.2), one(fourth, .2, 'x')]), [1.2, .2]); // a line on another surface is not in the same space
  assert.deepEqual(heights([one(third, .3), one([[1, -3], [1, 3]], 0)], [], T).map(r => r[0].y), [.3, 0]); // a real crossing stays as it is
});
test('a cable stays on its surface and climbs just before the slab that would cover it', () => {
  const high = slab(6, -2, 9, 2, 1), pts = [[0, 0], [6, 0]], [[h]] = heights([{ start: .2, pieces: [{ pts, floor: .2, on: 'ground' }] }], [high], T); assert.equal(h.low, .2); assert.equal(h.y, 1); assert.ok(h.wait > 4.8 && h.wait < 5.2, h.wait);
  const line = trace([{ line: pts, ...h }], .2, 1); assert.deepEqual(line.map(p => p[1]), [.2, .2, 1, 1]); assert.deepEqual(hidden(line, [high]), []);
  const [[side]] = heights([{ start: .2, pieces: [{ pts: [[12, 0], [9, 0]], floor: 1, on: null }] }], [high], T); assert.deepEqual([side.y, side.wait], [.2, 0]); // from the open side nothing covers it, so it only climbs to its arrow
  const up = trace([{ line: [[12, 0], [9, 0]], ...side }], .2, 1); assert.deepEqual(up.at(-1), [9, 1, 0]); assert.ok(up.at(-2)[0] - 9 > .4 && up.at(-2)[1] === 1, 'the line meets the arrow at its height');
});
