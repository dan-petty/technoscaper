import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { fields } from './bits.js'; import { flip, put, sum, meaning, result, faults, repair } from './build.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/protocols/${f}.json`, import.meta.url))), H = read('headers'), R = read('build'), head = Object.fromEntries(H.items.map(h => [h.id, h])), wrong = (h, hex) => faults(h, hex, R, head.ipv4);
test('the examples themselves have no fault, and keep their meaning', () => { for (const h of H.items) { assert.deepEqual(wrong(h, h.hex), [], h.id); meaning(h, h.hex, R).forEach((f, i) => { if (h.fields[i].says) assert.equal(f.says, h.fields[i].says); else if (f.known) assert.ok(f.says, `${h.id}: ${f.name}`); }); } });
test('the names and rules belong to fields that exist, and agree with the examples', () => {
  for (const [id, r] of Object.entries(R.headers)) { const all = fields(head[id]), of = n => { const l = all.filter(f => f.name === n); assert.equal(l.length, 1, `${id}: ${n}`); return l[0]; }; if (r.sum) of(r.sum); for (const k of ['must', 'min', 'max']) for (const n of Object.keys(r[k] || {})) of(n);
    for (const [n, t] of Object.entries(r.names || {})) { const f = of(n), table = typeof t === 'string' ? R.tables[t].of : t, says = table[table.with ? `${of(table.with).value}.${f.value}` : f.value]; assert.ok(says, `${id}: ${n} ${f.value}`); if (f.says && typeof t !== 'string') assert.equal(says, f.says, `${id}: ${n}`); } }
  for (const t of Object.values(R.tables)) assert.ok(R.refs[t.ref]);
});
test('a bit turns over and back', () => { assert.equal(flip('0800', 4), '0000'); assert.equal(flip('0000', 15), '0001'); for (const h of H.items) for (const b of [0, 7, h.hex.length * 4 - 1]) assert.equal(flip(flip(h.hex, b), b), h.hex); });
test('a ping becomes its answer, and the checksum follows', () => {
  const hex = flip(head.icmp.hex, 4), [bad, ...more] = wrong(head.icmp, hex); assert.deepEqual(more, []); assert.equal(bad.name, 'Checksum'); assert.match(bad.text, /0xfff7/); assert.deepEqual(result(head.icmp, meaning(head.icmp, hex, R))[0], ['Type', '0 (Echo reply)']);
  const good = repair(head.icmp, hex, bad); assert.equal(good, '0000fff700070001'); assert.deepEqual(wrong(head.icmp, good), []);
});
test('one turned bit never gets past a check', () => { for (const h of H.items) { const r = R.headers[h.id]; if (!r?.sum) continue; assert.equal(BigInt(sum(h, h.hex, r.sum, head.ipv4)), fields(h).find(f => f.name === r.sum).value, h.id); for (let b = 0; b < h.hex.length * 4; b++) if (!(h.id === 'ospf' && b >= 128)) assert.ok(wrong(h, flip(h.hex, b)).some(f => f.name === r.sum), `${h.id} ${b}`); } });
test('rules: versions, reserved bits, sizes, flags', () => {
  const t = (id, name, v) => wrong(head[id], put(head[id], head[id].hex, name, v)).map(f => f.text).join(' '); assert.match(t('ipv4', 'Version', 6), /Version must be 4/); assert.match(t('ipv4', 'Reserved', 1), /should be 0/); assert.match(t('ipv4', 'Total length', 41), /no longer fits/); assert.match(t('tcp', 'Data offset', 4), /at least 5/); assert.match(t('vlan', 'VLAN number', 4095), /4,094 at most/); assert.match(t('bgp', 'Marker', 0), /All bits/); assert.equal(t('udp', 'Checksum', 0), '');
  const h = head.tcp, syn = put(h, h.hex, 'SYN', 1); assert.equal(result(h, meaning(h, syn, R))[0][1], 'Agrees to open a connection'); assert.match(wrong(h, put(h, syn, 'FIN', 1)).map(f => f.text).join(' '), /Both at once/);
  for (const g of H.items) for (const f of fields(g)) for (const fault of wrong(g, flip(g.hex, f.from))) if (fault.fix != null) assert.ok(!wrong(g, repair(g, flip(g.hex, f.from), fault)).some(x => x.from === fault.from && x.name !== R.headers[g.id]?.sum), `${g.id} ${f.name}`);
});
