import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { library } from './tech.js';

const all = [...(await library(async f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')))).values()], ids = new Set(all.map(x => x.id));
const pairs = (a, b) => all.flatMap(x => x.rel[a].filter(y => x.rel[b].includes(y)).map(y => `${x.id} and ${y.id}`));

test('each related technology exists', () => assert.deepEqual(all.flatMap(x => Object.values(x.links).flat().filter(i => !ids.has(i)).map(i => `${x.id}: ${i}`)), []));
test('a relation is known to both sides', () => { for (const [a, b] of [['madeOf', 'usedBy'], ['usedBy', 'madeOf'], ['earlier', 'later'], ['later', 'earlier'], ['instead', 'instead']]) assert.deepEqual(all.flatMap(x => x.rel[a].filter(y => !y.rel[b].includes(x)).map(y => `${x.id} ${a} ${y.id}`)), []); });
test('no technology both uses another one and is used by it', () => assert.deepEqual(pairs('madeOf', 'usedBy'), []));
test('no technology comes both before and after another one', () => assert.deepEqual(pairs('earlier', 'later'), []));
