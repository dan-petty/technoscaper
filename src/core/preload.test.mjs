import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync } from 'node:fs'; import { block, first, globe } from '../../tools/preload.mjs';
const at = p => new URL(`../../${p}`, import.meta.url);
test('the page asks at once for the files that its first picture needs', () => { assert.ok(readFileSync(at('index.html'), 'utf8').includes(block()), 'run: node tools/preload.mjs'); });
test('each file in the list exists', () => { for (const f of [...first(), ...globe()]) if (!/^https:/.test(f)) assert.ok(existsSync(at(f)), f); assert.ok(first().some(f => f.endsWith('three.core.js'))); });
