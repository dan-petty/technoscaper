import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { CARRIERS, brief, long, pieces, trip } from './trip.js';
const { tours } = JSON.parse(readFileSync(new URL('../../data/tours.json', import.meta.url))), { stops } = tours.find(t => t.id === 'follow-one-message');
test('a tour has a meter at all its stops or at none', () => { for (const t of tours) { const n = t.stops.filter(s => s[2]).length; assert.ok(!n || (n === t.stops.length && t.note), t.id); for (const [d, , leg] of t.stops) if (leg) assert.ok(CARRIERS[leg.by] && leg.km >= 0, d); } });
test('the way and the time only grow, and the last text gives the same time', () => {
  const all = stops.map((_, i) => trip(stops, i)); for (let i = 1; i < all.length; i++) assert.ok(all[i].km >= all[i - 1].km && all[i].ms >= all[i - 1].ms);
  assert.equal(long(all.at(-1).km), '7,260 km'); assert.equal(brief(all.at(-1).ms), '36 ms'); assert.match(stops.at(-1)[1], /36 thousandths/); assert.equal(brief(all[1].ms), '30 ns');
});
test('light needs more time in glass than radio in the air', () => { const a = by => trip([['', '', { by, km: 1000 }]], 0).ms; assert.ok(a('light') > 1.4 * a('radio')); });
test('the pieces of the track join', () => { const p = pieces(stops, 30, 8); p.forEach((q, i) => { assert.equal(q[0][0], i * 30); assert.equal(q.at(-1)[0], (i + 1) * 30); assert.ok(q.every(([, y]) => y >= 0 && y <= 16)); }); assert.equal(trip([['a', 'b']], 0), null); });
