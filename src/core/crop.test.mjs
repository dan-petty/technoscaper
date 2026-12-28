import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crop, cutRing } from './crop.js';
test('a ring is cut at the edges of the square', () => { const p = cutRing([-50, -5, 50, -5, 50, 5, -50, 5], 10); assert.equal(p.length, 8); assert.ok(p.every(v => Math.abs(v) <= 10)); assert.deepEqual(cutRing([20, 20, 30, 20, 30, 30], 10), []); });
test('a square of a place has its own middle, heights, houses and roads', () => {
  const n = 11, elev = Array.from({ length: n * n }, (_, i) => i % n * 10 + (i / n | 0)), site = { size: [100, 100], grid: { nx: n, nz: n, step: 10, min: 0, max: 110 }, land: [{ p: [-50, -50, 50, -50, 50, 50, -50, 50] }], roads: [{ k: 'primary', p: [-50, 20, 10, 20, 20, 20, 30, 20, 50, 20] }], buildings: [{ p: [18, 18, 22, 18, 22, 22], h: 9 }, { p: [-40, 0, -30, 0, -30, 9], h: 5 }], features: [{}], lines: [{}] };
  const c = crop(site, elev, 21, 19, 40); assert.deepEqual(c.middle, [20, 20]); assert.deepEqual(c.site.size, [40, 40]); assert.equal(c.elev.length, 25); assert.equal(c.elev[0], 50 + 5); assert.equal(c.elev[12], 77); assert.deepEqual(c.site.buildings.map(b => b.p), [[-2, -2, 2, -2, 2, 2]]); assert.deepEqual(c.site.roads.map(r => r.p), [[-10, 0, 0, 0, 10, 0]]); assert.equal(c.site.features.length, 0); assert.deepEqual(c.part, [.5, .5, .4, .4]);
});
