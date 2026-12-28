// The bits of a packet header: a real example in hexadecimal digits, cut into its fields.
/** The fields of a header with the place of their first bit and their value. */
export function fields({ hex, fields: list }) {
  const all = [...hex].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join(''); let at = 0;
  return list.map(f => { const bits = all.slice(at, at + f.bits), from = at; at += f.bits; return { ...f, from, raw: bits, value: BigInt(`0b${bits || 0}`) }; });
}
/** The pieces of a field on rows of 32 bits: [{ row, rows, from, bits }]. Full rows that follow each other are one piece. */
export function pieces({ from, bits }, wide = 32) {
  const out = []; let at = from, left = bits;
  while (left > 0) { const x = at % wide, n = x ? Math.min(left, wide - x) : left >= wide ? left - left % wide : left, rows = Math.ceil(n / wide); out.push({ row: Math.floor(at / wide), rows, from: x, bits: Math.min(n, wide) }); at += n; left -= n; }
  return out;
}
const bytes = f => f.raw.match(/.{8}/g).map(b => parseInt(b, 2)), pair = b => b.toString(16).padStart(2, '0'), count = v => v.toLocaleString('en-US');
/** An IPv6 address in its short form: the longest run of zeros becomes two colons (RFC 5952). */
export function ip6(b) {
  const w = Array.from({ length: 8 }, (_, i) => (b[2 * i] << 8 | b[2 * i + 1]).toString(16)); let best = [0, 0];
  for (let i = 0; i < 8; i++) { let n = 0; while (w[i + n] === '0') n++; if (n > best[1]) best = [i, n]; } if (best[1] < 2) return w.join(':');
  return `${w.slice(0, best[0]).join(':')}::${w.slice(best[0] + best[1]).join(':')}`;
}
const SHOW = {
  dec: f => count(f.value), hex: f => `0x${f.value.toString(16).padStart(Math.ceil(f.bits / 4), '0')}`, bits: f => f.raw, mac: f => bytes(f).map(pair).join(':'), ip4: f => bytes(f).join('.'), ip6: f => ip6(bytes(f)),
  le: f => count(bytes(f).reduceRight((v, b) => v << 8n | BigInt(b), 0n)), s8: f => `${Number(f.value) - 256 * (f.value > 127n)}`, fix16: f => `${Number(f.value) / 65536}`, ascii: f => bytes(f).filter(b => b > 31).map(b => String.fromCharCode(b)).join(''),
  ntp: f => new Date(Number(f.value >> 32n) * 1e3 - 2208988800e3 + Math.round(Number(f.value & 0xffffffffn) / 2 ** 32 * 1e3)).toISOString().slice(11, 23), code: f => `${f.value >> 5n}.${String(f.value & 31n).padStart(2, '0')}`,
};
/** The value of a field as people write it. */
export const text = f => SHOW[f.show](f);
/** The checksum of IP, TCP and UDP (RFC 1071): the ones' complement of the sum of all 16-bit words. */
export function checksum(list) { let s = 0; for (let i = 0; i < list.length; i += 2) s += list[i] << 8 | (list[i + 1] ?? 0); while (s >> 16) s = (s & 0xffff) + (s >> 16); return 0xffff - s; }
/** A number of possible addresses in words: 4.3 billion, 3.4 x 10^38. */
export function many(n) {
  if (n < 1e6) return count(Math.round(n)); const w = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']].find(([k]) => n >= k); if (n < 1e15) return `${+(n / w[0]).toPrecision(2)} ${w[1]}`;
  const e = Math.floor(Math.log10(n)), up = [...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''); return `${(n / 10 ** e).toFixed(1)} × 10${up}`;
}
/** How many different addresses the parts of an address allow, and the same as a number of bits. */
export const room = parts => parts.reduce((n, p) => n * p.of ** p.n, 1), size = parts => Math.log2(room(parts));
