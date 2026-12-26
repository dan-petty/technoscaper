// How each way to carry a signal looks as a line. The color comes from the style; the form belongs to the medium.
// Pulses move at the real relative speed: PX css pixels a second of the clock of the engine is the speed of light in empty space.
import { Links } from './engine.js';
export const PX = 150; const MORSE = { E: '.', H: '....', L: '.-..', O: '---' };
/** A word as bits: a dot is one cell, a dash three, with one, three and seven cells of silence between marks, letters and words. */
export function morse(word) { const on = []; for (const c of word) { for (const m of MORSE[c]) { on.push(...(m === '.' ? [1] : [1, 1, 1]), 0); } on.push(0, 0); } on.push(0, 0, 0, 0); const bits = [0, 0]; on.forEach((b, i) => { if (b) bits[i >> 5] |= 1 << (i & 31); }); return { bits, n: on.length }; }
const data = (seed, n = 61) => { const bits = [0, 0]; let x = seed; for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; if (x >> 16 & 1) bits[i >> 5] |= 1 << (i & 31); } return { bits, n }; };
// form: [kind, length of one repeat, stroke, speed]. c: fraction of the speed of light in the medium, the same numbers as in data/tech/wired.json (twisted-pair-ethernet, coaxial-cable, optical-fiber, hollow-core-fiber), where the sources are.
export const MEDIA = {
  'telegraph-wire': { name: 'Telegraph wire', role: 'ink', c: null, sub: 'as fast as a hand can key', width: 1.6, code: { ...morse('HELLO'), cell: 5 }, says: 'One wire. The hand of the operator sets the pace. This line spells HELLO in Morse code.' },
  'copper-pair': { name: 'Twisted copper pair', role: 'ink', c: .7, width: 7, form: [2, 26, 1.3], pulse: [110, 10], says: 'Two wires twisted together, so that noise cancels out.' },
  coax: { name: 'Coaxial cable', role: 'ink', c: .834, width: 8, form: [1, 0, 1.3], pulse: [90, 14], says: 'One wire inside a tube. The tube keeps the signal in.' },
  fiber: { name: 'Glass fiber', role: 'fibre', c: .667, width: 2.4, code: { ...data(7), cell: 3 }, says: 'Light in glass: two thirds of the speed of light in space.' },
  'hollow-fiber': { name: 'Hollow-core fiber', role: 'fibre', c: .997, width: 8, form: [1, 0, 1.3], code: { ...data(11), cell: 3 }, says: 'Light in a tube of air: almost half as fast again as in glass.' },
  'radio-hf': { name: 'Shortwave radio', role: 'radio', c: 1, width: 18, form: [3, 46, 1.5], says: 'Short waves that bounce between the sky and the sea.' },
  microwave: { name: 'Microwave relay', role: 'radio', c: 1, width: 13, form: [4, 13, 1.4], says: 'A narrow beam from tower to tower, in a straight line.' },
  troposcatter: { name: 'Troposcatter', role: 'radio', c: 1, width: 30, form: [4, 22, 1.4], alpha: .7, says: 'A strong beam at the horizon. A very small part scatters down to the other side.' },
  'satellite-geo': { name: 'Geostationary satellite', role: 'radio', c: 1, width: 20, form: [4, 34, 1.4], says: 'Up 35,786 km and down again: about a quarter of a second.' },
  'satellite-meo': { name: 'Medium orbit satellites', role: 'radio', c: 1, width: 17, form: [4, 24, 1.4], says: 'About 8,000 km up.' },
  'satellite-leo': { name: 'Low orbit satellites', role: 'radio', c: 1, width: 11, form: [4, 10, 1.3], says: 'About 500 km up, with a new satellite every few minutes.' },
  'laser-link': { name: 'Laser link', role: 'signal', c: 1, width: 1.2, pulse: [34, 9], says: 'Light between satellites, with nothing in the way.' },
  cellular: { name: 'Mobile network', role: 'radio', c: 1, width: 24, form: [4, 9, 1.2], says: 'Radio cells that hand you on as you move.' },
  wifi: { name: 'Wi-Fi', role: 'radio', c: 1, width: 16, form: [4, 8, 1.2], says: 'Everybody listens first, then one speaks.' },
  power: { name: 'Power line', role: 'ink', c: null, sub: 'energy, not data', width: 11, form: [5, 0, 1.5], says: 'Three wires, each a third of a turn behind the last.' },
};
/** Lines in the form of a medium. size: smaller than 1 for a map with many short lines. */
export function medium(paths, id, { size = 1, ...opt } = {}) {
  const m = MEDIA[id], v = (m.c ?? .2) * PX, o = { width: m.width * size, dash: [0, 0], pulse: m.pulse ? [m.pulse[0], m.pulse[1], v, 1] : [0, 0, 0], ...(m.alpha && { alpha: m.alpha }) };
  if (m.form) o.form = [m.form[0], m.form[1] * size, m.form[2] * Math.max(size, .8), v]; if (m.code) o.code = { ...m.code, speed: v }; return new Links(paths, m.role, { ...o, ...opt });
}
