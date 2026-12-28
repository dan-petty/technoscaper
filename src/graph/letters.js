// Plotter lettering: single-stroke text as polylines, for names that lie flat on the drawing.
// The Hershey Fonts were originally created by Dr. A. V. Hershey while working at the U. S. National Bureau of
// Standards. The format of the font data was originally created by James Hurt, Cognition, Inc. Package: hershey (MIT).
import data from 'https://cdn.jsdelivr.net/npm/hershey@2.1.7/src/rowmans.js';
import number from 'https://cdn.jsdelivr.net/npm/hershey@2.1.7/src/characterNumbers.js';

const R = 82, CAP = 21, glyphs = new Map(); // coordinates are letters relative to 'R'; a capital is 21 units high
for (const line of atob(data).split('\n')) {
  if (!line.trim()) continue; const c = [...line].map(x => x.charCodeAt(0) - R), strokes = [[]];
  for (let i = 10; i + 1 < c.length; i += 2) if (line[i] === ' ') strokes.push([]); else strokes.at(-1).push([c[i], 9 - c[i + 1]]);
  glyphs.set(parseInt(line.slice(0, 5)), { left: c[8], right: c[9], strokes });
}
const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, '\'').replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\u00df/g, 'ss');

/** Can this text be lettered? Scripts outside ASCII are not in the font. */
export const letterable = text => [...clean(text)].every(c => glyphs.has(number[c]) || /\s/.test(c));
/** Lines of text as strokes. size: height of a capital. Returns { width, height, strokes: [[[x, y], ...]] } with y up and the last baseline at 0. */
export function letter(text, size = 1) {
  const s = size / CAP, step = size * 1.75, rows = clean(text).split('\n'), strokes = []; let width = 0;
  rows.forEach((row, r) => { let x = 0; const y = (rows.length - 1 - r) * step; for (const c of row) { const g = glyphs.get(number[c]) || glyphs.get(699); for (const p of g.strokes) if (p.length > 1) strokes.push(p.map(([a, b]) => [(x + a - g.left) * s, y + b * s])); x += g.right - g.left + 1; } width = Math.max(width, x * s); });
  return { width, height: size + (rows.length - 1) * step, strokes };
}
/** Break long text at spaces so that no line is much longer than max characters. */
export function wrap(text, max = 22) { return text.split('\n').flatMap(line => { const out = ['']; for (const w of line.split(/\s+/)) { if (out.at(-1) && (out.at(-1) + ' ' + w).length > max) out.push(w); else out[out.length - 1] = (out.at(-1) + ' ' + w).trim(); } return out; }).join('\n'); }

/** The sizes of the lettering on a diagram, in world units: TILE a box, NAME the name of a group, NOTE the name of a line, RIM the room around it. */
export const TILE = 1.16, NAME = .23, NOTE = .19, RIM = .085;
/** The name of a line, in rows. In a drawing that runs down, the rows are shorter. */
export const words = (e, direction) => { const s = e.label && letterable(e.label) ? (e.label.length > 60 ? e.label.slice(0, 59).trimEnd() + '\u2026' : e.label) : ''; return s && wrap(s, /[TB]/.test(direction) ? 10 : 18); };
/** The name of a group, in rows. short: its slab is narrow, so the name stands in two rows that are about as long. */
export const title = (g, short) => { if (!letterable(g.label)) return ''; if (short) for (let n = 8; n < 28; n++) { const s = wrap(g.label, n); if (s.split('\n').length < 3) return s; } return wrap(g.label, 28); };
/** What layout() needs to know about the sizes. ref: the reference diagram, or nothing. */
export const sizes = ref => ({ tile: TILE, ref, label: (e, direction) => { const s = words(e, direction), t = s && letter(s, NOTE); return t ? { width: t.width + 2 * RIM, height: t.height + 2 * RIM } : null; }, title: (g, short) => (letterable(g.label) ? letter(title(g, short), NAME) : { width: 0, height: 0 }) });
