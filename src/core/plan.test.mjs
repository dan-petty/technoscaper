import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { library, plan, GROUPS } from './tech.js';

const all = [...(await library(async n => JSON.parse(readFileSync(new URL(`../../data/${n}.json`, import.meta.url))))).values()];
const ages = [1, 2, 3, 4, 5, 6, 7].map(e => GROUPS.map(([g]) => all.filter(x => x.generation === e && x.group === g).length));

test('each lane has a place for each technology, and the lanes stand side by side', () => {
  for (const counts of ages) {
    const p = plan(counts); let x = -p.W / 2;
    p.lanes.forEach((l, i) => { assert.ok(l.n * p.rows >= counts[i]); assert.ok(Math.abs(l.x - x) < 1e-9); x += l.w; });
    assert.ok(Math.abs(x - p.W / 2) < 1e-9);
  }
});
test('the middle ages are wider than the first and the last ones, and no age is deeper than three rows', () => {
  const p = ages.map(c => plan(c)), W = p.map(x => x.W), ends = Math.max(W[0], W[1], W[6]);
  for (const w of W.slice(2, 6)) assert.ok(w > ends);
  for (const { rows } of p) assert.ok(rows <= 3);
});
