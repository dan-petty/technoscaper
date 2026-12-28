// The cases of the game "On call": each can be solved, and its files are complete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { begin, check, blame, repair, reply, level, BLAME, REPAIR } from './oncall.js';
import { shape, model, stamp } from '../graph/check.mjs';
import { go } from './doors.js';
const root = new URL('../../data/', import.meta.url), json = f => JSON.parse(readFileSync(new URL(f, root))), index = json('oncall/index.json'), words = t => t.split(/\s+/).length;
test('the list and the files are the same', () => { assert.deepEqual(readdirSync(new URL('oncall/', root)).sort(), [...index.cases.map(c => `${c.id}.json`), 'index.json'].sort()); for (const e of index.cases) { const c = json(`oncall/${e.id}.json`); for (const k of ['id', 'name', 'at', 'alert']) assert.equal(c[k], e[k]); } });
for (const { id } of index.cases) test(`${id}: complete, and it can be solved`, () => {
  const c = json(`oncall/${id}.json`), { boxes, all } = shape(c.text), ids = [...boxes.keys()];
  assert.deepEqual(Object.keys(c.checks).sort(), [...ids].sort(), 'each box needs one check'); assert.deepEqual(Object.keys(c.draw).sort(), [...ids].sort()); for (const k of Object.values(c.draw)) assert.ok(model(k), k); assert.equal(c.plan?.of, stamp(c.text), 'run node tools/plans.mjs');
  for (const [b, x] of Object.entries(c.checks)) { assert.ok(all.has(b) && x.min >= 2 && x.min <= 5 && x.tool && x.says && words(x.says) <= 30, b); for (const l of x.out) assert.ok(l.length <= 46, `${b}: the line "${l}" is too long for a phone`); }
  assert.ok(c.checks[c.cause].odd, 'the cause must look strange'); assert.ok(Object.values(c.checks).filter(x => x.odd).length >= 2, 'one strange box alone is too easy'); for (const b of Object.keys(c.near)) assert.ok(boxes.has(b) && b !== c.cause, b);
  assert.equal(c.fixes.length, 3); assert.equal(c.fixes.filter(f => f.ok).length, 1); assert.equal(c.graph.values.length, 16); assert.ok(c.graph.values.every(v => v >= 0 && v <= 101) && c.graph.span);
  for (const t of [c.after, c.lesson, c.more].filter(Boolean)) assert.ok(index.refs[t.ref] && words(t.text) <= 45, t.text); for (const [name, to] of c.doors) { const { scene, arg } = go(to), [kind, ...rest] = arg.split('-'), one = rest.join('-'); assert.ok(name && (scene === 'diagram' ? existsSync(new URL(`diagrams/${arg}.json`, root)) : scene === 'links' && (to === 'links:live-routes' || json(kind === 'headers' ? 'protocols/headers.json' : `${kind}.json`).items.some(x => x.id === one))), to); }
  let s = begin(); assert.equal(blame(c, s, c.cause), s, 'nobody can name a box without a look at it'); for (const b of ids) s = check(c, s, b); assert.equal(s.minutes, ids.reduce((n, b) => n + c.checks[b].min, 0)); assert.equal(check(c, s, ids[0]), s);
  const other = ids.find(b => b !== c.cause), before = s.minutes; s = blame(c, s, other); assert.equal(s.minutes, before + BLAME); assert.ok(reply(c, other)); s = blame(c, s, c.cause); assert.ok(s.found); assert.equal(level(c, s, c.cause), 'problem');
  const good = c.fixes.findIndex(f => f.ok); s = repair(c, s, (good + 1) % 3); assert.equal(s.minutes, before + BLAME + REPAIR); assert.ok(!s.solved); s = repair(c, s, good); assert.ok(s.solved);
});
test('the right repair does not always stand in the same place', () => { const at = index.cases.map(e => json(`oncall/${e.id}.json`).fixes.findIndex(f => f.ok)); assert.equal(new Set(at).size, 3, at.join()); });
