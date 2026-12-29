import test from 'node:test'; import assert from 'node:assert/strict'; import { change, speed, want } from './touch.js';
const pair = (x, y, X, Y) => [{ x, y }, { x: X, y: Y }];
test('two fingers do nothing at first, and then what they began with', () => {
  const s = pair(100, 300, 250, 310); assert.equal(want(s, pair(104, 303, 248, 306)), null);
  assert.equal(want(s, pair(101, 280, 251, 292)), 'tilt', 'side by side and upward'); assert.equal(want(s, pair(80, 296, 270, 314)), 'move', 'a pinch');
  assert.equal(want(s, pair(120, 300, 270, 310)), 'move', 'sideways'); assert.equal(want(s, pair(100, 280, 250, 330)), 'move', 'a twist'); assert.equal(want(s, pair(100, 300, 250, 280)), 'move', 'one finger rests');
  assert.equal(want(pair(200, 100, 210, 300), pair(200, 80, 210, 280)), 'move', 'fingers above each other move the drawing');
});
test('a pinch says how much closer, how far around, and where', () => {
  const c = change(pair(100, 100, 200, 100), pair(50, 120, 250, 120)); assert.deepEqual(c, { f: 2, turn: 0, from: { x: 150, y: 100 }, to: { x: 150, y: 120 } });
  const t = change(pair(100, 100, 0, 101), pair(100, 100, 0, 99)); assert.ok(Math.abs(t.turn) < .03, 'no jump where the angle starts again'); assert.equal(change(pair(5, 5, 5, 5), pair(5, 5, 6, 5)).f, 1, 'fingers on one place');
});
test('a drawing goes on only after a quick finger', () => {
  const path = [0, 16, 32, 48].map(t => ({ x: t, y: 0, t })); assert.deepEqual(speed(path, 50), [1, 0]); assert.deepEqual(speed(path, 120), [0, 0], 'the finger rested'); assert.deepEqual(speed(path.slice(0, 1), 10), [0, 0]);
  assert.equal(speed(path.map(p => ({ ...p, x: p.x * 50 })), 50)[0], 3, 'not too fast');
});
