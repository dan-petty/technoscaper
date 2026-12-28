// One radio link over real ground: does the signal arrive, and what is in the way? No dependency, so the tests can use it. All in meters, dB and Hz.
import { loss } from './reach.js';
import { rain } from './spectrum.js';
/** The loss at the edge of an obstacle. ITU-R P.526-16, equation 31. v: how far the edge stands into the wave; 0 is exactly on the line. */
export const edge = v => (v > -.78 ? 6.9 + 20 * Math.log10(Math.sqrt((v - .1) ** 2 + 1) + v - .1) : 0);
const EARTH = 8.5e6; // the radius of the Earth, made a third larger, because the air bends the wave down
/** The loss over the ground between two antennas. ITU-R P.526-16, 4.5.1, the method of Bullington: all hills together count as one edge. hs: the heights of the ground at equal steps, a and b: the heights of the two antennas above the sea, d: the distance.
 *  Answers { db, at, over }: the loss, the point that stands most in the way (0 to 1), and how far it stands above the straight line. */
export function ground(hs, a, b, d, hz) {
  const n = hs.length - 1, wave = 299792458 / hz, line = (b - a) / d; if (n < 2) return { db: 0, at: .5, over: -Infinity };
  let up = -Infinity, back = -Infinity, most = -Infinity, over = -Infinity, at = .5;
  for (let i = 1; i < n; i++) {
    const x = d * i / n, y = d - x, h = hs[i] + x * y / (2 * EARTH); up = Math.max(up, (h - a) / x); back = Math.max(back, (h - b) / y);
    const stands = h - (a * y + b * x) / d; most = Math.max(most, stands * Math.sqrt(2 * d / (wave * x * y))); if (stands > over) { over = stands; at = i / n; }
  }
  let v = most; if (up >= line) { const x = (b - a + back * d) / (up + back); v = (a + up * x - (a * (d - x) + b * x) / d) * Math.sqrt(2 * d / (wave * x * (d - x))); }
  const one = edge(v), k = one + (1 - Math.exp(-one / 6)) * (10 + .02 * d / 1000); return { db: k, at, over };
}
/** The tops of the ground and the houses as a grid. size: the edge in meters, step: of a cell, land(x, z): the height of the ground, houses: [{ p: [x, z, ...], h }]. (0, 0) is the middle. */
export function surface(size, step, land, houses) {
  const nx = Math.ceil(size[0] / step), nz = Math.ceil(size[1] / step), W = size[0] / 2, D = size[1] / 2, low = new Float32Array(nx * nz), top = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) top[j * nx + i] = low[j * nx + i] = land((i + .5) * step - W, (j + .5) * step - D);
  for (const { p, h } of houses) {
    let z0 = Infinity, z1 = -Infinity, base = -Infinity; for (let i = 0; i < p.length; i += 2) { z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); base = Math.max(base, land(p[i], p[i + 1])); }
    for (let j = Math.max(0, Math.ceil((z0 + D) / step - .5)); j < nz && (j + .5) * step - D <= z1; j++) {
      const z = (j + .5) * step - D, cuts = []; for (let i = 0, k = p.length - 2; i < p.length; k = i, i += 2) if ((p[i + 1] > z) !== (p[k + 1] > z)) cuts.push((p[k] - p[i]) * (z - p[i + 1]) / (p[k + 1] - p[i + 1]) + p[i]);
      cuts.sort((a, b) => a - b); for (let c = 0; c + 1 < cuts.length; c += 2) for (let i = Math.max(0, Math.ceil((cuts[c] + W) / step - .5)); i < nx && (i + .5) * step - W <= cuts[c + 1]; i++) top[j * nx + i] = Math.max(top[j * nx + i], base + h);
    }
  }
  const cell = (x, z) => Math.min(nz - 1, Math.max(0, Math.floor((z + D) / step))) * nx + Math.min(nx - 1, Math.max(0, Math.floor((x + W) / step)));
  return { nx, nz, step, W, D, at: (x, z) => top[cell(x, z)], land: (x, z) => low[cell(x, z)] };
}
/** One link. from, to: { x, z, y: the height of the antenna above the sea }. radio: { dbm, gain, hz, steps: [{ dbm, bps, less: dB that this step sends weaker }], from fast to slow }. wet: heavy rain.
 *  Answers { d, dbm, step, ground, rain }. step: the fastest one that works, or null. */
export function link(s, from, to, radio, wet) {
  const flat = Math.hypot(to.x - from.x, to.z - from.z), d = Math.max(1, Math.hypot(flat, to.y - from.y)), n = Math.max(2, Math.ceil(flat / s.step)), hs = Array.from({ length: n + 1 }, (_, i) => s.at(from.x + (to.x - from.x) * i / n, from.z + (to.z - from.z) * i / n)), g = ground(hs, from.y, to.y, Math.max(1, flat), radio.hz), r = wet ? (rain(radio.hz) || 0) * d / 1000 : 0, dbm = radio.dbm + (radio.gain || 0) - loss(d, radio.hz) - g.db - r;
  return { d, dbm, ground: g, rain: r, step: radio.steps.find(x => dbm - (x.less || 0) >= x.dbm) || null };
}
/** What a place needs, and the first reason why a radio does not give it: one of kind, battery, signal, speed; null: it works. */
export function fails(need, radio, l) {
  if (need.battery && !radio.battery) return 'battery'; if (need.moves && radio.aimed) return 'aimed'; if (radio.steps[0].bps < need.bps) return 'slow'; if (!l.step) return l.ground.db > 6 ? 'blocked' : 'far'; return l.step.bps < need.bps ? 'weak' : null;
}
