import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { row, pack, manchester, mlt3, data, cell, CELLS } from './linecode.js';
test('Manchester has a jump in the middle of every bit, up for a 1', () => { assert.deepEqual(manchester([1, 0, 0]), [0, 1, 1, 0, 1, 0]); });
test('MLT-3 walks through its loop on a 1 and rests on a 0', () => { assert.deepEqual(mlt3([1, 1, 0, 1, 1, 0, 1]), [2, 1, 1, 0, 1, 1, 2]); });
test('a row of MLT-3 repeats without a joint', () => { for (let s = 1; s < 40; s++) { const b = data(CELLS, s, 4), a = mlt3([...b, ...b]); assert.deepEqual(a.slice(0, CELLS), a.slice(CELLS)); } });
test('each code uses its number of levels, and a shader can read them', () => {
  for (const [id, n] of Object.entries({ manchester: 2, mlt3: 3, pam3: 3, pam5: 5, nrz: 2, pam4: 4 })) { const r = row(id); assert.equal(r.levels, n); assert.equal(new Set(r.cells).size, n, id); assert.equal(Math.min(...r.cells), 0); assert.equal(Math.max(...r.cells), 15); }
  for (const id of ['manchester', 'pam16', 'qam16-dp']) { const r = row(id), p = pack(r.cells); assert.equal(r.cells.length, CELLS); r.cells.forEach((v, i) => assert.equal((p[i >> 3] >>> (4 * (i & 7))) & 15, v)); }
});
test('a faster code has shorter symbols', () => { let last = 99; for (const b of [7.5e6, 2e7, 1.25e8, 8e8, 3.2e9, 2.6e10]) { assert.ok(cell(b) < last); last = cell(b); } assert.ok(cell(1.2e11) >= 5); });
