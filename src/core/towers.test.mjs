import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { along, STEP } from './towers.js'; import { go } from './doors.js'; import { catalogue } from '../parts/index.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/towers'), of = v => F.items.filter(d => d.view === v);
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('towers: each thing has its texts, its sources and a door that opens', () => {
  const used = new Set([F.wide.ref, F.waves.ref]);
  for (const d of F.items) { for (const [text, ref] of [[d.what, d.ref], [d.fact.text, d.fact.ref]]) { assert.ok(text.length >= 30 && text.length <= 210, `${d.id}: ${text}`); assert.ok(F.refs[ref], d.id); used.add(ref); } if (d.also != null) used.add(d.also); assert.ok(!d.id.includes('-') && ['', 'dishes', 'waves'].includes(d.view), d.id); if (d.door) { const { scene, arg } = go(d.door); assert.ok(scene === 'tech' ? techs.has(arg) : catalogue.some(c => c.id === arg), d.door); } assert.ok(!d.gone || d.gone > d.since, d.id); }
  assert.equal(used.size, F.refs.length, 'each source is used'); assert.equal(new Set(F.items.map(d => d.id)).size, F.items.length);
});
test('towers: they stand in a row by height', () => assert.deepEqual(of('').map(d => d.size), of('').map(d => d.size).sort((a, b) => a - b)));
test('towers: a step of ten has one width, and each antenna compares with its wave as the text says', () => {
  assert.ok(Math.abs(along(.001)) < 1e-9 && Math.abs(along(10) - along(1) - STEP) < 1e-9);
  for (const d of of('waves')) { const r = d.size / d.wave, n = +(/\d[\d,]*/.exec(d.how)?.[0].replace(',', '') ?? 2), want = d.how.includes('larger') ? r / n : 1 / r / n; assert.ok(want > .95 && want < 1.06, `${d.id}: ${want}`); assert.ok(along(d.wave) > 0 && along(d.wave) < 10 * STEP, d.id); }
});
