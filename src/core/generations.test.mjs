import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
const at = p => new URL(`../../data/${p}`, import.meta.url), read = p => JSON.parse(readFileSync(at(p), 'utf8')), { families, refs } = read('generations.json'), tech = new Map(readdirSync(at('tech')).flatMap(f => read(`tech/${f}`).items).map(x => [x.id, x]));
test('each family of generations belongs to technologies and goes forward in time', () => {
  assert.equal(new Set(families.map(f => f.id)).size, families.length); for (const f of families) {
    assert.ok(f.shows.length && f.shows.every(id => tech.has(id)), `${f.id}: shows`); assert.ok(f.what.split(' ').length <= 40, `${f.id}: what`); assert.ok(f.items.length >= 4, f.id); assert.equal(new Set(f.items.map(i => i.name)).size, f.items.length, `${f.id}: a name twice`);
    f.items.forEach((i, n) => { assert.ok(!n || i.year >= f.items[n - 1].year, `${f.id}: ${i.name}: the order of the years`); assert.ok(i.new && i.new.split(' ').length <= 18 && !/\.$/.test(i.new), `${f.id}: ${i.name}: "new" is short and has no full stop`); assert.ok(refs[i.ref], `${f.id}: ${i.name}: reference`); if (i.tech) assert.ok(f.shows.includes(i.tech), `${f.id}: ${i.name}: ${i.tech}`); });
  }
});
test('a family has values for all versions or for none, and says what they count', () => { for (const f of families) { assert.equal(!!f.unit, !!f.counts, f.id); if (f.unit) assert.match(f.unit, /^(bit\/s|B\/s|B)$/); for (const i of f.items) assert.equal(i.value > 0, !!f.unit, `${f.id}: ${i.name}`); } });
test('each reference of the generations is used and complete', () => refs.forEach((r, i) => { assert.ok(r.title && r.publisher && /^https:\/\//.test(r.url) && /^\d{4}-\d\d-\d\d$/.test(r.read), `reference ${i}`); assert.ok(families.some(f => f.items.some(x => x.ref === i)), `reference ${i} is not used`); }));
