import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/works.json', import.meta.url), 'utf8'));
test('every story says what happened, what came of it and what it shows', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['street', 'ships'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 240 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since >= 1800 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 2, l.id);
});
test('each thing under the street has a place in the drawing', () => { const code = readFileSync(new URL('../scenes/works.js', import.meta.url), 'utf8'); for (const d of file.under.items) { assert.ok(d.name.length <= 20 && d.what && d.fact, d.id); assert.match(code, new RegExp(`\\b${d.id}: \\[`), d.id); } });
test('the ships go from the smallest to the largest', () => { const v = file.ships.items.map(d => d.teu); assert.deepEqual(v, [...v].sort((a, b) => a - b)); for (const d of file.ships.items) assert.ok(d.long > 100 && d.long <= 400 && d.wide < 62 && d.say, d.id); });
test('every source is used', () => { const used = new Set([...file.items, ...file.under.items, ...file.ships.items].flatMap(d => [d.ref, d.more ?? d.ref])); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
