import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { machineOf } from '../parts/index.js';
import { SPOTS } from '../scenes/chip.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/chip');
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('each step has its text, its sources and working doors', () => {
  const used = new Set([F.air.ref]), kinds = F.kinds.map(k => k.id); assert.equal(new Set(F.items.map(x => x.id)).size, F.items.length);
  for (const x of F.items) {
    assert.match(x.id, /^[a-z]+$/); assert.ok(x.name.length <= 22, x.name); for (const [text, ref] of [[x.what, x.ref], [x.more.text, x.more.ref], ...x.facts.map(f => [`${f.name}: ${f.text}`, f.ref])]) { assert.ok(text.length >= 12 && text.length <= 210, `${x.id}: ${text}`); assert.ok(F.refs[ref], x.id); used.add(ref); }
    if (x.tech) assert.ok(techs.has(x.tech), x.tech); if (x.part) assert.ok(machineOf(x.part[0].replace('assembly:', '')), x.id);
  }
  assert.equal(used.size, F.refs.length, 'each source is used'); assert.deepEqual([...new Set(F.items.map(x => x.kind))], kinds, 'the steps of one ground follow each other');
});
test('each step has its own place, and an arrow to the next one runs along a side of the ground', () => {
  assert.deepEqual(Object.keys(SPOTS), F.items.map(x => x.id)); const at = Object.values(SPOTS);
  at.forEach(([x, z], i) => { at.slice(i + 1).forEach(([u, w]) => assert.ok(Math.abs(x - u) >= 2.5 || Math.abs(z - w) >= 4)); if (i) assert.ok(x === at[i - 1][0] || z === at[i - 1][1], `step ${i + 1}`); });
  const loop = F.items.filter(x => x.kind === 'layers').map(x => SPOTS[x.id]); assert.equal(loop[0][0], loop.at(-1)[0], 'the loop closes');
});
