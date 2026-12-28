import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { PAIRS, PIECE, ageOf, metres, partner, read, round, times } from './pair.js'; import { catalogue } from '../parts/index.js';
const ids = catalogue.map(c => c.id);
test('each pair has two different machines that exist, and no pair comes twice', () => { for (const [a, b] of PAIRS) { assert.ok(ids.includes(a) && ids.includes(b), `${a} ${b}`); assert.notEqual(a, b); } assert.equal(new Set(PAIRS.map(p => [...p].sort().join())).size, PAIRS.length); for (const id of PIECE) assert.ok(ids.includes(id)); });
test('each machine has an age and a partner', () => { for (const id of ids) { const tier = readFileSync(new URL(`../parts/${id}.js`, import.meta.url), 'utf8').match(/tier: '([^']+)'/)[1], age = ageOf(id, tier); assert.ok(age >= 1 && age <= 7, `${id}: ${tier}`); const p = partner(id, catalogue); assert.ok(ids.includes(p) && p !== id, id); } });
test('the decade of a machine gives its age', () => { assert.equal(ageOf('cray', '1970s'), 4); assert.equal(ageOf('exascale', '2020s'), 7); assert.equal(ageOf('opticaltower', '1790s'), 1); assert.equal(ageOf('ramac', '1950s'), 3); assert.equal(ageOf('delayline', '1950s'), 2); });
test('an address always gives two different machines', () => {
  assert.deepEqual(read('cray-exascale', catalogue), { a: 'cray', b: 'exascale', how: '' }); assert.deepEqual(read('phone-reactor-scale', catalogue), { a: 'phone', b: 'reactor', how: 'scale' });
  for (const arg of ['', 'none', 'cray', 'cray-cray', 'cray-none-x', '-cray']) { const r = read(arg, catalogue); assert.ok(ids.includes(r.a) && ids.includes(r.b) && r.a !== r.b, arg); assert.equal(r.how, ''); }
});
test('lengths have the unit that people use', () => { for (const [v, t] of [[2.489, '2.5 m'], [149, '149 m'], [.482, '48 cm'], [.0097, '9.7 mm'], [.0375, '38 mm'], [.999, '1 m'], [.0998, '10 cm']]) assert.equal(metres(v), t); });
test('the scale bar has a round length that fits', () => { for (const [v, r] of [[3.4, 2], [1, 1], [.07, .05], [60, 50], [.0099, .005], [.2, .2]]) assert.equal(round(v), r); });
test('a comparison says how many times', () => { assert.equal(times(2.5, 2.6), 'about equal'); assert.equal(times(1, 2.2), '2.2 times'); assert.equal(times(44, .16), '275 times'); });
