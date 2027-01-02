import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { edge, fits, place } from './play.js'; import { go } from './doors.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/play'), code = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('play: each text has a source, and each source is used', () => {
  const used = new Set([F.quote.ref]), text = (t, most, id) => assert.ok(t.length >= 20 && t.length <= most && /[.]$/.test(t), `${id}: ${t.length}`); assert.ok(F.refs[F.quote.ref]);
  for (const x of [...F.items, ...F.notes]) for (const t of x.texts) { text(t.text, 260, x.id || x.name); assert.ok(F.refs[t.ref], x.id); used.add(t.ref); }
  for (const x of F.size.items) { text(x.what, 200, x.id); assert.ok(F.refs[x.ref], x.id); used.add(x.ref); }
  assert.equal(used.size, F.refs.length);
});
test('play: the rooms stand in the order of time, each one has a model, and a level has four rooms', () => {
  const ids = F.items.map(x => x.id), models = new Set([...code('parts/rooms.js').matchAll(/^ {2}([a-z]+): k => \{/gm)].map(m => m[1])); assert.equal(new Set(ids).size, ids.length); assert.ok(!ids.includes('size')); assert.deepEqual([...models], ids);
  F.items.forEach((x, i) => { assert.match(x.id, /^[a-z]+$/); assert.ok(!i || x.since >= F.items[i - 1].since, x.id); assert.ok(`${i + 1} ${x.name}, ${x.when}`.length <= 21, x.name); for (const k of ['where', 'who', 'pay', 'kept']) assert.ok(x[k].length >= 5 && x[k].length <= 50, `${x.id}: ${k}`); assert.ok(x.short.every(s => s.length <= 14) && x.short[1].length <= 10, x.id); });
  assert.deepEqual(F.levels.map(l => l.from), [0, 4, 8]); assert.equal(F.items.length, 12);
});
test('play: every button leads to a page that exists', () => {
  const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
  for (const x of [...F.items, ...F.notes]) for (const [to, name] of x.doors) {
    const { scene, arg } = go(to); assert.ok(name.length >= 3 && name.length <= 42, name); if (scene === 'tech') { assert.ok(techs.has(arg), arg); continue; }
    const [page, ...rest] = arg.split('-'), item = rest.join('-'), d = read(['games', 'privacy'].includes(page) ? page : `signals/${page}`); assert.equal(scene, 'links'); assert.ok(!item || ['sold', 'size'].includes(item) ? true : d.items.some(i => i.id === item), to);
  }
});
test('play: a cube has the volume of its game, and the steps go up and back', () => {
  const s = F.size.items, whole = s.at(-1).bytes; assert.equal(edge(whole, whole, 5), 5); assert.ok(Math.abs(edge(whole / 8, whole, 5) - 2.5) < 1e-9); assert.equal(edge(0, whole, 5), 0);
  assert.equal(s[0].bytes, 0); for (const [i, x] of s.entries()) assert.ok(!i || x.bytes > s[i - 1].bytes, x.id);
  assert.equal(fits(40960, whole), '5.2 million'); assert.equal(fits(s[5].bytes, whole), '2.4'); assert.equal(fits(s[4].bytes, whole), '160');
  assert.deepEqual(place(0, 4, 5, 4, 1), [-7.5, 0, -0]); assert.deepEqual(place(11, 4, 5, 4, 1), [7.5, 2, -8]);
});
