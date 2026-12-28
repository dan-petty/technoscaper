import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { CLASSES, MAPS, classOf, heatArg, light, likened, nearest, isMine, nth, ramp, runs, yearOf } from './heat.js';
import { styles } from '../styles/index.js';
const at = p => new URL(`../../data/${p}`, import.meta.url), read = p => JSON.parse(readFileSync(at(p))), index = read('heat/index.json').maps, maps = index.map(m => ({ ...m, file: read(`heat/${m.id}.json`) })), { countries } = read('earth/countries.json');
const inside = (rings, [x, y]) => rings.reduce((n, r) => { for (let i = 0; i + 3 < r.length; i += 2) if (r[i + 1] > y !== r[i + 3] > y && x < (r[i + 2] - r[i]) * (y - r[i + 1]) / (r[i + 3] - r[i + 1]) + r[i]) n++; return n; }, 0) % 2 === 1;
const area = r => { let s = 0; for (let i = 0; i + 3 < r.length; i += 2) s += r[i] * r[i + 3] - r[i + 2] * r[i + 1]; return s / 2; }, edges = new Map();
for (const [code, c] of Object.entries(countries)) for (const r of c.rings || []) for (let i = 0; i + 3 < r.length; i += 2) { const e = [[r[i], r[i + 1]], [r[i + 2], r[i + 3]]].map(String).sort().join(' '); edges.set(e, [...(edges.get(e) || []), code]); }

