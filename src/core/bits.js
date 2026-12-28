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
/** The bits of a field in the groups of four that the drawing shows. */
export const groups = f => [...f.raw].map((b, i) => (i && !((f.from + i) % 4) ? ` ${b}` : b)).join('');
/** One field of the example, read bit by bit: the short one with the fewest high bits. */
export function reading(h) {
  const low = lows(h), one = f => f.raw.replaceAll('0', '').length, [f] = fields(h).filter(x => /^(dec|hex)$/.test(x.show) && x.bits > 3 && x.value && !low.includes(x.name)).sort((a, b) => (a.bits > 16) - (b.bits > 16) || one(a) - one(b) || a.bits - b.bits);
  if (!f) return null; const worth = [...f.raw].flatMap((b, i) => (b === '1' ? [count(2n ** BigInt(f.bits - 1 - i))] : [])), many = worth.length > 1;
  return `${f.name} is ${groups(f)}. ${many ? `The high pins are worth ${worth.join(' + ')}, and that makes ${count(f.value)}` : `The high pin is worth ${worth[0]}, so the value is ${worth[0]}`}${f.show === 'hex' ? `, or ${text(f)} in hexadecimal digits` : ''}.`;
}
/** The fields that send their smallest byte first. */
export const lows = h => h.low ?? h.fields.filter(f => f.show === 'le').map(f => f.name);
/** How to read the drawing of a header: [[title, text]]. */
export function guide(h) {
  const n = h.hex.length * 4, low = lows(h), and = low.length > 1 ? `${low.slice(0, -1).join(', ')} and ${low.at(-1)}` : low[0], it = reading(h);
  return [
    ['Order', n > 32 ? 'Read it like a page: each row from left to right, then the next row. The bytes travel in this order too.' : 'Read it like a line of text, from left to right. The bytes travel in this order too.'],
    ['Numbers on the edges', `The top edge counts the bits from the left, 0 to ${Math.min(n, 32) - 1}. The left edge counts the bytes. These numbers are places, not values.`],
    ['Values', 'In each field the bit at the left is worth the most, and the last bit is worth 1.'],
    ...(it ? [['Here', it]] : []), ...(low.length ? [['Exception', `${and} ${low.length > 1 ? 'send their' : 'sends its'} smallest byte first. Turn the order of the bytes around, but not the bits in a byte.`]] : []),
  ];
}
/** The example in rows of four bytes for a viewer: each byte as cells of 1, 4 or 8 bits. mode: bin, hex or dec. */
export function dump(hex, mode) {
  const size = { bin: 1, hex: 4, dec: 8 }[mode], bytes = hex.match(/../g).map((x, i) => { const v = parseInt(x, 16), b = v.toString(2).padStart(8, '0'); return { at: i, sign: v > 32 && v < 127 ? String.fromCharCode(v) : '·', cells: Array.from({ length: 8 / size }, (_, k) => ({ bit: i * 8 + k * size, bits: size, text: mode === 'dec' ? `${v}` : parseInt(b.slice(k * size, (k + 1) * size), 2).toString(16) })) }; });
  return Array.from({ length: Math.ceil(bytes.length / 4) }, (_, r) => bytes.slice(r * 4, r * 4 + 4));
}
