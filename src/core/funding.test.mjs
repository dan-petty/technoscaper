import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL(`../../data/${f}.json`, import.meta.url), 'utf8')), money = read('funding'), projects = read('signals/opensource').items.map(p => p.id);
test('every way to pay names the payer, the sum and a project that exists', () => {
  const ids = new Set(); for (const d of money.items) { assert.match(d.id, /^[a-z]+$/); assert.ok(!ids.has(d.id) && d.id !== 'work', d.id); ids.add(d.id); assert.ok(d.who && d.sum && d.refs.length, d.id); assert.ok(d.what.length <= 200 && d.after.length <= 220 && d.name.length <= 24, d.id); if (d.oss) assert.ok(projects.includes(d.oss), d.id); }
  for (const l of money.layers) assert.ok(money.items.filter(d => d.layer === l.id).length > 3, l.id); assert.ok(money.items.every(d => money.layers.some(l => l.id === d.layer))); assert.ok(!projects.includes('funding'));
});
test('the coins of a row are a hundred', () => { for (const r of money.share.rows) assert.equal(r.parts.reduce((s, [n]) => s + n, 0), 100, r.id); });
test('every source of the payers is used', () => { const used = new Set([...money.items.flatMap(d => d.refs), ...money.share.texts.map(t => t[1]), ...money.share.rows.map(r => r.ref)]); assert.deepEqual([...used].sort((a, b) => a - b), money.refs.map((_, i) => i)); });
