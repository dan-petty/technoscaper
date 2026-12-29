import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/protest.json', import.meta.url), 'utf8')), code = readFileSync(new URL('../scenes/protest.js', import.meta.url), 'utf8');
test('every movement says what happened, what came of it and what it shows', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['cut', 'years'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 240 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since >= 1960 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 2, l.id);
});
test('each way around a cut network has a model and says how it can fail', () => { assert.equal(file.cut.items.length, 6); for (const d of file.cut.items) { assert.ok(d.name.length <= 20 && d.what && d.weak, d.id); assert.match(code, new RegExp(`\\b${d.id}: \\(\\) =>`), d.id); } });
test('the shutdowns of ten years in a row, and never more during protests than in all', () => { file.years.items.forEach((d, i, a) => { assert.equal(d.year, a[0].year + i); assert.ok(d.protest < d.all && d.lands < d.all, d.year); }); assert.equal(file.years.items.length, 10); });
test('every source is used', () => { const used = new Set([...file.items, ...file.cut.items, file.years].flatMap(d => [d.ref, d.more ?? d.ref])); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
