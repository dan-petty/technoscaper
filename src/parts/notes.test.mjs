import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { catalogue } from './index.js'; import { PARTS } from '../core/doors.js';
// Checks data/parts/<machine>.json: why each part of a machine is there, a fact about it, and the sources. ONLY=cable,rack checks just these.
const at = p => new URL(`../../${p}`, import.meta.url), json = p => JSON.parse(readFileSync(at(p), 'utf8')), words = s => s.trim().split(/\s+/).length, only = process.env.ONLY?.split(',');
const tech = new Set(readdirSync(at('data/tech')).flatMap(f => json(`data/tech/${f}`).items.map(x => x.id)));
test('each door of a part has the name of a real part', () => { for (const [id, doors] of Object.entries(PARTS)) { const names = Object.keys(json(`data/parts/${id}.json`).parts); for (const n of Object.keys(doors)) assert.ok(names.includes(n), `${id}: ${n}`); } });
test('no notes for a machine that does not exist', () => { for (const f of readdirSync(at('data/parts'))) assert.ok(catalogue.some(c => `${c.id}.json` === f), f); });
for (const { id } of catalogue.filter(c => !only || only.includes(c.id))) test(`the parts of ${id}`, () => {
  assert.ok(existsSync(at(`data/parts/${id}.json`)), 'no file'); const d = json(`data/parts/${id}.json`), code = readFileSync(at(`src/parts/${id}.js`), 'utf8'), used = new Set(), ref = (i, what) => { assert.ok(Number.isInteger(i) && d.refs[i], `${what}: reference ${i} does not exist`); used.add(i); };
  assert.equal(d.id, id); assert.match(d.asOf, /^\d{4}-\d\d-\d\d$/); const seen = new Set();
  for (const [name, p] of Object.entries(d.parts)) {
    assert.ok(code.includes(`'${name}'`), `${name}: the model has no such part`); assert.ok(words(p.why) >= 8 && words(p.why) <= 36, `${name}: why has ${words(p.why)} words, use 8 to 36`); ref(p.ref, name); assert.ok(p.fact || p.tech || PARTS[id]?.[name], `${name}: needs a fact or a technology`);
    if (p.fact) { assert.ok(words(p.fact.text) >= 5 && words(p.fact.text) <= 36, `${name}: the fact has ${words(p.fact.text)} words, use 5 to 36`); ref(p.fact.ref, `${name}: fact`); } if (p.tech) assert.ok(tech.has(p.tech), `${name}: no technology ${p.tech}`);
    for (const t of [p.why, p.fact?.text].filter(Boolean)) { assert.match(t, /^[A-Z0-9"'].*[.?!)]$/, `${name}: whole sentences`); assert.ok(!seen.has(t), `${name}: the same text stands at two parts`); seen.add(t); }
  }
  d.refs.forEach((r, i) => { assert.ok(r.title && r.publisher, `reference ${i}`); assert.match(r.url, /^https:\/\//); assert.match(r.read, /^\d{4}-\d\d-\d\d$/); assert.ok(used.has(i), `reference ${i} is not used`); });
});
