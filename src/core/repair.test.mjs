import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { WAYS, bitsOf, textOf, crc8, trip, burst, says } from './repair.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), T = 'HI', size = w => WAYS[w].encode(bitsOf(T)).length, each = (w, f) => { for (let i = 0; i < size(w); i++) f(i); };
test('without noise each way brings the message', () => { for (const w in WAYS) { const r = trip(w, T, new Set()); assert.equal(textOf(r.data), T, w); assert.ok(!r.alarm && !r.fixed.length, w); } });
test('CRC-8 has the check value of its standard', () => assert.equal(crc8(bitsOf('123456789')).join(''), (0xf4).toString(2)));
test('one hit: parity and CRC notice it, the others repair it, and no protection misses it', () => {
  for (const w of ['parity', 'crc']) each(w, i => assert.ok(trip(w, T, new Set([i])).alarm, `${w} ${i}`)); for (const w of ['thrice', 'hamming', 'mixed']) each(w, i => { const r = trip(w, T, new Set([i])); assert.equal(textOf(r.data), T, `${w} ${i}`); assert.deepEqual(r.fixed, [i]); });
  each('none', i => { const r = trip('none', T, new Set([i])); assert.ok(r.left.length === 1 && !r.alarm); });
});
test('two hits in one byte get past parity, but not past CRC', () => { const r = trip('parity', T, new Set([0, 1])); assert.ok(!r.alarm && r.left.length === 2); for (let i = 0; i < 24; i++) for (let j = 0; j < i; j++) assert.ok(trip('crc', T, new Set([i, j])).alarm); });
test('a burst of four breaks the Hamming code, but not with mixed order', () => { let bad = 0; for (let k = 0; k < 28; k++) { bad += trip('hamming', T, new Set(burst('hamming', k, 4))).left.length > 0; if (k <= 24) assert.equal(trip('mixed', T, new Set(burst('mixed', k, 4))).left.length, 0, `from ${k}`); } assert.ok(bad > 20, `${bad} of 28`); });
test('each bit has its own place in the table', () => { for (const w in WAYS) { const at = new Set(); each(w, i => at.add(WAYS[w].place(i).slice(0, 2).join())); assert.equal(at.size, size(w), w); if (WAYS[w].order) assert.equal(new Set(WAYS[w].order).size, size(w)); } });
test('the sentence fits the result', () => { assert.match(says(trip('none', T, new Set())), /^No noise/); assert.match(says(trip('none', T, new Set([3]))), /notices nothing/); assert.match(says(trip('crc', T, new Set([3]))), /asks for the message again/); assert.match(says(trip('hamming', T, new Set([3]))), /repaired it/); assert.match(says(trip('hamming', T, new Set([2, 4]))), /too much/); assert.match(says(trip('parity', T, new Set([8, 17]))), /something is wrong/); });
test('each fix has its facts and its source', () => {
  const F = read('signals/interference'), used = new Set(), kinds = new Set(F.kinds.map(k => k.id)), techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
  for (const d of F.items) { assert.ok(kinds.has(d.kind) && d.name.length <= 28 && d.what.split(/\s+/).length <= 48, d.id); for (const r of [d.ref, d.more?.ref].filter(r => r != null)) { assert.ok(F.refs[r], d.id); used.add(r); } if (d.tech) assert.ok(techs.has(d.tech), `${d.id}: ${d.tech}`); if (d.lab) assert.ok(WAYS[d.lab], d.id); }
  assert.deepEqual(F.refs.map((_, i) => i).filter(i => !used.has(i)), []); assert.equal(new Set(F.items.map(d => d.id)).size, F.items.length);
});
