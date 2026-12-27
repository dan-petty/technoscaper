import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { find, plain, prepare, slugOf } from './search.js'; import { lists, text } from '../../tools/search.mjs';
const file = readFileSync(new URL('../../data/search.json', import.meta.url), 'utf8'), list = prepare(JSON.parse(file).kinds), first = q => { const x = find(list, q)[0]; return x && `${x.scene}:${x.arg}`; };
test('the search list is up to date', () => assert.equal(file, text(lists()), 'run: node tools/search.mjs'));
test('accents and signs do not matter', () => { assert.equal(plain('São Paulo (GRU-1)'), 'sao paulo gru 1'); assert.equal(slugOf('Hawaiki Nui'), 'hawaiki-nui'); });
test('the thing with the name comes first', () => { assert.equal(first('nvidia'), 'stack:nvidia'); assert.equal(first('server rack'), 'assembly:rack'); assert.equal(first('marea'), 'world:cable-marea'); assert.equal(first('de-cix frankfurt'), 'world:site-ix-de-cix-frankfurt'); assert.equal(first('kubectl apply'), 'diagram:k8s-apply'); });
test('a company is found by its ticker and a machine by a part of it', () => { assert.equal(first('NVDA'), 'stack:nvidia'); assert.ok(find(list, 'bench cushions').some(x => x.arg === 'cray')); });
test('each word must fit, and nothing gives nothing', () => { assert.deepEqual(find(list, 'nvidia zzzz'), []); assert.deepEqual(find(list, '  '), []); });
test('each address is there once', () => { const all = list.map(x => `${x.scene}:${x.arg}`); assert.equal(new Set(all).size, all.length); });