test('a value on a limit belongs to the class above it', () => { const l = [10, 30, 100, 250, 500, 1000]; assert.deepEqual([null, undefined, 0, 9.99, 10, 29, 30, 999, 1000, 6000].map(v => classOf(v, l)), [0, 0, 1, 1, 2, 2, 3, 6, 7, 7]); });
test('equal values share a rank, and a place without a value has none', () => {
  const y = yearOf({ years: [2020, 2021], values: { AAA: [1, 5], BBB: [2, 9], CCC: [3, 5], DDD: [4, null], EEE: [5, 1], FFF: [6, 0] } }, [1, 2, 3, 4, 5, 6], 2021);
  assert.deepEqual(y.order, ['BBB', 'AAA', 'CCC', 'EEE', 'FFF']); assert.deepEqual(y.order.map(c => y.of[c].rank), [1, 2, 2, 4, 5]); assert.equal(y.of.DDD, undefined); assert.deepEqual(y.counts, [0, 1, 1, 0, 0, 0, 2, 1]);
});
test('a rank has the right ending', () => assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111, 112, 123].map(nth), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th', '112th', '123rd']));
test('a line stops at a year without a value', () => assert.deepEqual(runs({ years: [1, 2, 3, 4], values: { A: [5, 6, null, 7] } }, 'A'), [[[1, 5], [2, 6]], [[4, 7]]]));
test('a value is compared with the nearest amount', () => {
  const pick = (id, v) => { const { file } = maps.find(m => m.id === id); return nearest(file.compare, file.unit, v).ref; }; assert.deepEqual([5, 20, 95, 1000, 5500].map(v => pick('power', v)), ['led', 'led', 'food', 'kettle', 'kettle']); assert.equal(pick('mobile-data', 64), 'wsize'); assert.equal(pick('mobile-data', .3), 'dvd'); assert.equal(pick('spending', 800), 'apple'); assert.equal(pick('internet-speed', 50), 'dvd'); assert.equal(nearest([], 'W', 1), null); assert.equal(nearest([{ text: 'The budget was US$25.4 billion.' }, { text: 'About US$75.' }], 'US$ a year', 25.4).text, 'About US$75.'); assert.equal(nearest([{ text: 'About US$75.' }], 'US$ a year', 151, 2), null);
});
test('the comparison speaks about the chosen country', () => {
  const say = (id, code, year) => { const { file } = maps.find(m => m.id === id), v = file.values[code][file.years.indexOf(year)]; return likened(file, countries[code].name, v)?.text; };
  assert.equal(say('research', 'NZL', 2021), 'US$742 a year is about US$62 a month.'); assert.equal(say('research', 'DEU', 2021), 'US$1,620 a year is about US$135 a month.'); assert.match(say('research', 'USA', 2023), /^US\$2,830, the value of the United States for 2023/); assert.match(say('spending', 'USA', 2021), /^US\$952, the value of the United States for 2021/); assert.match(say('spending', 'TZA', 2021), /Tanzania/); assert.equal(say('spending', 'KEN', 2021), 'US$21.4 a year is about US$1.78 a month.'); assert.match(say('power', 'TCD', 2024), /LED/);
  for (const { id, file } of maps) for (const [c, v] of Object.entries(file.values)) for (const x of v) if (x != null) { const t = likened(file, countries[c].name, x)?.text; if (id !== 'internet-speed' && !isMine(id)) assert.ok(t, `${id} ${c}`); if (c !== 'USA') assert.doesNotMatch(t || '', /, the value of the United States/, `${id} ${c}`); }
});
test('an address names a map and maybe a year', () => {
  assert.deepEqual(heatArg('heat-power'), { id: 'power', year: null }); assert.deepEqual(heatArg('heat-power-2010'), { id: 'power', year: 2010 }); assert.deepEqual(heatArg('heat-mobile-data-2022'), { id: 'mobile-data', year: 2022 }); assert.deepEqual(heatArg('heat-internet-speed'), { id: 'internet-speed', year: null });
  for (const a of [null, '', 'heat', 'heat-', 'heat-nothing', 'heat-power-201', 'heat-power-2010-1', 'land-1977', 'power']) assert.equal(heatArg(a), null, String(a));
});
test('the menu, the index and the files name the same maps', () => { assert.deepEqual(MAPS, index.map(m => [m.id, m.name])); assert.deepEqual(readdirSync(at('heat')).filter(f => f !== 'index.json').sort(), MAPS.map(([id]) => `${id}.json`).sort()); });
for (const { id, name, limits, year, file } of maps) test(`map ${id}: ${name}`, () => {
  assert.equal(limits.length, CLASSES - 1); assert.ok(limits.every((l, i) => l > (limits[i - 1] ?? 0)), 'the limits rise'); assert.ok(file.years.includes(year), 'the first year has values'); assert.ok(file.years.every((y, i) => !i || y > file.years[i - 1]), 'the years rise'); if (file.world) assert.equal(file.world.length, file.years.length);
  for (const [c, v] of Object.entries(file.values)) { assert.equal(v.length, file.years.length, c); assert.ok(v.every(x => x === null || (Number.isFinite(x) && x >= 0)), c); assert.ok(countries[c]?.rings?.length || countries[c]?.small, `${c} has a shape or a round plate`); }
  const { counts, order } = yearOf(file, limits, year); if (!isMine(id)) assert.ok(counts.slice(1).every(n => n > 0), `each class has a country in ${year}: ${counts}`); assert.equal(counts.reduce((a, b) => a + b), order.length);
  for (const q of [...file.quirks, ...file.compare]) assert.ok(file.refs[q.ref], `a source for: ${q.text}`); for (const q of file.quirks) for (const c of q.iso || []) assert.ok(countries[c], `${c}: ${q.text}`);
  for (const r of Object.values(file.refs)) { assert.match(r.url, /^https:/); assert.ok(r.name && r.license, r.url); assert.match(r.use, /^(data|fact)$/); if (r.use === 'data') assert.match(r.licenseUrl || '', /^https:/, `a link to the license of ${r.name}`); }
});
test('the shares of a raw material fit into the world, and into their amounts', () => {
  const mines = maps.filter(m => isMine(m.id)); assert.ok(mines.length > 15); assert.equal(new Set(mines.map(m => String(m.limits))).size, 1, 'one scale for all, so that two materials compare');
  for (const { id, name, file: { years, values, amounts, name: own } } of mines) { assert.equal(own, name); assert.deepEqual(Object.keys(values), Object.keys(amounts.values), id); years.forEach((y, k) => { let sum = 0; for (const c in values) { const v = values[c][k], n = amounts.values[c][k]; assert.equal(v == null, n == null, `${id} ${c} ${y}`); if (v == null) continue; sum += v; assert.ok(Math.abs(n / amounts.world[k] * 100 - v) <= v * .01, `${id} ${c} ${y}`); } assert.ok(sum > 60 && sum < 101.6, `${id} ${y}: the named countries have ${sum}%`); }); }
});
test('the borders are closed, and the file is small', () => {
  assert.ok(statSync(at('earth/countries.json')).size < 250e3); let small = 0;
  for (const [code, c] of Object.entries(countries)) {
    assert.match(code, /^[A-Z]{3}$/); assert.ok(c.name || (code === 'KAS' && c.empty), `${code} has a name, or is an area that no map names`); assert.equal(!!c.empty, !maps.some(m => m.file.values[code]?.some(v => v != null)), `${code} is empty when no map has a value for it: run tools/data/countries.mjs again`); if (c.rings) assert.ok(inside(c.rings, c.at), `the middle point of ${code} lies on its land`); assert.ok(Math.abs(c.at[0]) <= 180 && Math.abs(c.at[1]) <= 90, code); assert.ok(c.rings?.length || c.small, `${code} has a shape or a round plate`); if (c.small) small++;
    (c.rings || []).forEach((r, i) => { assert.ok(r.length >= 8 && r.length % 2 === 0, `${code} ring ${i}`); assert.deepEqual(r.slice(0, 2), r.slice(-2), `${code} ring ${i} is closed`); if (!i) assert.ok(area(r) > 0, `${code} starts with land, not with a hole`); for (let k = 0; k < r.length; k++) assert.ok(Math.abs(r[k]) <= (k % 2 ? 90 : 180), `${code} ring ${i}`); });
  } assert.ok(small > 40);
});
test('two neighbors have the same border', () => {
  for (const [e, own] of edges) assert.ok(own.length <= 2, `${e}: ${own}`); const both = (a, b) => [...edges.values()].filter(o => o.includes(a) && o.includes(b)).length;
  for (const [a, b] of [['FRA', 'DEU'], ['USA', 'CAN'], ['IND', 'NPL'], ['BRA', 'BOL'], ['ZAF', 'LSO'], ['TCD', 'NER']]) assert.ok(both(a, b) > 1, `${a} and ${b}`);
});
for (const s of styles) test(`the colors of the heat maps in "${s.name}"`, () => {
  const l = s.heat.ramp.map(light), own = s.ages ? Object.values(s.ages).at(-1) : s, up = ['manual', 'phosphor'].includes(own.id) ? 1 : -1; /* these two have one color of light on black, so more light is more */ assert.equal(l.length, CLASSES); assert.ok(l.every((v, i) => !i || (v - l[i - 1]) * up >= 7), `each step is lighter or darker than the last one: ${l.map(v => v.toFixed(1))}`); assert.equal(s.heat.blank.length, 2); assert.match(s.heat.quiet, /^#[0-9a-f]{6}$/);
});
test('16-bit uses only its 32 colors', () => { const pal = readFileSync(new URL('../styles/sixteen.js', import.meta.url), 'utf8').match(/const PAL = \[([^\]]+)\]/)[1].match(/[0-9a-f]{6}/g), s = styles.find(s => s.id === 'sixteen'); assert.equal(pal.length, 32); for (const c of [...s.heat.ramp, ...s.heat.blank, s.heat.quiet]) assert.ok(pal.includes(c.slice(1)), c); assert.notEqual(s.heat.quiet, s.css.paper, 'a country that is not lit does not vanish'); });
test('a style without own colors gets seven from its paper to its ink', () => { const l = ramp({ paper: '#ffffff', signal: '#0066cc', ink: '#111111' }).map(light); assert.ok(l.every((v, i) => !i || v < l[i - 1] - 7), String(l)); });

