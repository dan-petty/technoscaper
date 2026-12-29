import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { FIRST, START, decades, happenings, isNew, near, standing, stops, yearsArg, turns, stage } from './years.js';
const json = f => JSON.parse(readFileSync(new URL(`../../data/${f}`, import.meta.url))), techs = readdirSync(new URL('../../data/tech/', import.meta.url)).filter(f => f.endsWith('.json')).flatMap(f => json(`tech/${f}`).items), hubs = json('hubs.json').hubs, cables = json('world.json').cables, networks = json('backbones.json').networks, all = happenings({ techs, hubs, cables, networks });

test('the address names a year, or the start', () => {
  assert.deepEqual(yearsArg('years'), { year: START }); assert.deepEqual(yearsArg('years-1866'), { year: 1866 }); for (const a of ['years-18', 'yearsx', 'land-1977', '', undefined]) assert.equal(yearsArg(a), null);
});
test('the slider stops only at years with something new, and an address goes to the last stop before its year', () => {
  const s = stops(all); assert.deepEqual(s, [...new Set(s)].sort((a, b) => a - b)); assert.equal(s[0], FIRST); assert.ok(s.includes(START)); for (const y of s) assert.ok(all.some(e => e.year === y || y === FIRST)); assert.equal(near(s, 1), FIRST); assert.equal(near(s, 9999), s.at(-1)); assert.equal(near([1794, 1839, 1844], 1843), 1839);
});
test('every technology begins once, and a dated place is on the globe', () => {
  for (const t of techs) { const own = all.filter(e => e.kind === 'tech' && e.id === t.id); assert.ok(own.length, t.id); assert.ok(own[0].year <= t.from, t.id); assert.equal(own.filter(e => e.lat != null).length, (t.places || []).filter(p => p.year).length); assert.equal(own.filter(e => e.begins).length, 1, t.id); }
});
test('the year of a place is a real year, and not before the technology without a word about it', () => {
  for (const t of techs) for (const p of t.places || []) if ('year' in p) { assert.ok(Number.isInteger(p.year) && p.year >= FIRST && p.year <= 2026, t.id); if (p.year !== t.from && !p.why.includes(String(p.year))) assert.ok(cables.some(c => c.year === p.year && p.why.includes(c.name)), `${t.id}: ${p.why}`); }
});
test('a later event of a technology is not new', () => {
  const own = all.filter(e => e.id === 'step-by-step-exchange'); assert.deepEqual(own.map(e => [e.year, isNew(e)]), [[1892, true], [1995, false], [2002, false]]); assert.equal(all.filter(e => e.kind === 'tech' && isNew(e)).length, techs.length);
});
test('a site or a cable is new in its first year, and a cable can leave', () => {
  assert.equal(all.filter(e => e.kind === 'site').length, hubs.filter(h => h.since).length); assert.deepEqual(all.filter(e => e.id === 'TAT-8').map(e => [e.year, !!e.ends]), [[1988, false], [2002, true]]);
});
test('the map of one year of a network stays until the next map of it, or until the network ends', () => {
  const ids = y => standing(networks, y, { arpanet: 1990 }).map(n => n.id); assert.ok(ids(1972).includes('arpanet-1969')); assert.ok(!ids(1977).includes('arpanet-1969')); assert.ok(ids(1985).includes('arpanet-1977')); assert.ok(!ids(1991).includes('arpanet-1977')); assert.ok(ids(1855).includes('chappe-1840')); assert.ok(!ids(1856).includes('chappe-1840')); assert.deepEqual(ids(2020), []);
});
test('the bars count each new thing in its decade', () => {
  const d = decades(all); assert.equal(d.reduce((s, x) => s + x.n, 0), all.filter(e => e.year >= FIRST && isNew(e)).length); assert.equal(d[0].from, 1790); assert.equal(d.at(-1).from, 2020); assert.ok(d.every((x, i) => x.from === 1790 + 10 * i));
});
test('a technology comes, is in use up to its last year, and is gone after it', () => {
  const t = { from: 1969, to: 1990 }; assert.deepEqual([1968, 1969, 1990, 1991].map(y => stage(t, y)), ['later', 'use', 'use', 'gone']); assert.equal(stage({ from: 1969, to: null }, 2026), 'use');
  const s = turns(techs); assert.deepEqual(s, [...new Set(s)].sort((a, b) => a - b)); assert.ok(s.includes(1969) && s.every(Number.isInteger)); assert.ok(techs.some(t => stage(t, s[0]) === 'use'));
});
