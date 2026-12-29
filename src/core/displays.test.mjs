import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { machineOf } from '../parts/index.js';
import { places, points } from '../scenes/displays.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/displays');
const techs = new Map(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => [t.id, t])));
test('each screen has its size, its facts, its sources and working doors', () => {
  const used = new Set([F.giant.ref, F.first.ref]), rows = new Set(F.rows.map(r => r.id)); assert.equal(new Set(F.items.map(x => x.id)).size, F.items.length);
  for (const x of F.items) {
    assert.match(x.id, /^[a-z0-9]+$/); assert.ok(rows.has(x.kind), x.id); assert.ok(x.since >= 1970 && x.since <= 2026, x.id); assert.ok(Number.isInteger(x.w) && Number.isInteger(x.h) && points(x) >= 1e4, x.id);
    for (const [text, ref] of [[x.what, x.ref], [x.more.text, x.more.ref]]) { assert.ok(text.length >= 15 && text.length <= 190, `${x.id}: ${text}`); assert.ok(F.refs[ref], x.id); used.add(ref); }
    assert.ok(techs.has(x.tech), `${x.id}: ${x.tech}`); if (x.part) assert.ok(machineOf(x.part[0].replace('assembly:', '')), x.id);
  }
  assert.equal(used.size, F.refs.length, 'each source is used');
});
test('the list of kinds has each display technology once', () => {
  const kinds = F.kinds.flatMap(k => k.tech); assert.equal(new Set(kinds).size, kinds.length); for (const k of kinds) assert.ok(techs.has(k), k);
  for (const t of techs.values()) if (t.family === 'display') assert.ok(kinds.includes(t.id), t.id);
});
test('no screen of a row touches the next one, and no row is wider than the wall', () => {
  const { at, wide } = places(F);
  for (const r of F.rows) { const own = F.items.filter(d => d.kind === r.id).sort((a, b) => a.since - b.since).map(d => [at.get(d.id)[0], d.w / 2000]); own.forEach(([x, half], i) => { assert.ok(x + half <= wide / 2 + 1e-9, r.id); if (i) assert.ok(x - half - own[i - 1][0] - own[i - 1][1] > .1, r.id); }); }
});