test('the globe finds all that it asks of its layers: the heat maps stand between the globe and the backbones over land', () => {
  const read = f => readFileSync(new URL(`../scenes/${f}`, import.meta.url), 'utf8'), asked = new Set([...read('world.js').matchAll(/(?<!\/)\bnets\.(\w+)/g)].map(m => m[1])), me = read('heat.js').split('const me = {')[1];
  for (const n of asked) assert.match(me, new RegExp(`(^|[\\s,])${n}(:|\\(|,)`, 'm'), `heat.js passes on "${n}"`);
});

test('Crimea is part of Ukraine, and the border between the two countries has no gap there', () => {
  for (const p of [[34.1, 45], [33.6, 45.6], [36.3, 45.2]]) assert.deepEqual(['UKR', 'RUS'].map(c => inside(countries[c].rings, p)), [true, false], String(p));
});

test('low values are cool and quiet, high values are deep red', () => { const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); for (const s of styles.filter(s => !['manual', 'phosphor'].includes(s.id))) { const r = s.heat.ramp.map(rgb); assert.ok(r.slice(1, 3).every(([a, , c]) => c > a), `${s.id}: cool`); assert.ok(r.slice(-3).every(([a, b, c]) => a > b * 1.5 && a > c), `${s.id}: red`); } });
