import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cut } from './plot.js';
const read = f => JSON.parse(readFileSync(new URL(`../../data/companies/${f}.json`, import.meta.url))), { companies } = read('history'), measures = read('measures').measures, index = read('index').companies.map(c => c.id);

test('a line is cut before a year that does not compare with the one before', () => {
  assert.deepEqual(cut([[[1, 5], [2, 6], [3, 2]]], [3]), [[[1, 5], [2, 6]], [[3, 2]]]);
  assert.deepEqual(cut([[[1, 5]], [[3, 2]]], [3]), [[[1, 5]], [[3, 2]]]); assert.deepEqual(cut([[[1, 5], [2, 6]]]), [[[1, 5], [2, 6]]]);
});
test('the history of a company is complete, in order, and names its breaks', () => {
  for (const [id, h] of Object.entries(companies)) {
    assert.ok(index.includes(id), id); assert.ok(h.years.length >= 5 && h.years.length <= 10, id); h.years.forEach((y, i) => assert.equal(y, h.years[0] + i, id));
    for (const [k, v] of Object.entries(h.values)) { assert.equal(v.length, h.years.length, `${id} ${k}`); assert.ok(v.every(x => x === null || x >= 0), `${id} ${k}`); }
    assert.ok(h.values.revenue.every(v => v > 0), id); assert.ok(h.breaks.every(y => h.years.slice(1).includes(y)), id);
  }
});
test('the last year of a history is the figure of the town', () => {
  for (const m of measures.filter(m => ['revenue', 'capex', 'research-development'].includes(m.id))) for (const [id, h] of Object.entries(companies)) {
    const a = h.values[m.id]?.at(-1), b = m.values[id]?.value; if (h.unit !== 'USD' || a == null || b == null) continue; assert.ok(Math.abs(a / b - 1) < .01, `${id} ${m.id}: ${a} and ${b}`);
  }
});
