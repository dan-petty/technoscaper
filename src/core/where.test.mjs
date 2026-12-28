import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { SITES, asked, far, hasPlaces, isWhere, middle, placesOf } from './where.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), file = read('hubs'), ways = read('ways'), techs = new Map(['basics', 'computing', 'software', 'wired', 'wireless', 'hardware', 'services'].flatMap(f => read(`tech/${f}`).items).map(t => [t.id, t]));
const all = { techs, ways, hubs: file.hubs, kinds: file.kinds, companies: read('companies/index').companies, slabs: read('places/index') }, parts = fs.readdirSync(new URL('../../data/parts/', import.meta.url)).map(f => f.slice(0, -5));
test('each site kind and its technology exist', () => { for (const [t, k] of Object.entries(SITES)) { assert.ok(techs.has(t), t); assert.ok(file.kinds.some(x => x.id === k), k); } });
test('the button and the globe agree, and each place is complete', () => {
  for (const arg of [...[...techs.keys()].map(t => `tech-${t}`), ...parts.map(p => `part-${p}`)]) {
    assert.ok(isWhere(arg)); const g = placesOf(arg, all); assert.equal(hasPlaces(arg, techs.get(asked(arg).tech), ways), g.length > 0, arg);
    for (const x of g) for (const p of x.list) assert.ok(p.name && p.text && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180, `${arg} ${x.id}`);
    if (g.length) assert.ok(middle(g));
  }
});
test('most technologies have a place', () => assert.ok([...techs.keys()].filter(t => placesOf(`tech-${t}`, all).length).length >= 165));
test('sites stand apart, and the story goes forward in time', () => {
  const g = Object.fromEntries(placesOf('tech-submarine-fiber-cable', all).map(x => [x.id, x])); assert.equal(g.site.list.length, 8); assert.ok(g.site.all.n > 100); g.site.list.forEach((p, i) => g.site.list.slice(i + 1).forEach(q => assert.ok(far(p, q) > 700)));
  for (const t of techs.keys()) { const y = (placesOf(`tech-${t}`, all).find(x => x.id === 'story')?.list || []).map(p => p.year || +(/\b(?:1[89]|20)\d\d\b/.exec(p.text)?.[0] || 9999)); assert.deepEqual(y, [...y].sort((a, b) => a - b), t); }
});
test('other addresses are not places', () => { for (const a of ['', 'all', 'you', 'land', 'net-arpanet-1969', 'site-ix-ams-ix', 'cable-marea', 'years-1969', 'heat-power']) assert.ok(!isWhere(a), a); assert.ok(Math.abs(far({ lat: 0, lon: 0 }, { lat: 0, lon: 90 }) - 10007) < 5); });
