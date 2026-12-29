import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { said, top, of, spread, race, title, homes, tenth, after, half } from './adopt.js';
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
test('the page that compares lines by year or from a tenth has what it needs', () => {
  const list = homes(file); assert.ok(list.length >= 10); assert.ok(list.every((d, n) => !n || d.points[0][0] >= list[n - 1].points[0][0])); for (const d of list) { assert.ok(title(d).length <= 26 && !/United/.test(title(d)), title(d)); assert.ok(d.points[0][0] >= 1900 && d.points.at(-1)[0] <= 2020, `${d.id}: outside of the ruler`); }
  assert.equal(half([[2000, 40], [2010, 60]]), 2005); assert.equal(half([[1992, 74], [1998, 85]]), null); assert.equal(half([[2006, 11], [2015, 33]]), null);
  assert.equal(tenth({ points: [[2011, 35]] }), null); assert.deepEqual(after({ points: [[1990, 4], [1995, 12], [2000, 30]] }), [[1995, 12], [2000, 30]]); assert.equal(after({ points: [[2011, 35]] }), null);
});
