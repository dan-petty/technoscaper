import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { fields, pieces, text, dump, groups, guide, reading, ip6, checksum, many, room, size } from './bits.js';
const read = f => JSON.parse(fs.readFileSync(new URL(`../../data/${f}.json`, import.meta.url))), H = read('protocols/headers'), P = read('protocols/protocols'), A = read('protocols/addresses'), head = Object.fromEntries(H.items.map(h => [h.id, h]));
const techs = new Set(fs.readdirSync(new URL('../../data/tech/', import.meta.url)).flatMap(f => read(`tech/${f.slice(0, -5)}`).items?.map(t => t.id) ?? read(`tech/${f.slice(0, -5)}`).technologies.map(t => t.id))), bytes = h => h.match(/../g)?.map(b => parseInt(b, 16)) ?? [], all = h => [...bytes(h.hex), ...bytes(h.rest || '')];
const of = (id, name) => { const f = fields(head[id]).find(x => x.name === name); assert.ok(f, `${id}: ${name}`); return f; }, words = s => s.split(/\s+/).length;
for (const file of [H, P, A]) test(`${file.id}: each item has its text and its source`, () => {
  const used = new Set(), walk = o => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k === 'ref') { assert.ok(file.refs[v], 'no source'); used.add(v); } else walk(v); }; walk(file.items); walk(file.packets);
  assert.deepEqual(file.refs.map((_, i) => i).filter(i => !used.has(i)), [], 'sources that nothing uses'); for (const r of file.refs) assert.match(r.url, /^https?:\/\//); assert.equal(new Set(file.items.map(d => d.id)).size, file.items.length);
  for (const d of file.items) { assert.match(d.id, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(words(d.what) <= 36, `${d.id}: ${words(d.what)} words`); assert.ok(d.since >= 1840 && d.since <= 2026); assert.ok(!d.tech || techs.has(d.tech), `${d.id}: no technology ${d.tech}`); if (d.quirk) assert.ok(words(d.quirk.text) <= 36, d.id); }
});
test('protocols: how it works, something good to know, and what it stands on', () => {
  const of = new Map(P.items.map(d => [d.id, d])), deep = new Set(['link', 'network', 'routing', 'transport']), sizes = (t, a, b, id) => assert.ok(t.length >= a && t.length <= b, `${id}: ${t.length} letters`);
  for (const d of P.items) { if (deep.has(d.layer)) assert.ok(d.how && d.quirk, `${d.id} has only one line`); if (d.how) { sizes(d.how.text, 60, 240, d.id); sizes(d.quirk.text, 40, 220, d.id); } for (const k of d.over || []) assert.ok(of.has(k), `${d.id}: no ${k}`); for (const k of d.next || []) assert.ok(of.get(k)?.since >= d.since, `${d.id}: ${k} is not later`); }
  const down = (id, path) => { assert.ok(!path.includes(id), `a circle: ${[...path, id].join(' ')}`); for (const k of of.get(id).over || []) down(k, [...path, id]); }; for (const d of P.items) down(d.id, []);
});
test('the fields of each header fill its bytes', () => { for (const h of H.items) { assert.equal(h.fields.reduce((n, f) => n + f.bits, 0), h.hex.length * 4, h.id); for (const f of fields(h)) { assert.ok(text(f) !== '' && !/NaN|undefined/.test(text(f)), `${h.id} ${f.name}`); assert.match(f.role, /^(address|type|size|check|control|other)$/); assert.ok(words(f.means) <= 24, `${h.id} ${f.name}`); } } });
test('the pieces of a field have all its bits and stay in their rows', () => { for (const h of H.items) for (const f of fields(h)) { const p = pieces(f); assert.equal(p.reduce((n, q) => n + q.bits * q.rows, 0), f.bits, `${h.id} ${f.name}`); for (const q of p) assert.ok(q.from + q.bits <= 32); } assert.deepEqual(pieces({ from: 48, bits: 48 }), [{ row: 1, rows: 1, from: 16, bits: 16 }, { row: 2, rows: 1, from: 0, bits: 32 }]); });
test('the checksums in the examples are right', () => { // over the header with its checksum in place, the sum is zero
  assert.equal(checksum(bytes(head.ipv4.hex)), 0); assert.equal(checksum(all(head.icmp)), 0); const ospf = all(head.ospf); assert.equal(checksum([...ospf.slice(0, 16), ...ospf.slice(24)]), 0);
  const ip = bytes(head.ipv4.hex).slice(12), pseudo = (p, n) => [...ip, 0, p, n >> 8, n & 255]; for (const [id, p] of [['tcp', 6], ['udp', 17]]) { const b = all(head[id]); assert.equal(checksum([...pseudo(p, b.length), ...b]), 0, id); }
  let c = 0; for (let x of bytes(head.atm.hex).slice(0, 4)) { c ^= x; for (let i = 0; i < 8; i++) c = c & 128 ? (c << 1 ^ 7) & 255 : c << 1; } assert.equal(c ^ 0x55, bytes(head.atm.hex)[4], 'ATM'); // CRC-8 of ITU-T I.432
  const s = bytes(head.sctp.hex), z = s.map((b, i) => (i >= 8 && i < 12 ? 0 : b)); let r = 0xffffffff; for (const x of z) { r ^= x; for (let i = 0; i < 8; i++) r = r & 1 ? r >>> 1 ^ 0x82f63b78 : r >>> 1; } r = (r ^ 0xffffffff) >>> 0; assert.deepEqual(s.slice(8, 12), [r & 255, r >>> 8 & 255, r >>> 16 & 255, r >>> 24], 'SCTP');
});
test('the lengths in the examples are right', () => {
  const n = (id, name) => Number(of(id, name).value), long = id => all(head[id]).length; assert.equal(n('ipv4', 'Header length') * 4, long('ipv4')); assert.equal(n('ipv4', 'Total length'), long('ipv4') + long('tcp')); assert.equal(n('ipv6', 'Payload length'), long('tcp'));
  assert.equal(n('tcp', 'Data offset') * 4, long('tcp')); assert.equal(n('udp', 'Length'), long('udp')); assert.equal(n('ospf', 'Packet length'), long('ospf')); assert.equal(n('bgp', 'Length'), long('bgp')); assert.equal((n('ssh', 'Packet length') + 4) % 8, 0);
  const web = H.packets.find(p => p.id === 'web'); assert.equal(n('http2', 'Length'), web.data[1]); assert.equal(n('tls', 'Length'), 9 + web.data[1] + 17);
});
test('values read as people write them', () => {
  assert.equal(text(of('ipv4', 'Source address')), '192.0.2.10'); assert.equal(text(of('ipv6', 'Destination address')), '2001:db8:ffff::7'); assert.equal(ip6([32, 1, 13, 184, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1]), '2001:db8:0:1::1'); assert.equal(text(of('ntp', 'Transmit timestamp')), '12:00:00.013'); assert.equal(text(of('ntp', 'Precision')), '-20'); assert.equal(text(of('wireguard', 'Counter')), '907'); assert.equal(text(of('coap', 'Code')), '0.01'); assert.equal(text(of('ntp', 'Reference ID')), 'GPS');
});
test('only addresses for examples appear', () => { for (const h of H.items) for (const f of fields(h)) { const v = text(f); if (f.show === 'ip4') assert.match(v, /^(192\.0\.2\.|198\.51\.100\.|0\.0\.0\.0$)/); if (f.show === 'ip6') assert.match(v, /^2001:db8:/); if (f.show === 'mac') assert.match(v, /^00:00:(5e:00:53|00:00:00):/); } });
test('each packet is made of known headers of their length', () => {
  for (const p of H.packets) { for (const [id, n] of p.parts) { assert.ok(head[id], `${p.id}: ${id}`); const own = head[id].hex.length / 2; if (id === 'tcp') assert.ok(n >= own && n % 4 === 0); else if (id !== 'quic') assert.equal(n, own, `${p.id}: ${id}`); } for (const [, id] of p.tail) assert.ok(p.parts.some(q => q[0] === id)); }
  const t = H.packets.find(p => p.id === 'tunnel'), inner = 20 + 8 + t.data[1]; assert.equal(t.tail[0][2], Math.ceil(inner / 16) * 16 - inner + 16);
});
test('protocols: known layers and headers, and each header has a protocol', () => { const L = new Set(P.layers.map(l => l.id)); for (const d of P.items) { assert.ok(L.has(d.layer), d.id); assert.ok(!d.header || head[d.header], d.id); assert.ok(d.name.length <= 16, d.name); } const to = new Set(P.items.map(d => d.header)); assert.deepEqual(H.items.filter(h => !to.has(h.id)).map(h => h.id), []); });
test('room for addresses', () => { const r = id => room(A.items.find(d => d.id === id).parts); assert.equal(r('ipv4'), 2 ** 32); assert.equal(r('callsign'), 17576); assert.equal(r('arpanet'), 256); assert.equal(size(A.items.find(d => d.id === 'ipv6').parts), 128); assert.equal(many(2 ** 32), '4.3 billion'); assert.equal(many(2 ** 128), '3.4 × 10³⁸'); assert.equal(many(17576), '17,576'); for (const d of A.items) for (const p of d.parts) assert.equal(!!d.open, p.of == null, d.id); });
test('the tip reads a header as the drawing shows it', () => {
  assert.equal(reading(head.icmp), 'Type is 0000 1000. The high pin is worth 8, so the value is 8.'); assert.equal(groups(of('vlan', 'VLAN number')), '0000 0010 1010'); assert.equal(groups(of('vlan', 'Priority')), '101');
  for (const h of H.items) { const g = Object.fromEntries(guide(h)); assert.ok(g.Order && g.Values && !/undefined|NaN/.test(Object.values(g).join()), h.id); assert.equal(!!g.Exception, ['wifi', 'wireguard'].includes(h.id), h.id); for (const n of h.low ?? []) of(h.id, n); if (h.id !== 'wifi') assert.ok(g.Here, h.id); }
});
test('each header has its place in a packet, as the example packets have it', () => {
  assert.ok(H.refs[H.order]); for (const h of H.items) { const { in: at, named, next } = h.nest; if (at.length) assert.deepEqual(at.slice(0, -1), head[at.at(-1)].nest.in, h.id); for (const t of [named, next]) assert.ok(words(t) <= 30 && /\.$/.test(t), h.id); }
  for (const p of H.packets) p.parts.forEach(([id], i) => { const before = p.parts[i - 1]?.[0]; if (!['wireguard', 'vxlan'].includes(before)) assert.equal(before, head[id].nest.in.at(-1), `${p.id}: ${id}`); });
});
test('the byte viewer shows the same bytes in each form', () => {
  const say = m => dump('0800f7f74750', m).map(r => r.map(b => b.cells.map(c => c.text).join('')).join(' ')); assert.deepEqual(say('hex'), ['08 00 f7 f7', '47 50']); assert.deepEqual(say('dec'), ['8 0 247 247', '71 80']); assert.equal(say('bin')[1], '01000111 01010000'); assert.equal(dump('4750', 'hex')[0].map(b => b.sign).join(''), 'GP');
  for (const h of H.items) for (const m of ['bin', 'hex', 'dec']) { let at = 0; for (const c of dump(h.hex, m).flat().flatMap(b => b.cells)) { assert.equal(c.bit, at); at += c.bits; } assert.equal(at, h.hex.length * 4, h.id); }
});
