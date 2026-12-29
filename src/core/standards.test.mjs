import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/standards.json', import.meta.url), 'utf8'));
test('every story says what happened, what came of it and what it shows', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['paths', 'places'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 240 && d.after.length <= 300 && d.lesson.length <= 90, d.id); assert.ok(d.since >= 1840 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 3, l.id);
});
test('every way has a place where somebody decides, and it ends with the standard', () => { for (const r of file.paths.rows) { assert.ok(r.steps.some(s => s.vote), r.id); assert.deepEqual(r.steps.map(s => !!s.end), r.steps.map((_, i) => i === r.steps.length - 1), r.id); assert.ok(r.who && r.decides && r.refs.length, r.id); } });
test('every body has a home on the map, and no two boards lie on each other', () => { const P = file.places.items; for (const d of P) assert.ok(Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180, d.id); for (const a of P) for (const b of P) if (a !== b) assert.ok(Math.abs(a.tile[0] - b.tile[0]) > 57 || Math.abs(a.tile[1] - b.tile[1]) > 12, `${a.id} ${b.id}`); });
test('every source is used', () => { const used = new Set([...file.items, ...file.places.items].flatMap(d => [d.ref, d.more ?? d.ref]).concat(file.paths.rows.flatMap(r => r.refs))); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
