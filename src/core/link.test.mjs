import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edge, ground, surface, link, fails } from './link.js';
import { loss } from './reach.js';
const near = (a, b, e = .1) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`), W5 = { dbm: 50, gain: 23, hz: 5.5e9, steps: [{ dbm: -64, bps: 5e8 }, { dbm: -87, bps: 6e7 }] };
test('an edge on the line takes 6 dB, one far below takes nothing', () => { near(edge(0), 6.03); assert.equal(edge(-1), 0); near(edge(2.4), 20.5, .3); });
test('flat ground far below the line costs nothing', () => { const g = ground(Array(101).fill(0), 100, 100, 3000, 5.5e9); near(g.db, 0, .01); assert.ok(g.over < -99); });
test('a hill between two antennas: the place and the height of the hill', () => {
  const hs = Array(101).fill(0); hs[30] = 150; const g = ground(hs, 50, 50, 3000, 9e8); near(g.at, .3, .001); near(g.over, 100.07); // 7 cm of curve
  const v = 100.07 * Math.sqrt(2 * 3000 / (299792458 / 9e8 * 900 * 2100)); near(g.db, edge(v) + 10.06, .3); // one edge, and the 10 dB of equation 57
});
test('a longer wave gets better around a hill', () => { const hs = Array(101).fill(0); hs[50] = 80; assert.ok(ground(hs, 30, 30, 3000, 9e8).db + 10 < ground(hs, 30, 30, 3000, 2.8e10).db); });
test('both ways cost the same', () => { const hs = Array.from({ length: 60 }, (_, i) => 40 * Math.sin(i / 7) ** 2 + (i % 11)); near(ground(hs, 45, 20, 2000, 2e9).db, ground([...hs].reverse(), 20, 45, 2000, 2e9).db, 1e-6); });
test('a house stands on the ground of the grid', () => { const s = surface([200, 200], 10, () => 5, [{ p: [-20, -20, 20, -20, 20, 20, -20, 20], h: 30 }]); assert.equal(s.at(0, 0), 35); assert.equal(s.at(50, 0), 5); assert.equal(s.land(0, 0), 5); });
test('a link in the open is free space, and rain takes from it', () => {
  const s = surface([4000, 4000], 10, () => 0, []), a = { x: -1500, z: 0, y: 60 }, b = { x: 1500, z: 0, y: 60 }, l = link(s, a, b, W5); near(l.dbm, 73 - loss(3000, 5.5e9), .1); assert.equal(l.step.bps, 5e8);
  assert.ok(link(s, a, b, { ...W5, hz: 2.41e10 }, true).rain > 10); assert.ok(link(s, a, b, W5, true).rain < 1);
});
test('the first reason of a failure', () => {
  const l = { step: { bps: 100 }, ground: { db: 0 } }, r = { steps: [{ dbm: 0, bps: 1000 }] }; assert.equal(fails({ bps: 50 }, r, l), null); assert.equal(fails({ bps: 500 }, r, l), 'weak'); assert.equal(fails({ bps: 5000 }, r, l), 'slow'); assert.equal(fails({ bps: 1, battery: true }, r, l), 'battery'); assert.equal(fails({ bps: 1, moves: true }, { ...r, aimed: true }, l), 'aimed');
  assert.equal(fails({ bps: 1 }, r, { step: null, ground: { db: 20 } }), 'blocked'); assert.equal(fails({ bps: 1 }, r, { step: null, ground: { db: 0 } }), 'far');
});
test('each job of the game has the form that the page needs', async () => {
  const { readFileSync } = await import('node:fs'), f = JSON.parse(readFileSync(new URL('../../data/signals/connect.json', import.meta.url))), ids = f.radios.map(r => r.id);
  for (const r of f.radios) { assert.ok(f.refs[r.ref] && (r.ref2 == null || f.refs[r.ref2]), r.id); assert.deepEqual(r.steps.map(s => s.bps), r.steps.map(s => s.bps).sort((a, b) => b - a)); assert.ok(r.steps.every((s, i, l) => !i || s.dbm < l[i - 1].dbm)); }
  for (const j of f.jobs) { const m = /^([a-z0-9]+)-\d+-\d+-(\d+)$/.exec(j.answer); assert.ok(m && ids.includes(m[1]) && f.masts.includes(+m[2]), j.id); assert.ok(j.story && j.tip && j.after && j.needs.length && j.sites.length > 1); }
});
