import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { said, top, of, spread, race } from './adopt.js';
const at = p => new URL(`../../data/${p}`, import.meta.url), read = p => JSON.parse(readFileSync(at(p), 'utf8')), file = read('adoption.json'), tech = new Map(readdirSync(at('tech')).flatMap(f => read(`tech/${f}`).items).map(x => [x.id, x])), ids = new Set(file.items.map(i => i.id));
test('each line belongs to technologies, says what it counts and goes forward in time', () => {
  assert.equal(ids.size, file.items.length); for (const i of file.items) {
    assert.ok(i.shows.length && i.shows.every(id => tech.has(id)), `${i.id}: shows`); assert.ok(i.title.length <= 48, `${i.id}: title`); assert.ok(i.counts && i.counts.split(' ').length <= 40 && !/\.$/.test(i.counts), `${i.id}: counts`); assert.ok(file.refs[i.ref], `${i.id}: reference`); for (const n of i.near || []) assert.ok(ids.has(n), `${i.id}: ${n}`);
    assert.ok(i.points.length > 2, i.id); i.points.forEach(([y, v], n) => { assert.ok(Number.isInteger(y) && v >= 0 && (!n || y > i.points[n - 1][0]), `${i.id}: ${y}`); if (i.unit === '%') assert.ok(v <= 100, `${i.id}: ${y}: ${v}%`); }); for (const c of i.cuts || []) assert.ok(i.points.some(p => p[0] === c), `${i.id}: cut ${c}`);
  }
});
test('no page has more than three of these charts', () => { for (const id of tech.keys()) assert.ok(of(file, id).length <= 3, id); });
test('each reference of the lines is used and complete', () => file.refs.forEach((r, n) => { assert.ok(r.title && r.publisher && /^https:\/\//.test(r.url) && /^\d{4}-\d\d-\d\d$/.test(r.read), `reference ${n}`); assert.ok(file.items.some(i => i.ref === n), `reference ${n} is not used`); }));
test('values are short, and a large share stands on a scale to 100%', () => {
  assert.equal(said(41.7, '%'), '41.7%'); assert.equal(said(6050000000, 'people'), '6.05 billion'); assert.equal(said(542000, 'robots'), '542,000'); assert.equal(top([{ unit: '%', points: [[1, 81]] }]), 100); assert.equal(top([{ unit: '%', points: [[1, 20]] }]), 20); assert.equal(top([{ unit: 'per 100 people', points: [[1, 112.6]] }]), 112.6);
});
test('the time from 10% to 50% needs the start of the line', () => {
  assert.deepEqual(spread({ points: [[1950, 2], [1960, 10], [1975, 55]] }), { from: 1960, to: 1975, years: 15 }); assert.equal(spread({ points: [[2011, 35], [2014, 55]] }), null); assert.equal(spread({ points: [[2000, 10], [2009, 33]] }), null); const r = race(file); assert.ok(r.length >= 6); assert.ok(r.every((x, n) => !n || x.years >= r[n - 1].years));
});
