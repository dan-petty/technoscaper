import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/games.json', import.meta.url), 'utf8'));
test('every story says what happened, what came of it and what it shows', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['teapot', 'sold'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 240 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since >= 1950 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 2, l.id);
});
test('every step has an idea first, and players later', () => { assert.equal(file.steps.items.length, 6); for (const s of file.steps.items) assert.ok(s.year <= s.play && s.game && s.what, s.id); });
test('the towers go from the highest to the lowest', () => { const v = file.sold.items.map(d => d.value); assert.deepEqual(v, [...v].sort((a, b) => b - a)); });
test('every source is used', () => { const used = new Set([...file.items, ...file.steps.items].flatMap(d => [d.ref, d.more ?? d.ref]).concat(file.steps.ref, file.sold.ref, file.sold.items.map(d => d.ref ?? file.sold.ref))); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
