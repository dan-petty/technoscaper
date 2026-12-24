import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOW, alive, stops, sections, towns } from './nets.js';
import { MEDIUM } from './doors.js';
const file = JSON.parse(readFileSync(new URL('../../data/backbones.json', import.meta.url))), { networks: nets, places, refs } = file;
const RAD = Math.PI / 180, km = (i, j) => { const [, x, y] = places[i], [, u, v] = places[j], s = Math.sin((v - y) * RAD / 2) ** 2 + Math.cos(y * RAD) * Math.cos(v * RAD) * Math.sin((u - x) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(s))); };

test('a map of today is not shown for an earlier year', () => {
  const old = { kind: 'historic', from: 1977, to: 1977 }, now = { kind: 'research', from: 1989 };
  assert.deepEqual([alive(old, 1977), alive(old, 1978), alive(old, NOW), alive(now, 1990), alive(now, NOW)], [true, false, false, false, true]);
});
test('every stop of the years has a network', () => { for (const y of stops(nets)) assert.ok(nets.some(n => alive(n, y)), String(y)); assert.equal(stops(nets).at(-1), NOW); });
test('networks on the same two places share one section', () => {
  const a = { medium: 'fiber', links: [[1, 2], [2, 3, 'planned']] }, b = { medium: 'fiber', links: [[2, 1], [3, 2]] }, c = { medium: 'microwave', links: [[1, 2]] }, s = sections([a, b, c]);
  assert.equal(s.length, 3); assert.deepEqual(s[0].nets, [a, b]); assert.equal(s[1].gap, null); assert.deepEqual(s[2].nets, [c]); assert.equal(sections([a])[1].gap, 'planned'); assert.equal(sections([b, a])[1].gap, null); assert.deepEqual(sections([{ medium: 'fiber', links: [[0, 1, 'sky'], [1, 2, 'wet']] }]).map(x => x.gap), ['sky', null]);
});
test('the ends of a line are named first, and names have space', () => { const net = { links: [[0, 1], [1, 2], [2, 3]] }, far = (a, b) => Math.abs(a - b) * 100; assert.deepEqual(towns(net, far, 8, 150), [0, 3]); });
test('the data of the backbones is complete', () => {
  assert.equal(new Set(nets.map(n => n.id)).size, nets.length);
  for (const [name, lon, lat, cc] of places) assert.ok(name && Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && /^[A-Z]{2}$/.test(cc), name);
  for (const r of refs) assert.ok(r.title && /^https?:\/\//.test(r.url), r.url);
  for (const n of nets) {
    assert.ok(n.name && n.operator && n.what && n.quirk && n.facts.length && n.links.length, n.id); assert.ok(n.medium === 'none' || MEDIUM[n.medium], `${n.id}: ${n.medium}`); assert.ok(['transit', 'carrier', 'research', 'national', 'historic'].includes(n.kind), n.id);
    if (n.kind === 'historic') assert.ok(n.from && n.to >= n.from, `${n.id} needs its years`);
    for (const [i, j, flag] of n.links) { assert.ok(places[i] && places[j] && i !== j, n.id); assert.ok([undefined, 'wet', 'sky', 'planned', 'cut'].includes(flag)); assert.ok(km(i, j) < (flag === 'sky' ? 1e4 : flag === 'wet' ? 1000 : 3700), `${n.id}: ${places[i][0]} to ${places[j][0]}`); }
    for (const [, r] of [n.quirk, ...n.facts]) assert.ok(refs[r], n.id); for (const r of n.refs) assert.ok(refs[r], n.id);
  }
});
test('each place and each source is in use', () => { const at = new Set(nets.flatMap(n => [...[...n.links, ...(n.sea || [])].flatMap(l => l.slice(0, 2)), ...(n.also || [])])), src = new Set(nets.flatMap(n => [...n.refs, n.quirk[1], ...n.facts.map(f => f[1])])); assert.equal(at.size, places.length); assert.equal(src.size, refs.length); });
