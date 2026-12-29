import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/web.json', import.meta.url), 'utf8')), { formats, sharing, wars } = file;
test('every story says what happened, what came of it and what it shows', () => {
  for (const set of [formats, sharing]) { const ids = new Set(); for (const d of set.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['wars', 'sharing'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 230 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since > 1980 && d.since < 2027, d.id); assert.ok(set.layers.some(l => l.id === d.layer), d.id); } for (const l of set.layers) assert.ok(set.items.filter(d => d.layer === l.id).length > 2, l.id); }
});
test('a ribbon never runs from one source of numbers into the next', () => {
  const part = y => wars.counts.findIndex(([a, z]) => y >= a && y <= z);
  for (const b of wars.items) for (const r of b.runs) { assert.ok(r.length > 1, b.id); assert.equal(new Set(r.map(([y]) => part(y))).size, 1, b.id); r.forEach(([y, v], i) => { assert.ok(v >= 0 && v <= 100, b.id); if (i) assert.equal(y, r[i - 1][0] + 1, b.id); }); }
});
test('the shares of one year are not more than the whole', () => { for (let y = 1994; y < 2027; y++) assert.ok(wars.items.flatMap(b => b.runs.flat()).filter(p => p[0] === y).reduce((s, p) => s + p[1], 0) <= 100.5, String(y)); });
test('the four browsers that led are the ones that the text names', () => { const led = wars.items.filter(b => Math.max(...b.runs.flat().map(p => p[1])) > 50).map(b => b.name).sort(); assert.deepEqual(led, ['Chrome', 'Internet Explorer', 'Mosaic', 'Netscape']); for (const n of led) assert.ok(wars.what.includes(n), n); });
test('every source is used', () => { const used = new Set([...formats.items, ...sharing.items].flatMap(d => [d.ref, d.more ?? d.ref]).concat(wars.refs, [...wars.items, ...wars.events].map(d => d.ref))); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
