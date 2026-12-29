import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { machineOf } from '../parts/index.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), F = read('signals/opensource'), of = id => F.items.find(x => x.id === id);
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items.map(t => t.id)));
test('each project has its facts, its sources and working doors', () => {
  const used = new Set(), kinds = new Set(F.kinds.map(k => k.id)); assert.equal(new Set(F.items.map(x => x.id)).size, F.items.length);
  for (const x of F.items) {
    assert.match(x.id, /^[a-z0-9]+$/); assert.ok(kinds.has(x.kind), x.id); assert.ok(x.since >= 1980 && x.since <= 2026, x.id); assert.ok(x.name.length <= 20 && x.by && x.license, x.id);
    for (const [text, ref] of [[x.what, x.ref], [x.used.text, x.used.ref], [x.more.text, x.more.ref], ...(x.closed ? [[x.closed.says, x.closed.ref]] : []), ...(x.call ? [...x.call.facts, [x.call.reason, x.call.ref]] : [])]) { assert.ok(text.length >= 15 && text.length <= 190, `${x.id}: ${text}`); assert.ok(F.refs[ref], x.id); used.add(ref); }
    if (x.tech) assert.ok(techs.has(x.tech), `${x.id}: ${x.tech}`); if (x.part) assert.ok(machineOf(x.part[0].replace('assembly:', '')), x.id);
  }
  for (const [text, ref] of F.clash.text) { assert.ok(text.length <= 190, text); assert.ok(F.refs[ref], text); used.add(ref); }
  assert.equal(used.size, F.refs.length, 'each source is used'); for (const k of kinds) assert.ok(F.items.some(x => x.kind === k), k);
});
test('a project stands only on known projects, and never on itself', () => {
  const walk = (id, path) => { assert.ok(of(id), id); assert.ok(!path.includes(id), [...path, id].join(' > ')); for (const x of of(id).on || []) walk(x, [...path, id]); };
  for (const x of F.items) { walk(x.id, []); assert.equal(new Set(x.on || []).size, (x.on || []).length); }
});
test('the name of a closed version leads to the open project, and to nothing else', () => {
  const closed = F.items.filter(x => x.closed), found = read('search').kinds.find(k => k.name === 'Open source').items; assert.ok(closed.length >= 7);
  for (const x of closed) { assert.ok(!of(x.closed.id), x.closed.id); assert.ok(found.some(([arg, name]) => arg === x.closed.id && name.startsWith(x.closed.name)), x.closed.name); }
  assert.equal(new Set(closed.map(x => x.closed.id)).size, closed.length); for (const { call: c, id } of F.items.filter(x => x.call)) assert.ok(c.who && c.what && c.year <= 2026 && c.facts.length && c.reason, `${id}: what the company did, with its own reason`);
});
