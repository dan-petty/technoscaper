import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { loss, level, bars, watts, far } from './reach.js'; import { catalogue } from '../parts/index.js'; import { ENDS } from '../parts/plugs.js';
const F = JSON.parse(readFileSync(new URL('../../data/connections.json', import.meta.url), 'utf8')), words = s => s.trim().split(/\s+/).length;
test('ten times the distance costs 20 dB, and the loss is that of the textbook', () => { assert.ok(Math.abs(loss(100, 2.4e9) - loss(10, 2.4e9) - 20) < 1e-9); assert.ok(Math.abs(loss(1000, 1e9) - 92.45) < .01); });
test('a GPS signal arrives with -127.5 dBm', () => { const g = F.items.gpssat[0]; assert.ok(Math.abs(level(g, 2.02e7) + 127.5) < .3, String(level(g, 2.02e7))); });
test('bars and words for a level', () => { assert.deepEqual([bars(-40, -100), bars(-95, -100), bars(-100, -100), bars(-140, -100)], [5, 1, 0, 0]); assert.equal(watts(30), '1 W'); assert.equal(watts(-60), '1 nW'); assert.deepEqual([far(.3), far(30), far(20200000)], ['30 cm', '30 m', '20,200 km']); });
test('each connection is complete', () => {
  const used = new Set([F.loss]), ref = i => { assert.ok(F.refs[i], `reference ${i}`); used.add(i); };
  for (const [id, list] of Object.entries(F.items)) {
    assert.ok(catalogue.some(c => c.id === id), id); const model = readFileSync(new URL(`../parts/${id}.js`, import.meta.url), 'utf8');
    for (const c of list) { assert.ok(model.includes(`'${c.part}'`), `${id}: ${c.part}`); assert.match(c.to, /^[+-][xz]$/); assert.ok(c.name.length <= 30, c.name); assert.ok(words(c.note) <= 30, c.note); ref(c.ref); ref(c.noteRef); if (c.reachRef != null) ref(c.reachRef);
      if (c.kind === 'radio') { assert.ok(c.at.length >= 4 && c.at.length <= 5); const b = c.at.map(m => bars(level(c, m), c.floor)); assert.ok(b[0] >= 4 && b.at(-1) >= 1 && b.every((v, i) => !i || v <= b[i - 1]), `${id}: ${c.name}: ${b}`); } else assert.ok(c.plug === 'own' || ENDS.includes(c.plug), c.plug); }
  }
  F.refs.forEach((r, i) => { assert.ok(used.has(i), `reference ${i} is not used`); assert.match(r.url, /^https:/); });
});
