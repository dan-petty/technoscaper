// A header that a visitor changes bit by bit: what its fields now say, and what a receiver would find wrong with it.
import { fields, text, checksum } from './bits.js';
const bytes = hex => hex.match(/../g)?.map(b => parseInt(b, 16)) ?? [], count = v => v.toLocaleString('en-US');
/** The header with one bit turned over. */
export const flip = (hex, bit) => { const i = bit >> 2; return hex.slice(0, i) + (parseInt(hex[i], 16) ^ 8 >> (bit & 3)).toString(16) + hex.slice(i + 1); };
/** The header with a new value in one field. */
export function put(h, hex, name, value) { const f = fields({ ...h, hex }).find(x => x.name === name), all = [...hex].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join(''); return (all.slice(0, f.from) + BigInt(value).toString(2).padStart(f.bits, '0') + all.slice(f.from + f.bits)).match(/.{4}/g).map(b => parseInt(b, 2).toString(16)).join(''); }
const crc8 = b => { let c = 0; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = c & 128 ? (c << 1 ^ 7) & 255 : c << 1; } return c ^ 0x55; }; // ITU-T I.432
const crc32c = b => { let r = 0xffffffff; for (const x of b) { r ^= x; for (let i = 0; i < 8; i++) r = r & 1 ? r >>> 1 ^ 0x82f63b78 : r >>> 1; } r = (r ^ 0xffffffff) >>> 0; return ((r & 255) << 24 | (r >>> 8 & 255) << 16 | (r >>> 16 & 255) << 8 | r >>> 24) >>> 0; };
/** The right check value. ip: the IPv4 example that carries TCP and UDP here; its addresses are part of their sums. */
export function sum(h, hex, name, ip) {
  const b = [...bytes(put(h, hex, name, 0)), ...bytes(h.rest || '')], pseudo = p => [...bytes(ip.hex).slice(12), 0, p, b.length >> 8, b.length & 255, ...b];
  return { ipv4: () => checksum(b), icmp: () => checksum(b), ospf: () => checksum([...b.slice(0, 16), ...b.slice(24)]), tcp: () => checksum(pseudo(6)), udp: () => checksum(pseudo(17)) || 0xffff, atm: () => crc8(b.slice(0, 4)), sctp: () => crc32c(b) }[h.id]();
}
/** The fields of a changed header. `says` is the meaning of the value, if this page knows it. */
export function meaning(h, hex, rules) {
  const own = rules.headers[h.id] || {}, was = fields(h), now = fields({ ...h, hex }), val = n => now.find(f => f.name === n).value;
  return now.map((f, i) => {
    const old = was[i], t = own.names?.[f.name], table = typeof t === 'string' ? rules.tables[t].of : t, size = /^([\d,]+) bytes$/.exec(old.says || ''), n = size && old.value && Number(size[1].replace(/,/g, '')) / Number(old.value);
    const named = table?.[table.with ? `${val(table.with)}.${f.value}` : f.value], says = f.raw === old.raw && !table?.with ? old.says ?? named : table ? named : n ? `${count(Number(f.value) * n)} bytes` : f.bits === 1 && /^(Yes|No)$/.test(old.says) ? (f.value ? 'Yes' : 'No') : undefined;
    return { ...f, says, changed: f.raw !== old.raw, known: !!table, was: text(old) };
  });
}
const FLAGS = [[['SYN', 'ACK'], 'Agrees to open a connection'], [['SYN'], 'Opens a connection'], [['RST'], 'Breaks the connection off'], [['FIN'], 'Has no more data to send'], [['ACK'], 'Confirms what arrived']];
/** What the header would be: lines [name, text] for the fields that name something and for all that changed. */
export function result(h, list) {
  const out = list.filter(f => f.known || f.changed).map(f => [f.name, `${text(f)}${f.says ? ` (${f.says})` : f.known ? ' (not in the list of this page)' : ''}`]);
  if (h.id === 'tcp') { const on = n => !!list.find(f => f.name === n).value, hit = FLAGS.find(([names]) => names.every(on)); out.unshift(['Flags', hit ? hit[1] : 'None that a connection uses']); }
  return out;
}
/** What is wrong: [{ name, text, fix, sum }]. fix: the value that makes it right again, where it is clear. sum: the check over the bytes does not fit. */
export function faults(h, hex, rules, ip) {
  const own = rules.headers[h.id] || {}, list = meaning(h, hex, rules), out = [], of = n => list.find(f => f.name === n), on = n => !!of(n)?.value, add = (f, t, fix, sum) => out.push({ name: f.name, from: f.from, text: t, fix, ...(sum && { sum }) });
  for (const f of list) {
    const must = own.must?.[f.name], min = own.min?.[f.name], max = own.max?.[f.name], right = must === 'ones' ? (1n << BigInt(f.bits)) - 1n : must;
    if (right != null) { if (f.value !== BigInt(right)) add(f, must === 'ones' ? `All bits of ${f.name} must be 1.` : `${f.name} must be ${text({ ...f, value: BigInt(right), raw: BigInt(right).toString(2).padStart(f.bits, '0') })} here.`, right); }
    else if (min != null && f.value < BigInt(min)) add(f, `${f.name} must be at least ${count(min)}.`);
    else if (max != null && f.value > BigInt(max)) add(f, `${f.name} can be ${count(max)} at most.`);
    else if (/^(Reserved|Unused)/.test(f.name) && f.value) add(f, `The bits of "${f.name}" should be 0.`, 0);
    else if (f.role === 'size' && f.changed && / bytes$/.test(f.says || '')) add(f, `${f.name} no longer fits the example.`, fields(h).find(x => x.from === f.from).value);
  }
  if (h.id === 'tcp' && on('SYN') && on('FIN')) add(of('SYN'), 'SYN opens a connection and FIN ends it. Both at once make no sense.');
  if (h.id === 'ipv4' && on('Do not fragment') && on('More fragments')) add(of('More fragments'), 'The packet must not be cut, but it says that more pieces follow.');
  if (own.sum) { const f = of(own.sum), right = BigInt(sum(h, hex, own.sum, ip)); if (f.value !== right && !(h.id === 'udp' && !f.value)) add(f, `${f.name} must be ${text({ ...f, value: right, raw: right.toString(2).padStart(f.bits, '0') })}. A receiver throws the packet away.`, right, true); }
  return out;
}
/** The bits of a field, counted from its left, that a repair turns over. */
export const turned = (f, fix) => [...BigInt(fix).toString(2).padStart(f.bits, '0')].flatMap((b, i) => (b === f.raw[i] ? [] : [i]));
/** The header with one fault repaired. A repair goes by place, because two fields can have the same name. */
export function repair(h, hex, { from, fix }) { return turned(fields({ ...h, hex }).find(x => x.from === from), fix).reduce((out, i) => flip(out, from + i), hex); }
