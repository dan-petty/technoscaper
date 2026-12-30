import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { machineOf } from '../parts/index.js';
import { SPOTS } from '../scenes/power.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/power');
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('power: each step has its text, its sources and working doors', () => {
  const used = new Set(F.notes.map(n => n.ref)), ids = F.items.map(x => x.id); assert.equal(new Set(ids).size, ids.length);
  for (const n of F.notes) assert.ok(n.text.length <= 260, n.name);
  F.items.forEach((x, i) => {
    assert.match(x.id, /^[a-z]+$/); assert.ok(x.name.length <= 22, x.name); for (const [text, ref] of [[x.what, x.ref], [x.more.text, x.more.ref], ...x.facts.map(f => [`${f.name}: ${f.text}`, f.ref])]) { assert.ok(text.length >= 12 && text.length <= 210, `${x.id}: ${text}`); assert.ok(F.refs[ref], x.id); used.add(ref); }
    if (x.tech) assert.ok(techs.has(x.tech), x.tech); if (x.part) assert.ok(machineOf(x.part[0].replace('assembly:', '')), x.id); if (x.after) assert.ok(ids.indexOf(x.after) >= 0 && ids.indexOf(x.after) < i, x.id);
  });
  assert.equal(used.size, F.refs.length, 'each source is used'); assert.deepEqual([...new Set(F.items.map(x => x.kind))], F.kinds.map(k => k.id), 'the steps of one ground follow each other');
});
test('power: the ways to make it have no order, and from there each arrow runs along a side of the ground', () => {
  assert.deepEqual(Object.keys(SPOTS), F.items.map(x => x.id)); assert.deepEqual(F.kinds.filter(k => k.free).map(k => k.id), ['make']);
  F.items.forEach((x, i) => { if (x.kind === 'make') return; const from = F.items[i - 1].id; assert.ok(SPOTS[from][0] === SPOTS[x.id][0] || SPOTS[from][1] === SPOTS[x.id][1], x.id); });
});
test('power: each step takes the voltage that the one before it gives', () => {
  const steps = F.items.filter(x => x.volt).map(x => x.volt.split(' to ')); assert.equal(steps.length, F.items.length - 4); steps.slice(1).forEach((v, i) => assert.equal(v[0], steps[i].at(-1)));
});
