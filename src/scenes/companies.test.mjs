import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
// Checks the data of the Company scene. ONLY=broadcom,amd checks just these companies: ONLY=broadcom node --test src/scenes/companies.test.mjs
const read = f => JSON.parse(readFileSync(new URL(`../../data/companies/${f}.json`, import.meta.url), 'utf8')), index = read('index'), ids = index.companies.map(c => c.id), only = process.env.ONLY?.split(',');
const LAYERS = ['product', 'data', 'platform', 'hardware', 'sites', 'network', 'energy'], ICONS = new Set('cable repeater datahall rack server router transformer generator phone laptop satellite cloud database queue function container model chip browser store car robot factory solar building globe lock code chart video chat search mail map cart game headset watch speaker mast dish rocket wafer shield tank truck drive plug laser flask pallet camera gear'.split(' '));
const num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** Our own estimate says how we got it, and the calculation in the file gives its numbers. */
const estimate = (m, what) => {
  assert.ok(m.how?.length > 60 && m.covers, `${what}: how`); assert.ok(m.refs?.length && m.refs.includes(m.ref), `${what}: refs`); assert.equal(m.sum?.length, 3, `${what}: sum`);
  [m.low, m.value, m.high].forEach((v, i) => { assert.match(m.sum[i], /^[\d.e+*/() -]+$/, what); const is = Number(new Function(`return ${m.sum[i]}`)().toPrecision(3)); assert.ok(Math.abs(is - v) <= is * .002, `${what}: ${m.sum[i]} is ${is}, not ${v}`); }); assert.ok(m.low <= m.value && m.value <= m.high, `${what}: range`);
};

test('the index names each company once, with a group and a weight', () => {
  assert.equal(new Set(ids).size, ids.length); const groups = new Set(index.groups.map(g => g.id));
  for (const c of index.companies) { assert.match(c.id, /^[a-z]+$/); assert.ok(groups.has(c.group), c.id); assert.ok(c.nasdaq > 0 || c.tech > 0 || c.named > 4, c.id); }
  const ranked = index.companies.filter(c => c.place), of = ranked.map(c => read(c.id).partners.map(p => p.to)); assert.deepEqual(ranked.map(c => c.place), ranked.map((_, i) => i + 1)); // in the order of their market value
  for (const c of index.companies.filter(c => !c.place)) assert.equal(of.filter(l => l.includes(c.id)).length, c.named, `${c.id}: so many of the ranked companies name it`);
});

