import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { standing, count } from './protect.js'; import { model } from '../graph/check.mjs';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), F = read('protect'), ids = read('privacy').items.map(x => x.id), all = new Set(F.steps.map(s => s.id)), words = s => s.split(/\s+/).length;
test('one step that stops is enough, and many that help do not stop', () => {
  const s = [{ id: 'a', acts: { x: { does: 'helps' } } }, { id: 'b', acts: { x: { does: 'helps' }, y: { does: 'stops' } } }], on = (...o) => standing(s, new Set(o), ['x', 'y', 'z']);
  assert.deepEqual(count(on()), { stopped: 0, weaker: 0, open: 3 }); assert.deepEqual(count(on('a', 'b')), { stopped: 1, weaker: 1, open: 1 }); assert.equal(on('a', 'b').get('x').by.length, 2);
});
test('each step has its sources and acts on real stories', () => {
  const used = new Set(), kinds = new Set(read('privacy').kinds.map(k => k.id)); assert.equal(all.size, F.steps.length);
  for (const s of F.steps) { assert.ok(kinds.has(s.where), s.id); for (const r of [s.ref, s.limitRef]) { assert.ok(F.refs[r], s.id); used.add(r); } assert.ok(s.name.length <= 42, s.name); assert.ok(words(s.do) <= 36 && words(s.limit) <= 36, s.id); assert.ok(Object.keys(s.acts).length, s.id); for (const [id, a] of Object.entries(s.acts)) { assert.ok(ids.includes(id), `${s.id}: ${id}`); assert.match(a.does, /^(stops|helps)$/); assert.ok(a.why && words(a.why) <= 24, a.why); } }
  F.refs.forEach((r, i) => { assert.ok(used.has(i), `reference ${i} is not used`); assert.match(r.url, /^https:/); });
});
test('each story has a step, or a reason why there is none', () => { const now = standing(F.steps, all, ids), open = [...now].filter(([, s]) => s.level === 'open').map(([id]) => id); assert.deepEqual(open.sort(), F.open.map(o => o.id).sort()); assert.ok(F.open.every(o => o.why)); for (const id of ids) assert.ok(model(F.icons[id]), id); });
