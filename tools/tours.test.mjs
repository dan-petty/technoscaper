import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const json = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8')), { tours } = json('tours');
const doors = new Set(json('search').kinds.filter(k => k.scene !== 'tour').flatMap(k => k.items.map(i => `${k.scene}:${i[0]}`)));
test('each stop of a tour opens a thing that is there', () => { for (const t of tours) for (const [door] of t.stops) assert.ok(doors.has(door), `${t.id}: ${door}`); });
test('a tour has a name for the address, no stop twice, and texts that fit in the box', () => {
  assert.equal(new Set(tours.map(t => t.id)).size, tours.length);
  for (const t of tours) { assert.match(t.id, /^[a-z0-9-]+$/); assert.equal(new Set(t.stops.map(s => s[0])).size, t.stops.length, t.id); assert.ok(t.stops.length >= 5 && t.stops.length <= 10, t.id); for (const [d, s] of t.stops) assert.ok(s.length >= 40 && s.length <= 170, `${d}: ${s.length} letters`); }
});