for (const id of only || ids) test(`company ${id}`, { skip: !existsSync(new URL(`../../data/companies/${id}.json`, import.meta.url)) && 'no file yet' }, () => {
  const d = read(id), parts = new Set(d.components.map(c => c.id)), ref = (i, what) => assert.ok(Number.isInteger(i) && d.refs[i], `${what}: reference ${i} does not exist`), size = (s, what) => { assert.ok(num(s.value), `${what}: value`); for (const k of ['unit', 'measure', 'asOf']) assert.ok(s[k], `${what}: ${k}`); assert.match(s.basis, /^(reported|estimate)$/, what); ref(s.ref, what); };
  assert.equal(d.id, id); assert.equal(parts.size, d.components.length, 'an id is there twice'); for (const k of ['name', 'ticker', 'asOf', 'summary']) assert.ok(d[k], k); assert.ok(Math.abs(d.hq.lat) <= 90 && Math.abs(d.hq.lon) <= 180 && d.hq.name && d.hq.city); ref(d.hq.ref, 'hq');
  for (const n of d.self || []) assert.ok(d.refs.some(r => r.publisher === n), `self: no publisher ${n}`); if (d.wiki) assert.match(d.wiki, /^https:\/\/en\.wikipedia\.org\/wiki\//); for (const l of LAYERS) assert.ok(d.components.some(c => c.layer === l), `no part in the layer ${l}`);
  for (const c of d.components) {
    assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(LAYERS.includes(c.layer), `${c.id}: layer ${c.layer}`); assert.ok(!LAYERS.includes(c.id), `${c.id}: this is the name of a layer`); assert.ok(ICONS.has(c.icon), `${c.id}: icon ${c.icon}`); assert.ok(c.name && c.name.length <= 34, `${c.id}: name`); assert.ok(c.what, `${c.id}: what`);
    if (c.size) size(c.size, c.id); for (const s of c.more || []) size(s, `${c.id} more`); if (c.check) { assert.match(c.check.kind, /^(confirmed|differs|claim)$/, c.id); assert.ok(c.check.text && c.check.text.length <= 220 && /[.?!)]$/.test(c.check.text), `${c.id}: check`); if (c.check.kind !== 'claim') { ref(c.check.ref, `${c.id}: check`); assert.ok(!d.self?.includes(d.refs[c.check.ref].publisher), `${c.id}: the company cannot confirm itself`); } } for (const i of c.refs) ref(i, c.id); assert.ok(c.refs.length, `${c.id}: no reference`);
    for (const l of c.links || []) assert.ok(parts.has(l.to) && l.to !== c.id, `${c.id}: link to ${l.to}`); if (c.status) assert.match(c.status.url, /^https:\/\//, c.id);
  }
  for (const r of d.refs) { assert.match(r.url, /^https:\/\//, r.title); assert.ok(r.title && r.publisher && r.kind, r.url); }
  for (const p of d.partners || []) { assert.ok(ids.includes(p.to) ? p.to !== id : /^[A-Z0-9]/.test(p.to), `partner ${p.to}`); assert.match(p.kind, /^(buys|supplies|runs-on|builds-with)$/); assert.ok(p.what, `partner ${p.to}: what`); ref(p.ref, `partner ${p.to}`); }
  for (const [k, m] of Object.entries(d.figures || {})) { assert.match(k, /^(revenue|capex|property-net|research-development|employees|electricity-total|electricity-datacentres|floor-area-total)$/); if (m) { assert.ok(num(m.value), k); assert.ok(m.unit && m.period, k); ref(m.ref, k); if (m.basis === 'ours') estimate(m, `${d.id} ${k}`); } }
});

test('the joined tables are up to date: run node tools/companies.mjs', async () => {
  const { tables } = await import('../../tools/companies.mjs'), t = tables(index, read('measures'), read); assert.deepEqual(read('partners'), t.partners); assert.deepEqual(read('measures'), t.measures);
  for (const m of read('measures').measures) for (const id of Object.keys(m.values)) assert.ok(ids.includes(id), `${m.id}: ${id}`);
  const revenue = read('measures').measures.find(m => m.id === 'revenue'); for (const id of ids) assert.ok(revenue.values[id]?.value > 0, `${id}: no revenue`);
});

test('each region has a name and more than one head office, and a map of each office is there', () => {
  for (const c of index.companies) { assert.ok(!c.home || index.homes.some(h => h.id === c.home), c.id); assert.ok(Number.isFinite(c.lat) && Number.isFinite(c.lon) && c.city, c.id); const hq = read(c.id).hq; assert.deepEqual([c.lat, c.lon], [hq.lat, hq.lon], c.id); }
  for (const h of index.homes) assert.ok(index.companies.filter(c => c.home === h.id).length > 1, h.id);
  const missing = ids.filter(id => !existsSync(new URL(`../../data/places/hq-${id}.json`, import.meta.url))); assert.deepEqual(missing, [], 'no map');
});

test('a part says how far its text is checked', async () => {
  const { proved } = await import('./stack.js'), d = { name: 'Acme', self: ['Acme', 'Acme Blog'], refs: [{ publisher: 'Acme' }, { publisher: 'Acme Blog' }, { publisher: 'Reuters' }] };
  assert.deepEqual(proved(d, { refs: [0, 1] }), { title: 'Source:', text: 'only Acme itself.' }); assert.equal(proved(d, { refs: [0, 2] }), null); assert.equal(proved({ ...d, self: undefined }, { refs: [0] }), null);
  assert.deepEqual(proved(d, { refs: [0], check: { kind: 'confirmed', text: 'Reuters counted the same.', ref: 2 } }), { title: 'Checked by others.', text: 'Reuters counted the same.', ref: 2 }); assert.match(proved(d, { refs: [0], check: { kind: 'claim', text: 'No test.' } }).title, /claim/);
});
