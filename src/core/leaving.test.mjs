import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { hours } from './leaving.js'; import { go } from './doors.js'; import { catalogue } from '../parts/index.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/leaving');
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('leaving: each spacecraft has its texts, its sources and a door', () => {
  const used = new Set([F.ref, F.edge.ref, F.day.ref, F.far.ref]);
  for (const d of F.items) { for (const [text, ref] of [[d.what, d.ref], [d.now.text, d.now.ref], [d.fact.text, d.fact.ref], [d.aboard.text, d.aboard.ref]]) { assert.ok(text.length >= 30 && text.length <= 210, `${d.id}: ${text}`); assert.ok(F.refs[ref], d.id); used.add(ref); } const { scene, arg } = go(d.door); assert.ok(scene === 'tech' ? techs.has(arg) : catalogue.some(c => c.id === arg), d.door); assert.ok(!d.lost || d.lost > d.since, d.id); }
  assert.equal(used.size, F.refs.length, 'each source is used'); assert.deepEqual(F.items.map(d => d.au), F.items.map(d => d.au).sort((a, b) => b - a), 'the farthest one comes first');
});
test('leaving: light needs 24 hours to the mark of one light-day, and no spacecraft was there yet on the day of the numbers', () => { assert.ok(Math.abs(hours(F.day.au) - 24) < .05); assert.ok(F.items[0].au < F.day.au); assert.ok(Math.abs(F.day.au * .1496 - 25.9) < .05); });
