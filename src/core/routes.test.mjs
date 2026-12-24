import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drape, landmass, unit } from './routes.js';
const world = JSON.parse(readFileSync(new URL('../../data/world.json', import.meta.url))), km = (a, b) => { const p = unit(...a), q = unit(...b); return 12742 * Math.asin(Math.min(1, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 2)); };
const points = p => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]), level = v => Math.hypot(...v), box = [[0, 0, 10, 0, 10, 10, 0, 10, 0, 0]];
test('a place is on land or not', () => { const dry = landmass(world.land); for (const [lon, lat] of [[8.68, 50.12], [-104.99, 39.74], [133.88, -23.7], [-45, 70], [178, -38.4], [538, -38.4]]) assert.ok(dry(lon, lat), `${lon} ${lat}`); for (const [lon, lat] of [[-30, 40], [-55, 58], [170, 0], [200, 10], [90, -10]]) assert.ok(!dry(lon, lat), `${lon} ${lat}`); });
test('a line steps up at the coast and has no gap', () => {
  const v = drape([-5, 5, 15, 5], landmass(box), { sea: 1, land: 1.1 }), at = v.map(level).map(r => +r.toFixed(3)); assert.equal(at[0], 1); assert.equal(at.at(-1), 1); assert.ok(at.includes(1.1));
  const steps = v.slice(1).map((q, i) => [v[i], q]).filter(([a, b]) => Math.abs(level(a) - level(b)) > .01); assert.equal(steps.length, 2); for (const [a, b] of steps) assert.ok(Math.hypot(...a.map((x, i) => x / level(a) - b[i] / level(b))) < 1e-9, 'the step goes straight up');
});
test('each cable ends at a landing place or on its trunk', () => {
  let n = 0; for (const c of world.cables) {
    const all = ['branches', 'overland', 'pending'].flatMap(k => (c[k] || []).map(p => ({ k, p: points(p) }))).concat({ k: 'p', p: points(c.p) });
    for (const { k, p } of all) for (const q of [p[0], p.at(-1)]) { if (k === 'pending' && q !== p[0]) continue; n++; const home = Math.min(...c.landings.map(l => km(q, [l[1], l[2]]))), joint = Math.min(...all.filter(o => o.p !== p).flatMap(o => o.p.map(m => km(q, m)))); assert.ok(home < .1 || joint < .1, `${c.name}, ${k}: the end ${q} is ${home.toFixed(1)} km from a landing place and ${joint.toFixed(1)} km from the cable`); }
  } assert.ok(n > 180);
});
test('a line reaches each landing place of a cable', () => { for (const c of world.cables) { const all = [c.p, ...['branches', 'overland', 'pending'].flatMap(k => c[k] || [])].flatMap(points); for (const [name, lon, lat] of c.landings) { const d = Math.min(...all.map(q => km(q, [lon, lat]))); assert.ok(d < .1, `${c.name}: ${name} is ${d.toFixed(1)} km from the line`); } } });
