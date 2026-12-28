// How strong a radio signal arrives. In free space the power spreads over a growing sphere, so ten times the distance leaves a hundredth of it.
/** The loss in dB over a distance m in meters at a frequency hz. */
export const loss = (m, hz) => 20 * Math.log10(4 * Math.PI * m * hz / 299792458);
/** What a plain antenna receives, in dBm. radio: { dbm: the power that goes out, hz }. */
export const level = (radio, m) => radio.dbm - loss(m, radio.hz);
export const FULL = 5, STEP = 10; // bars, and dB for each bar
/** The bars for a level: one for each 10 dB above the floor of this radio. */
export const bars = (dbm, floor) => Math.max(0, Math.min(FULL, Math.ceil((dbm - floor) / STEP)));
/** Power in words, from a tenth of a billionth of a billionth of a watt up. */
export function watts(dbm) { const w = 10 ** (dbm / 10 - 3), [k, name] = [[1, 'W'], [1e-3, 'mW'], [1e-6, '\u00b5W'], [1e-9, 'nW'], [1e-12, 'pW'], [1e-15, 'fW'], [1e-18, 'aW']].find(([k]) => w >= k) || [1e-18, 'aW'], v = w / k; return `${+v.toPrecision(2)} ${name}`; }
export const far = m => (m >= 1000 ? `${(m / 1000).toLocaleString('en-US')} km` : m < 1 ? `${Math.round(m * 100)} cm` : `${m} m`);
