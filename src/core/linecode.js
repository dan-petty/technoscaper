// How bits look on a wire or in a fiber: a row of symbols for each line code. A drawing repeats the row without a visible joint.
export const CELLS = 32; // symbols in one row; a shader reads four bits for each
const random = seed => { let x = seed; return n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 16) % n; }; };
/** Manchester: a 1 goes up in the middle of the bit, a 0 goes down. Two halves for each bit. */
export const manchester = bits => bits.flatMap(b => (b ? [0, 1] : [1, 0]));
/** MLT-3: a 1 takes the next step of the loop middle, up, middle, down. A 0 stays. */
export const mlt3 = bits => { let k = 0; return bits.map(b => [1, 2, 1, 0][(k += b) % 4]); };
/** Bits for a code whose row must end where it began: `ones` ones, or a multiple of it. */
export function data(n, seed = 7, ones = 1) { const r = random(seed), b = Array.from({ length: n }, () => r(2)); for (let i = 0; b.filter(Boolean).length % ones; i++) b[i] = 1 - b[i]; return b; }
// levels: how many heights a symbol can have. PAM codes mix the data before they send it, so their symbols look like chance: here they are.
const PAM = { nrz: 2, pam3: 3, pam4: 4, pam5: 5, pam16: 16 };
/** One row of a code: { cells: heights from 0 to 15, levels }. Of a carrier (qam16-dp), a cell holds the two parts of a point, 0 to 3 each. */
export function row(id, seed = 7) {
  if (id === 'manchester') return { levels: 2, cells: manchester(data(CELLS / 2, seed)).map(v => v * 15) };
  if (id === 'mlt3') return { levels: 3, cells: mlt3(data(CELLS, seed, 4)).map(v => Math.round(v * 7.5)) };
  const r = random(seed); if (id === 'qam16-dp') return { levels: 4, carrier: true, cells: Array.from({ length: CELLS }, () => r(16)) };
  const n = PAM[id]; if (!n) throw new Error(`no line code ${id}`); return { levels: n, cells: Array.from({ length: CELLS }, () => Math.round(r(n) * 15 / (n - 1))) };
}
/** The row as four numbers of 32 bits, for a shader. */
export const pack = cells => Array.from({ length: 4 }, (_, w) => { let v = 0; for (let i = 0; i < 8; i++) v |= cells[w * 8 + i] << (4 * i); return v >>> 0; });
/** Drawn length of a symbol in pixels. The real ones differ by a factor of 16,000, so a drawing shows only their order. */
export const cell = baud => Math.max(5, 34 - 6.3 * Math.log10(baud / 1e6));
