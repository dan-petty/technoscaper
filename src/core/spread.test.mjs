import test from 'node:test'; import assert from 'node:assert/strict'; import { spread, untangle, join } from './spread.js';
const box = (X, Y, more) => ({ X, Y, x: 0, y: 0, wide: 10, up: 12, down: 4, ...more }), over = (a, b) => Math.abs(a.X + a.x - b.X - b.x) < a.wide + b.wide - .01 && a.Y + a.y - a.down < b.Y + b.y + b.up - .01 && b.Y + b.y - b.down < a.Y + a.y + a.up - .01;
test('boxes on one place move apart and stay near', () => {
  const l = Array.from({ length: 9 }, (_, i) => box(100 + i % 3, 50 + i % 2)); spread(l, 300); for (const a of l) for (const b of l) if (a !== b) assert.ok(!over(a, b)); for (const a of l) assert.ok(Math.hypot(a.x, a.y) < 60, `${a.x} ${a.y}`);
});
test('a box that is free stays at its own place', () => { const a = box(0, 0), b = box(100, 0); spread([a, b], 50); assert.deepEqual([a.x, a.y, b.x, b.y], [0, 0, 0, 0]); });
test('a fixed box never moves, the other one goes around it', () => { const a = box(0, 0, { fixed: true }), b = box(3, 1); spread([a, b], 200); assert.deepEqual([a.x, a.y], [0, 0]); assert.ok(!over(a, b)); });
test('it comes to rest', () => { const l = Array.from({ length: 12 }, (_, i) => box(i * 7, (i * 13) % 29)); let m = 0, n = 0; do m = spread(l, 6); while (m >= .3 && ++n < 200); assert.ok(n < 200, `still ${m} after ${n} pictures`); });
test('things that touch become one, and the new one can touch a third', () => { const r = join([{ x: 0, w: 1 }, { x: 1.5, w: 1 }, { x: 3.4, w: 1 }, { x: 20, w: 1 }], (a, b) => Math.abs(a.x - b.x) < a.w + b.w, (a, b) => ({ x: (a.x + b.x) / 2, w: a.w + b.w })); assert.deepEqual(r.map(q => q.w), [3, 1]); });
test('boxes whose lines cross trade places, and the lines get shorter', () => {
  const l = [box(0, 0, { x: 40, y: 40 }), box(40, 0, { x: -40, y: 40 }), box(200, 0, { x: 5, y: 5 })], long = () => l.reduce((s, a) => s + Math.hypot(a.x, a.y), 0), was = long(); assert.equal(untangle(l), 1); assert.deepEqual(l.map(a => [a.x, a.y]), [[0, 40], [0, 40], [5, 5]]); assert.ok(long() < was); assert.equal(untangle(l), 0);
});
