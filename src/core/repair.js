// How a message survives noise: six ways to send two letters. Each one is the real code, so the reader can break any bit and see what the receiver makes of it.
export const bitsOf = text => [...text].flatMap(c => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number));
/** The letters of the bits; a dot stands for a byte that is no letter, digit or sign. */
export const textOf = bits => Array.from({ length: bits.length / 8 }, (_, i) => { const v = parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2); return v > 32 && v < 127 ? String.fromCharCode(v) : '\u00b7'; }).join('');
const sum = l => l.reduce((a, b) => a ^ b, 0), chunks = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
/** CRC-8 with the polynomial x^8 + x^2 + x + 1, bit by bit. */
export const crc8 = bits => { let r = 0; for (const b of bits) { const top = r >> 7 ^ b; r = r << 1 & 255; if (top) r ^= 7; } return [...r.toString(2).padStart(8, '0')].map(Number); };
const plain = (wide, at) => i => [Math.floor(i / wide), i % wide, at(i)];
/** Hamming (7,4): the places 1, 2 and 4 check the places whose number has this bit. */
const seven = ([a, b, c, d]) => [a ^ b ^ d, a ^ c ^ d, a, b ^ c ^ d, b, c, d], wrong = w => w.reduce((s, v, i) => (v ? s ^ i + 1 : s), 0), DATA = [2, 4, 5, 6];
const hamming = { encode: d => chunks(d, 4).flatMap(seven), decode: code => { const fixed = [], data = chunks(code, 7).flatMap((w, k) => { const s = wrong(w), v = [...w]; if (s) { v[s - 1] ^= 1; fixed.push(k * 7 + s - 1); } return DATA.map(i => v[i]); }); return { data, fixed, alarm: false }; } };
/** encode: the bits that go out, as rows of a table. place: i => [row, column, is it a check bit]. order: the bits in the order in which they are sent. decode: { data, fixed: the bits that the receiver turned back, alarm: it knows that something is wrong }. */
export const WAYS = {
  none: { name: 'No protection', cols: 8, encode: d => [...d], place: plain(8, () => false), decode: c => ({ data: c, fixed: [], alarm: false }) },
  parity: { name: 'Parity bit', cols: 9, encode: d => chunks(d, 8).flatMap(b => [...b, sum(b)]), place: plain(9, i => i % 9 === 8), decode: c => ({ data: chunks(c, 9).flatMap(b => b.slice(0, 8)), fixed: [], alarm: chunks(c, 9).some(b => sum(b)) }) },
  crc: { name: 'Checksum (CRC)', cols: 8, encode: d => [...d, ...crc8(d)], place: plain(8, i => i > 15), decode: c => ({ data: c.slice(0, 16), fixed: [], alarm: crc8(c).some(Boolean) }) },
  thrice: { name: 'Send it three times', cols: 16, encode: d => [...d, ...d, ...d], place: plain(16, i => i > 15), decode: c => { const [a, b, e] = chunks(c, 16), data = a.map((v, i) => +(v + b[i] + e[i] > 1)); return { data, fixed: c.flatMap((v, i) => (v !== data[i % 16] ? [i] : [])), alarm: false }; } },
  hamming: { name: 'Hamming code', cols: 7, ...hamming, place: plain(7, i => !DATA.includes(i % 7)) },
  mixed: { name: 'Hamming code, mixed order', cols: 7, ...hamming, place: plain(7, i => !DATA.includes(i % 7)), order: Array.from({ length: 28 }, (_, i) => i % 4 * 7 + Math.floor(i / 4)) },
};
/** What happens to a message. hits: the numbers of the bits that the noise turned over. Returns { sent, got, data, fixed, alarm, left: wrong bits after the repair }. */
export function trip(way, text, hits) { const w = WAYS[way], d = bitsOf(text), sent = w.encode(d), got = sent.map((v, i) => (hits.has(i) ? v ^ 1 : v)), r = w.decode(got); return { sent, got, ...r, left: r.data.flatMap((v, i) => (v !== d[i] ? [i] : [])) }; }
/** Bits that follow each other on the way: a burst of noise of n bits from place k on. */
export const burst = (way, k, n) => { const w = WAYS[way], all = w.order || w.encode(Array(16).fill(0)).map((_, i) => i); return Array.from({ length: n }, (_, i) => all[(k + i) % all.length]); };
/** The result in one sentence. */
export function says({ got, sent, fixed, alarm, left }) {
  const n = got.filter((v, i) => v !== sent[i]).length, bits = k => (k === 1 ? '1 bit' : `${k} bits`); if (!n) return 'No noise. The message arrives as it was sent.';
  if (alarm) return `The noise hit ${bits(n)}. The receiver sees that something is wrong, but not where. It asks for the message again.`;
  if (!left.length) return fixed.length ? `The noise hit ${bits(n)}. The receiver found the damage and repaired it.` : `The noise hit ${bits(n)}, but none that carries the message. The receiver did not notice.`;
  return fixed.length ? `The noise hit ${bits(n)}. That is too much for this code: the receiver repaired the wrong place, and the message is wrong.` : `The noise hit ${bits(n)}. The receiver notices nothing, and the message is wrong.`;
}
