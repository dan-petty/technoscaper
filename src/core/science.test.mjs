import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), file = read('science');
test('every story says what happened, what came of it and what it shows', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['crispr', 'cost'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 240 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since >= 1890 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); if (d.see) { const [page, id] = d.see[0].split('-'); assert.ok(read(page).items.some(x => x.id === id), d.see[0]); } }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 2, l.id);
});
test('CRISPR has six steps, each with a fact', () => { assert.equal(file.crispr.items.length, 6); for (const s of file.crispr.items) assert.ok(s.name.length <= 20 && s.what && s.fact, s.id); });
test('the price of a genome has every year, and the blocks behind halve every two years', () => { const v = file.cost.items; v.forEach((d, i) => { assert.equal(d.year, 2001 + i); assert.ok(d.value > 0); if (i > 1) assert.ok(Math.abs(v[i - 2].moore / d.moore - 2) < .02, String(d.year)); }); assert.equal(v[0].value, v[0].moore); });
test('every source is used', () => { const used = new Set([...file.items, ...file.crispr.items].flatMap(d => [d.ref, d.more ?? d.ref]).concat(file.crispr.ref, file.cost.ref)); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
