import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const file = JSON.parse(readFileSync(new URL('../../data/scams.json', import.meta.url), 'utf8'));
test('every story says what was promised, how it ended and what the sign was', () => {
  const ids = new Set(); for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(!ids.has(d.id) && !['check', 'loss'].includes(d.id), d.id); ids.add(d.id); assert.ok(d.name.length <= 20 && d.what.length <= 200 && d.after.length <= 230 && d.tell.length <= 100, d.id); assert.ok(d.since >= 1770 && d.since < 2027, d.id); assert.ok(file.layers.some(l => l.id === d.layer), d.id); }
  for (const l of file.layers) assert.ok(file.items.filter(d => d.layer === l.id).length > 3, l.id);
});
test('a scam has at least three signs, a real message has none, and no name in a message is a real one', () => {
  for (const m of file.messages) { const signs = m.lines.filter(l => l.tell); assert.ok(m.scam ? signs.length >= 3 : !signs.length, m.id); for (const l of m.lines) { assert.ok(l.text.length <= 40 && l.why, l.text); if (l.tell) assert.ok(file.tells[l.tell], l.tell); for (const [host] of l.text.matchAll(/[a-z-]+(\.[a-z-]+)+/g)) assert.match(host, /\.example$/); } }
  assert.ok(file.messages.some(m => !m.scam)); for (const t of Object.keys(file.tells)) assert.ok(file.messages.some(m => m.lines.some(l => l.tell === t)), t);
});
test('the kinds of scam stand by size and lead to a story that exists', () => { const L = file.loss.items; assert.deepEqual(L.map(d => d.value), L.map(d => d.value).sort((a, b) => b - a)); for (const d of L) if (d.story) assert.ok(file.items.some(x => x.id === d.story), d.id); assert.ok(L.reduce((s, d) => s + d.value, 0) < 20.9e9); });
test('every source is used', () => { const used = new Set([file.loss.ref, ...file.items.map(d => d.ref), ...Object.values(file.tells).map(t => t.ref)]); assert.deepEqual([...used].sort((a, b) => a - b), file.refs.map((_, i) => i)); });
