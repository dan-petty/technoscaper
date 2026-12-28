import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { ways, text } from '../../tools/ways.mjs'; import { go, slug } from './doors.js';
const at = p => new URL(`../../${p}`, import.meta.url), json = p => JSON.parse(readFileSync(at(p), 'utf8'));
test('data/ways.json is up to date: node tools/ways.mjs', () => assert.equal(readFileSync(at('data/ways.json'), 'utf8'), text(ways())));
test('every way leads to a page that exists', () => {
  const { tech, machines } = json('data/ways.json'), there = { diagram: a => json(`data/diagrams/${a}.json`), section: a => !a || json('data/places/index.json').find(p => p.id === a), links: a => json(/^(failures|security)-/.test(a) ? `data/${a.split('-')[0]}.json` : `data/${['cables', 'wireless', 'spectrum', 'interference'].includes(a.split('-')[0]) ? 'signals' : 'protocols'}/${a.split('-')[0]}.json`).items.find(x => a.endsWith(`-${x.id}`)), stack: a => { const [id, ...rest] = a.split('-'); return json(`data/companies/${id}.json`).components.find(c => c.id === rest.join('-')); },
    assembly: a => { const [id, ...rest] = a.split('-'), names = [...readFileSync(at(`src/parts/${id}.js`), 'utf8').matchAll(/(?:part|layer)\('([^']+)'/g)].map(m => slug(m[1])); return names.length ? names.includes(rest.join('-')) : json(`data/parts/${id}.json`); } };
  for (const [id, x] of [...Object.entries(tech), ...Object.entries(machines)]) for (const [door, name] of Object.values(x).flat()) { const d = go(door); assert.ok(there[d.scene]?.(d.arg), `${id}: ${door}`); assert.ok(name, door); }
});
