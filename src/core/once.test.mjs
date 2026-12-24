import test from 'node:test'; import assert from 'node:assert/strict'; import { once } from './once.js';
const long = l => l.reduce((s, p) => s + p.slice(1).reduce((m, q, i) => m + Math.hypot(...q.map((v, k) => v - p[i][k])), 0), 0);
test('two lines on the same way give one line', () => { const r = once([[[0, 0, 0], [4, 0, 0]], [[0, 0, 0], [2, 0, 0], [2, -2, 0]]], .01); assert.equal(long(r), 6); });
test('lines that only cross stay whole', () => { const a = [[[0, 0, 0], [4, 0, 0]], [[2, -2, 0], [2, 2, 0]]]; assert.equal(long(once(a, .01)), 8); });
test('parallel lines side by side stay whole', () => { assert.equal(long(once([[[0, 0, 0], [4, 0, 0]], [[0, 1, 0], [3, 1, 0]]], .01)), 7); });
test('a line inside a longer one goes away', () => { assert.equal(long(once([[[0, 0, 0], [5, 0, 0]], [[1, 0, 0], [3, 0, 0]]], .01)), 5); });
