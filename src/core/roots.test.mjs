import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { layout, shared } from './roots.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/roots');
const techs = new Map(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => [t.id, t])));
const madeOf = (a, b) => techs.get(a).links.madeOf.includes(b) || techs.get(b).links.usedBy.includes(a), earlier = (a, b) => techs.get(a).links.earlier.includes(b) || techs.get(b).links.later.includes(a);
test('roots: each text has a source, and each source is used', () => {
  const used = new Set(), ids = F.items.map(d => `${d.view}-${d.id}`); assert.equal(new Set(ids).size, ids.length);
  for (const d of F.devices) { assert.ok(techs.has(d.tech), d.tech); assert.ok(d.what.length <= 170, d.name); used.add(d.ref); const n = F.items.filter(i => i.view === d.id).length; assert.ok(n >= 4 && n <= 6, d.name); }
  for (const d of F.items) {
    assert.match(d.id, /^[a-z0-9]+$/); assert.ok(d.name.length <= 11, d.name); assert.ok(d.what.length <= 90, d.id); assert.ok(!F.devices.some(v => v.id === d.id), d.id);
    for (const s of d.steps) { assert.ok(s.name.length <= 22, s.name); assert.ok(s.why.length >= 40 && s.why.length <= 170, `${d.id}: ${s.why.length}`); assert.ok(F.refs[s.ref], d.id); used.add(s.ref); }
  }
  assert.equal(used.size, F.refs.length);
});
test('roots: a lane goes back in time, and the technology library knows each step', () => {
  for (const d of F.items) {
    const all = [F.devices.find(v => v.id === d.view).tech, ...d.steps.map(s => s.tech)];
    all.slice(1).forEach((b, i) => { const a = all[i]; assert.ok(techs.has(b), b); assert.ok(techs.get(b).from < techs.get(a).from, `${d.id}: ${a} is younger than ${b}`); assert.ok(madeOf(a, b) || earlier(a, b), `${d.id}: ${a} is made with ${b}`); });
  }
});
test('roots: older stands further left, each age has its own field, and no two parts share a place', () => {
  const p = layout([[5, 3], [4, 4, 1], [1]], 2, 1); assert.deepEqual(p.ages.map(a => a.age), [1, 3, 4, 5]); assert.equal(p.wide, p.ages.at(-1).x + p.ages.at(-1).w);
  for (const [i, lane] of [[5, 3], [4, 4, 1], [1]].entries()) lane.forEach((age, k) => { const f = p.ages.find(a => a.age === age), x = p.spots[i][k]; assert.ok(x - 1 >= f.x && x + 1 <= f.x + f.w); if (k) assert.ok(p.spots[i][k - 1] - x >= 2); });
});
test('roots: an idea counts once for each device', () => {
  const s = shared([{ view: 'a', steps: [{ tech: 'x' }, { tech: 'y' }] }, { view: 'a', steps: [{ tech: 'x' }] }, { view: 'b', steps: [{ tech: 'y' }] }], () => 1900); assert.deepEqual(s, [{ tech: 'y', since: 1900, in: 2 }]);
  assert.ok(shared(F.items, t => techs.get(t).from).length >= 5);
});
