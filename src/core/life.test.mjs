import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { hundred, yearly, share, plots } from './life.js';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), life = read('life'), deals = read('deals');
test('a hundred companies stay a hundred', () => { assert.deepEqual(hundred([1, 1, 1]), [34, 33, 33]); assert.deepEqual(hundred([50, 50]), [50, 50]); const h = hundred(life.fates.items.map(f => f.n)); assert.equal(h.reduce((a, b) => a + b), 100); assert.deepEqual(h, [40, 32, 18, 6, 4]); });
test('the counts of a study add up to its total', () => { assert.equal(life.fates.items.reduce((s, f) => s + f.n, 0), life.fates.total); assert.equal(life.after.items.reduce((s, [, n]) => s + n, 0), life.after.total); });
test('fewer places are open each year', () => { for (const c of life.open.cohorts) for (const l of [c.open, c.all]) { assert.deepEqual(l[0], [0, 100]); l.forEach(([a, v], i) => i && assert.ok(a > l[i - 1][0] && v < l[i - 1][1], `${c.year} ${a}`)); } });
test('built or bought: the average of a year and the share', () => { const d = { from: 2017, to: 2026, research: 60, bought: 40 }; assert.equal(yearly(d, 'research'), 6); assert.equal(share(d), 40); const ids = read('companies/index').companies.map(c => c.id); for (const b of life.built.items) assert.ok(ids.includes(b.id) && b.to - b.from >= 4 && b.ref < life.refs.length, b.id); });
test('plots stand in rows', () => { assert.deepEqual(plots(3, 2, 1), [[-.5, 0], [.5, 0], [-.5, 1]]); });
test('every acquisition has its two halves, a source, and a kind; every source is used', () => {
  const ids = new Set(), used = new Set(), companies = read('companies/index').companies.map(c => c.id);
  for (const d of deals.items) { assert.match(d.id, /^[a-z]+$/); assert.ok(!ids.has(d.id), d.id); ids.add(d.id); used.add(d.ref); assert.ok(deals.layers.some(l => l.id === d.layer), d.id); assert.ok(d.name.length <= 20 && d.what.length <= 260 && d.after.length <= 330 && d.price && d.buyer, d.id); if (d.company) assert.ok(companies.includes(d.company), d.id); assert.ok(d.since > 1990 && d.since < 2027, d.id); }
  assert.equal(used.size, deals.refs.length); for (const l of deals.layers) assert.ok(deals.items.filter(d => d.layer === l.id).length > 4, l.id);
});
