import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { room, column } from './room.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('the text takes the room that the expanded drawing leaves', () => { assert.equal(room(1600, 1000), 600); assert.deepEqual(column(600), { width: 480, pad: 60 }); });
test('a wide drawing leaves enough for a list, and a narrow one keeps more than half of the screen', () => { assert.equal(room(1600, 1590), 450); assert.equal(room(1600, 200), 736); assert.ok(column(room(1280, 1270)).width >= 340); });
test('the styles stand in the order of the ages that they come from', () => { const menu = read('styles/index.js').match(/const ids = \[(.*?)\]/)[1].match(/\w+/g), ages = [...read('styles/ages.js').matchAll(/era: (\d), .*?style: '(\w+)'/g)].sort((a, b) => a[1] - b[1]).map(m => m[2]); assert.equal(ages.length, 7); assert.deepEqual(menu, [...ages, 'ages']); });
