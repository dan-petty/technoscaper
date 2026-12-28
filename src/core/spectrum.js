// The radio spectrum in numbers: how much noise a city makes, and how much a signal loses in rain, by frequency. No dependency, so the tests can use it.
/** The noise of machines in a city, in dB above the noise of a receiver at room temperature. ITU-R P.372, Table 1; from 0.3 to 250 MHz. */
export const noise = hz => (hz >= 3e5 && hz <= 2.5e8 ? 76.8 - 27.7 * Math.log10(hz / 1e6) : null);
// ITU-R P.838-3, Tables 1 to 4: [a, b, c] of each curve, then m and c of the straight line under them.
const K = { h: [[[-5.33980, -.10008, 1.13098], [-.35351, 1.26970, .45400], [-.23789, .86036, .15354], [-.94158, .64552, .16817]], -.18961, .71147], v: [[[-3.80595, .56934, .81061], [-3.44965, -.22911, .51059], [-.39902, .73042, .11899], [.50167, 1.07319, .27195]], -.16398, .63297] };
const A = { h: [[[-.14318, 1.82442, -.55187], [.29591, .77564, .19822], [.32177, .63773, .13164], [-5.37610, -.96230, 1.47828], [16.1721, -3.29980, 3.43990]], .67849, -1.95537], v: [[[-.07771, 2.33840, -.76284], [.56727, .95545, .54039], [-.20238, 1.14520, .26809], [-48.2991, .791669, .116226], [48.5833, .791459, .116479]], -.053739, .83433] };
const curve = ([list, m, c], g) => list.reduce((s, [a, b, w]) => s + a * Math.exp(-(((g - b) / w) ** 2)), m * g + c);
/** k and alpha for a frequency. way: h or v, how the wave swings. */
export const rainOf = (hz, way) => { const g = Math.log10(hz / 1e9); return { k: 10 ** curve(K[way], g), alpha: curve(A[way], g) }; };
export const HEAVY = 25; // mm of rain in an hour
/** The loss in dB on each kilometer of rain, the middle of the two ways to swing. From 1 GHz up. */
export const rain = (hz, mm = HEAVY) => (hz >= 1e9 ? ['h', 'v'].reduce((s, w) => { const { k, alpha } = rainOf(hz, w); return s + k * mm ** alpha / 2; }, 0) : null);

/** The axis: from 0.3 MHz to 100 GHz. Most radios are between 300 MHz and 10 GHz, so this part is drawn wider: [from, width of a step to ten times the frequency]. along gives the place from 0 to 1. */
export const LOW = 3e5, HIGH = 1e11, PARTS = [[LOW, 2.1], [3e7, 2.8], [3e8, 8.6], [1e10, 3.4]], middle = d => Math.sqrt(d.lowHz * d.highHz);
const far = hz => PARTS.reduce((s, [a, w], i) => s + w * Math.log10(Math.min(Math.max(hz, a), PARTS[i + 1]?.[0] ?? HIGH) / a), 0);
export const along = hz => far(hz) / far(HIGH);
const STEPS = 10; /* cells for ten times the frequency, where a formula gives the value */ const grid = f => { const out = []; for (let i = Math.floor(Math.log10(LOW) * STEPS); i < Math.log10(HIGH) * STEPS - 1e-9; i++) { const lowHz = Math.max(LOW, 10 ** (i / STEPS)), highHz = Math.min(HIGH, 10 ** ((i + 1) / STEPS)); if (highHz / lowHz > 1.0001) out.push({ lowHz, highHz, value: f(Math.sqrt(lowHz * highHz)) }); } return out; };
/** The cells of a layer without gaps: { lowHz, highHz, value: number or null, name }. */
export function cells(id, use) {
  if (id === 'noise') return grid(noise); if (id === 'rain') return grid(rain);
  const out = []; let at = LOW; for (const u of use) { if (u.lowHz > at) out.push({ lowHz: at, highHz: u.lowHz, value: null }); out.push({ ...u, value: u.percent }); at = u.highHz; } if (at < HIGH) out.push({ lowHz: at, highHz: HIGH, value: null }); return out;
}
/** The measured use at the middle of a radio, or null. */
export const useAt = (d, use) => use.find(u => middle(d) >= u.lowHz && middle(d) < u.highHz) || null;
/** The others whose band meets the band of a radio. */
export const shares = (d, items) => items.filter(x => x !== d && x.lowHz < d.highHz && x.highHz > d.lowHz);
/** A frequency in words. */
export const hertz = hz => { const [k, u] = [[1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz']].find(([k]) => hz >= k * .9999) || [1, 'Hz']; return `${(+(hz / k).toPrecision(5)).toLocaleString('en-US', { maximumFractionDigits: 4 })} ${u}`; };
export const span = d => { const [a, b] = [hertz(d.lowHz), hertz(d.highHz)], [n, u] = a.split(' '); return b.endsWith(` ${u}`) ? `${n} to ${b}` : `${a} to ${b}`; };
/** A row on the floor for each radio, spread over n rows: the next radio goes to the row that has been free for the longest way, so neighbors stand far apart. at: the places along the axis, from low to high. */
export function rowsFor(at, n) { const last = Array.from({ length: n }, (_, i) => -1e9 - i); return at.map(x => { const r = last.indexOf(Math.min(...last)); last[r] = x; return r; }); }
