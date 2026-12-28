// The meter of a tour that follows one message: what carries it, how far it has come, and the least time that this can take.
/** What carries the message at a stop: the words, and the line that stands for it on the track (x from 0 to 1, answer from -1 to 1). */
export const CARRIERS = {
  charge: { name: 'electric charge in a chip', line: x => (Math.floor(x * 4) % 2 ? 1 : -1) },
  current: { name: 'electric current', line: x => (Math.floor(x * 6) % 2 ? .5 : -.5) },
  radio: { name: 'radio waves', line: x => Math.sin(x * Math.PI * 6) },
  light: { name: 'light in glass', line: () => 0 },
  magnet: { name: 'magnetic marks on a disk', line: x => 1 - 2 * Math.abs((x * 2) % 2 - 1) },
};
const LIGHT = 299792.458 /* km in a second */, GLASS = .667; // the share of light speed in glass fiber, as on the page of the undersea fiber cable
/** The state at stop i of a list of stops [door, text, { by, km }]. km: the way from the stop before. Answers null when a tour has no meter. */
export function trip(stops, i) {
  if (!stops[i]?.[2]) return null; let km = 0, ms = 0;
  for (const [, , leg] of stops.slice(0, i + 1)) { km += leg.km; ms += leg.km / (LIGHT * (leg.by === 'radio' ? 1 : GLASS)) * 1000; }
  return { by: CARRIERS[stops[i][2].by].name, km, ms };
}
/** 0.01 km is 10 m, and 6,919 km is about 6,920 km: no more digits than the example knows. */
export const long = km => (km < 1 ? `${Math.round(km * 1000)} m` : `${(km < 100 ? Math.round(km) : Math.round(km / 10) * 10).toLocaleString('en')} km`);
export const brief = ms => (!ms ? '0 ms' : ms < .001 ? `${+(ms * 1e6).toPrecision(1)} ns` : ms < 1 ? `${+ms.toPrecision(1)} ms` : `${Math.round(ms)} ms`);
/** The track: one piece for each stop, w wide and 2 * h high, as points of a line. */
export const pieces = (stops, w, h) => stops.map(([, , { by }], i) => Array.from({ length: 49 }, (_, k) => [+(w * (i + k / 48)).toFixed(1), +(h - .8 * h * CARRIERS[by].line(Math.min(.999, k / 48))).toFixed(1)]));
