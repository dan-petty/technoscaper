import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { machineOf } from '../parts/index.js';
import { SPOTS } from '../scenes/fiber.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/fiber');
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('fiber: each step has its text, its sources and working doors', () => {
  const used = new Set(F.notes.map(n => n.ref)), ids = F.items.map(x => x.id); assert.equal(new Set(ids).size, ids.length);
  for (const n of F.notes) assert.ok(n.text.length <= 260, n.name);
  F.items.forEach((x, i) => {
    assert.match(x.id, /^[a-z]+$/); assert.ok(x.name.length <= 22, x.name); for (const [text, ref] of [[x.what, x.ref], [x.more.text, x.more.ref], ...x.facts.map(f => [`${f.name}: ${f.text}`, f.ref])]) { assert.ok(text.length >= 12 && text.length <= 210, `${x.id}: ${text}`); assert.ok(F.refs[ref], x.id); used.add(ref); }
    if (x.tech) assert.ok(techs.has(x.tech), x.tech); if (x.part) assert.ok(machineOf(x.part[0].replace('assembly:', '')), x.id); if (x.after) assert.ok(ids.indexOf(x.after) >= 0 && ids.indexOf(x.after) < i, x.id);
  });
  assert.equal(used.size, F.refs.length, 'each source is used'); assert.deepEqual([...new Set(F.items.map(x => x.kind))], F.kinds.map(k => k.id), 'the steps of one ground follow each other');
});
test('fiber: the way parts at the finished cable, and each arrow runs along a side of the ground', () => {
  assert.deepEqual(Object.keys(SPOTS), F.items.map(x => x.id)); assert.deepEqual(F.items.filter(x => x.after).map(x => [x.id, x.after]), [['trench', 'cable'], ['survey', 'cable']]);
  F.items.forEach((x, i) => { const from = x.after || F.items[i - 1]?.id; if (from) assert.ok(SPOTS[from][0] === SPOTS[x.id][0] || SPOTS[from][1] === SPOTS[x.id][1], x.id); });
});
