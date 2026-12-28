import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { chain, angles, lasts, HIT } from './domino.js';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), F = read('failures'), words = s => s.trim().split(/\s+/).length;
test('the fall stops at the first gap', () => { assert.deepEqual(chain(5), { fall: 5, stop: null }); assert.deepEqual(chain(5, new Set([3, 2])), { fall: 2, stop: 2 }); assert.deepEqual(chain(5, new Set([0])), { fall: 0, stop: 0 }); });
test('each domino starts when the one before it touches it, and all lie down at the end', () => { for (let t = 0; t < 4; t += .01) { const a = angles(5, 5, t); for (let i = 1; i < 5; i++) if (a[i] > 0) assert.ok(a[i - 1] >= HIT - .01); } assert.deepEqual(angles(5, 5, lasts(5)), [81, 81, 81, 81, 90]); assert.deepEqual(angles(4, 2, 99), [81, 90, 0, 0]); });
test('each failure is complete', () => {
  assert.equal(new Set(F.items.map(x => x.id)).size, F.items.length); const kinds = new Set(F.kinds.map(k => k.id)), used = new Set(), ref = i => { assert.ok(F.refs[i], `reference ${i}`); used.add(i); };
  const tech = new Set(['basics', 'computing', 'software', 'wired', 'wireless', 'hardware', 'services'].flatMap(f => read(`tech/${f}`).items.map(x => x.id))), diagrams = new Set(read('diagrams/index').diagrams.map(d => d.id)), heads = new Set(read('protocols/headers').items.map(h => h.id)), machine = id => { try { read(`parts/${id}`); return true; } catch { return false; } };
  for (const x of F.items) {
    assert.match(x.id, /^[a-z0-9]+$/); assert.ok(kinds.has(x.kind), x.id); assert.equal(new Date(`${x.date}T00:00Z`).toISOString().slice(0, 10), x.date); assert.equal(x.year, +x.date.slice(0, 4)); assert.ok(x.name.length <= 30, x.name); assert.ok(words(x.what) <= 45, x.id); assert.ok(x.cost); ref(x.ref);
    assert.ok(x.chain.length >= 5 && x.chain.length <= 6, `${x.id}: 5 or 6 dominoes`); for (const c of x.chain) { assert.ok(c.name.length <= 30, c.name); assert.ok(words(c.text) <= 40, c.text); if (c.stop) assert.ok(words(c.stop) <= 26, c.stop); ref(c.ref); } assert.ok(!x.chain.at(-1).stop && x.chain.filter(c => c.stop).length >= 2, `${x.id}: at least two can be taken out, but not the end`);
    for (const k of ['after', 'quirk']) if (x[k]) ref(x[k].ref); assert.ok(x.doors.length); for (const [to] of x.doors) { const [s, a] = to.split(':'); assert.ok(s === 'tech' ? tech.has(a) : s === 'diagram' ? diagrams.has(a) : s === 'assembly' ? machine(a) : s === 'links' && heads.has(a.replace('headers-', '')), `${x.id}: ${to}`); }
  }
  F.refs.forEach((r, i) => { assert.ok(used.has(i), `reference ${i} is not used`); assert.match(r.url, /^https:/); });
});
