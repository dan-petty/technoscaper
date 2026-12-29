import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { state, touched, harmed } from './fault.js'; import { pageOf } from './pages.js'; import { model, shape } from '../graph/check.mjs';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), words = s => s.trim().split(/\s+/).length;
const three = [{ on: ['a', 'a>b'] }, { on: ['b>c', 'b'], hit: ['b'], cut: ['b>c'] }, { on: ['c'] }];
test('the fault goes on until a safeguard stops it', () => {
  assert.deepEqual(state(three, -1), { reached: 0, stop: null, bad: [], cut: [] }); assert.deepEqual(state(three, 2), { reached: 3, stop: null, bad: ['a', 'b', 'c'], cut: ['b>c'] });
  assert.deepEqual(state(three, 0, new Set([1])), { reached: 1, stop: null, bad: ['a'], cut: [] }); assert.deepEqual(state(three, 2, new Set([2, 1])), { reached: 1, stop: 1, bad: ['a'], cut: [] }); assert.equal(state(three, 0, new Set([0])).reached, 0);
});
test('a cause touches its boxes and both ends of its arrows', () => { assert.deepEqual(touched(three[1]), ['b', 'c']); assert.deepEqual(harmed(three[0]), ['a']); assert.deepEqual(harmed(three[1]), ['b']); });
for (const id of ['failures', 'security', 'privacy', 'states']) test(`each item of ${id} is complete`, () => {
  const F = read(id); assert.equal(F.id, id);
  assert.equal(new Set(F.items.map(x => x.id)).size, F.items.length); const kinds = new Set(F.kinds.map(k => k.id)), used = new Set(), ref = i => { assert.ok(F.refs[i], `reference ${i}`); used.add(i); };
  const tech = new Set(['basics', 'computing', 'software', 'wired', 'wireless', 'hardware', 'services'].flatMap(f => read(`tech/${f}`).items.map(x => x.id))), diagrams = new Set(read('diagrams/index').diagrams.map(d => d.id)), heads = new Set(read('protocols/headers').items.map(h => h.id)), page = a => { const [f, i] = a.split('-'); return f === 'headers' && i ? heads.has(a.slice(8)) : ['failures', 'security', 'privacy', 'states'].includes(f) && i ? read(f).items.some(x => x.id === i) : pageOf('links', a) != null; }, machine = id => { try { read(`parts/${id}`); return true; } catch { return false; } };
  for (const x of F.items) {
    assert.match(x.id, /^[a-z0-9]+$/); assert.ok(kinds.has(x.kind), x.id); assert.equal(new Date(`${x.date}T00:00Z`).toISOString().slice(0, 10), x.date); assert.equal(x.year, +x.date.slice(0, 4)); assert.ok(x.name.length <= 30, x.name); assert.ok(words(x.what) <= 45, x.id); assert.ok(x.cost); ref(x.ref); assert.ok(words(x.story) >= 50 && words(x.story) <= 95, `${x.id}: a summary of ${words(x.story)} words`); if (x.quote) { assert.ok(words(x.quote.text) <= 40 && x.quote.by, x.id); ref(x.quote.ref); }
    assert.ok(x.chain.length >= 5 && x.chain.length <= 6, `${x.id}: 5 or 6 causes`); for (const c of x.chain) { assert.ok(c.name.length <= 30, c.name); assert.ok(words(c.text) <= 40, c.text); if (c.stop) assert.ok(words(c.stop) <= 26, c.stop); ref(c.ref); } assert.ok(!x.chain.at(-1).stop && x.chain.filter(c => c.stop).length >= 2, `${x.id}: at least two have a safeguard, but not the end`);
    const { boxes, all, lines } = shape(x.text), seen = new Set(x.chain.flatMap(touched)); assert.ok(boxes.size <= 12, `${x.id}: at most 12 boxes`); for (const b of boxes.keys()) { assert.ok(model(x.draw[b]), `${x.id}: ${b}: ${x.draw[b]} is not a model`); assert.ok(seen.has(b), `${x.id}: no cause touches ${b}`); }
    for (const b of [...Object.keys(x.draw), ...(x.planned || [])]) assert.ok(boxes.has(b), `${x.id}: ${b} is not a box`); for (const c of x.chain) { assert.ok(c.on.length); for (const o of c.on) assert.ok(all.has(o) || lines.has(o), `${x.id}: "${o}" is not in the text`); for (const b of c.hit || []) assert.ok(boxes.has(b), `${x.id}: hit ${b}`); for (const l of c.cut || []) assert.ok(lines.has(l), `${x.id}: cut ${l}`); }
    for (const l of lines) assert.ok(x.chain.some(c => c.on.includes(l)), `${x.id}: no cause uses the arrow ${l}`);
    for (const k of ['after', 'quirk']) if (x[k]) ref(x[k].ref); assert.ok(x.doors.length); for (const [to] of x.doors) { const [s, a] = to.split(':'); assert.ok(s === 'tech' ? tech.has(a) : s === 'diagram' ? diagrams.has(a) : s === 'assembly' ? machine(a) : s === 'links' ? page(a) : s === 'stack' && read('companies/index').companies.some(c => c.id === a), `${x.id}: ${to}`); }
  }
  if (F.bid) { ref(F.bid.ref); ref(F.bid.gpc); ref(F.bid.cookie); }
  F.refs.forEach((r, i) => { assert.ok(used.has(i), `reference ${i} is not used`); assert.match(r.url, /^https:/); });
});
