import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { paths, reading } from './senses.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/senses');
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('senses: each text has a source, and each source is used', () => {
  const used = new Set(), text = (t, most, id) => assert.ok(t.length >= 20 && t.length <= most && /[.]$/.test(t), `${id}: ${t.length}`);
  for (const x of [...F.items, ...F.jobs]) { assert.match(x.id, /^[a-z0-9]+$/); text(x.what, 240, x.id); used.add(x.ref); assert.ok(F.refs[x.ref], x.id); if (x.more) { text(x.more.text, 200, x.id); assert.ok(F.refs[x.more.ref], x.id); used.add(x.more.ref); } }
  assert.equal(used.size, F.refs.length);
});
test('senses: each side has four sensors, and each job names sensors that exist', () => {
  const ids = F.items.map(x => x.id); assert.equal(new Set(ids).size, ids.length); assert.ok(!ids.includes('jobs'));
  for (const g of F.groups) assert.equal(F.items.filter(x => x.side === g.id).length, 4, g.id);
  for (const x of F.items) { assert.ok(x.name.length <= 12, x.name); if (x.tech) assert.ok(techs.has(x.tech), x.tech); }
  assert.equal(new Set(F.jobs.map(x => x.id)).size, F.jobs.length); for (const j of F.jobs) for (const id of j.with) assert.ok(ids.includes(id), `${j.id}: ${id}`);
});
test('senses: no two lines touch, and each one ends at the chip', () => {
  const row = [-4.5, -1.5, 1.5, 4.5], all = Object.values(paths({ you: row, world: row, move: row }, { wide: 3.4, long: 7, chip: .95, gap: .4 })).flat(), parts = l => l.slice(1).map((b, i) => [l[i], b]);
  for (const l of all) { assert.ok(Math.abs(Math.max(...l.at(-1).map(Math.abs)) - .95) < 1e-9); for (const [a, b] of parts(l)) assert.ok(a[0] === b[0] || a[1] === b[1]); }
  const box = ([a, b]) => [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])];
  all.forEach((p, i) => all.slice(i + 1).forEach((q, k) => { for (const s of parts(p)) for (const t of parts(q)) { const [a, b, c, d] = box(s), [e, f, g, h] = box(t); assert.ok(a > f + .15 || e > b + .15 || c > h + .15 || g > d + .15, `${i} and ${i + 1 + k}`); } }));
});
test('senses: a reading is in words, and a missing sensor stays empty', () => {
  assert.deepEqual(reading({ push: { x: 0, y: 0, z: 9.8 }, turn: { alpha: 180, beta: 0, gamma: 0 }, lean: { beta: -.2, gamma: 30.4 } }), { push: '9.8 m/s²', turn: '3.1 rad/s', lean: '0° front, 30° side' });
  assert.deepEqual(reading({ push: { x: null, y: null, z: null }, turn: null }), { push: null, turn: null, lean: null }); assert.deepEqual(reading(), { push: null, turn: null, lean: null });
});
