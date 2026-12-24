import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { joints } from './joints.js';
const HALF = [3000, 3000], line = (kind, ...q) => ({ kind, p: q.flatMap(([x, z]) => [x, 0, z]) });
test('a sea cable goes up to the land and on to its station', () => {
  const r = joints([line('submarine_cable', [3000, 0], [500, 0])], [{ kind: 'cable_landing', x: 300, z: 0 }, { kind: 'substation', x: 480, z: 0 }], HALF); assert.deepEqual(r.risers, [{ family: 'data', at: [500, 0], to: [300, 0] }]); assert.equal(r.bridges.length, 0);
});
test('without a station it still comes ashore', () => { assert.deepEqual(joints([line('submarine_cable', [3000, 0], [500, 0])], [], HALF).risers, [{ family: 'data', at: [500, 0], to: null }]); });
test('two pieces of one cable become one', () => {
  const r = joints([line('submarine_cable', [3000, 0], [500, 0]), line('land_cable', [460, 0], [-3000, 0])], [], HALF); assert.equal(r.bridges.length, 1); assert.deepEqual(new Set([r.bridges[0].a[0], r.bridges[0].b[0]]), new Set([500, 460])); assert.equal(r.risers.length, 0);
});
test('a branch joins the middle of a cable', () => { const r = joints([line('land_cable', [-3000, 0], [3000, 0]), line('land_cable', [100, 40], [100, 3000])], [], HALF); assert.deepEqual(r.bridges.map(b => [b.a, b.b].flat().map(Math.round)), [[100, 40, 100, 0]]); assert.equal(r.risers.length, 0); });
test('a power cable goes up where the overhead line begins', () => { const r = joints([line('power_cable', [-3000, 0], [0, 0]), line('power_line', [10, 0], [3000, 0])], [], HALF); assert.equal(r.risers.length, 1); assert.equal(r.lines.length, 2); });
test('data and power never join', () => { const r = joints([line('land_cable', [-3000, 0], [0, 0]), line('power_line', [10, 0], [3000, 0])], [], HALF); assert.equal(r.bridges.length, 0); });
test('a short piece that touches nothing is left out', () => { const s = line('power_cable', [0, 0], [200, 0]), stream = { kind: 'stream', p: [0, 0, 0, 1, 0, 1] }; assert.deepEqual(joints([s, stream], [], HALF).lines, [stream]); assert.equal(joints([s], [{ kind: 'substation', x: 210, z: 0 }], HALF).lines.length, 1); });
test('on every map, each data cable ends at the edge, at another cable or on the land', () => {
  const dir = new URL('../../data/places/', import.meta.url); let n = 0; for (const f of readdirSync(dir)) {
    if (!f.endsWith('.json') || f === 'index.json') continue; const s = JSON.parse(readFileSync(new URL(f, dir))), half = s.size.map(v => v / 2), r = joints(s.lines || [], s.features, half), touch = q => r.risers.some(u => Math.hypot(u.at[0] - q[0], u.at[1] - q[1]) < 1) || r.bridges.some(b => [b.a, b.b].some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 1));
    for (const l of r.lines) if (/submarine|land_cable/.test(l.kind)) for (const q of [[l.p[0], l.p[2]], [l.p.at(-3), l.p.at(-1)]]) { n++; assert.ok(Math.max(Math.abs(q[0]) - half[0], Math.abs(q[1]) - half[1]) > -61 || touch(q) || r.lines.some(o => o !== l && [[o.p[0], o.p[2]], [o.p.at(-3), o.p.at(-1)]].some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 1)), `${f}: ${l.name} ends at ${q}`); }
  } assert.ok(n > 60);
});
