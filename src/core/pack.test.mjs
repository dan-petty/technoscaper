import test from 'node:test'; import assert from 'node:assert/strict'; import { pack } from './pack.js';
const apart = (sizes, at, gap) => { for (let i = 0; i < at.length; i++) for (let k = 0; k < i; k++) { const s = (sizes[i].w + sizes[k].w) / 2, d = ((sizes[i].d ?? sizes[i].w) + (sizes[k].d ?? sizes[k].w)) / 2; assert.ok(Math.abs(at[i][0] - at[k][0]) >= s + gap - 1e-6 || Math.abs(at[i][1] - at[k][1]) >= d + gap - 1e-6, `${i} and ${k} touch`); } };
test('squares keep their distance and stay on the plate', () => {
  for (const list of [[3], [10, 7, 6.8, 6, 4, 3, 2.2, 1, .8, .8], [1, 9, 1, 9, 2], Array.from({ length: 36 }, (_, i) => 10 / (i + 1))]) { const sizes = list.map(w => ({ w })), p = pack(sizes, 1.2); assert.equal(p.at.length, list.length); apart(sizes, p.at, 1.2); p.at.forEach(([x, z], i) => { assert.ok(Math.abs(x) + list[i] / 2 <= p.w / 2 + 1e-6); assert.ok(Math.abs(z) + list[i] / 2 <= p.d / 2 + 1e-6); }); }
});
test('plates that are not square pack too', () => { const sizes = [{ w: 20, d: 12 }, { w: 8, d: 14 }, { w: 9, d: 5 }], p = pack(sizes, 2); apart(sizes, p.at, 2); });
