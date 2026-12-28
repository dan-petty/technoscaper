// The game "Find it": questions and points. No dependency, so the tests can use it.
/** Points for a full answer, the price of a wrong part or of the name, and the distances in km for all points and for none. */
export const FULL = 100, PRICE = 30, TRIES = 3, NEAR = 100, FAR = 4000;
/** Numbers from 0 to 1 that follow from a word: the same word always gives the same questions. */
export function dice(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Some things of a list, each only once. */
export function draw(list, n, roll) { const left = [...list], out = []; while (left.length && out.length < n) out.push(left.splice(Math.floor(roll() * left.length), 1)[0]); return out; }
const words = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]{3,}/g) || [], stem = w => w.replace(/(es|s)$/, '').slice(0, 6);
/** Does a text use a word of the name? Then it gives the answer away. */
export const tells = (text, name) => { const said = new Set(words(text).map(stem)); return words(name).some(w => said.has(stem(w))); };
/** The dated places of the technologies that make a question: { tech, title, text, year, name, lat, lon }. */
export const placesOf = techs => techs.flatMap(t => (t.places || []).filter(p => p.year && p.lat != null && !/\bother\b|these cards/.test(p.why) /* it needs the text beside it */ && !tells(`${t.name} ${p.why}`, p.name)).map(p => ({ kind: 'place', tech: t.id, title: t.name, text: p.why, year: p.year, name: p.name, lat: p.lat, lon: p.lon })));
/** The parts of a machine that make a question. notes: its file in data/parts. */
export const partsOf = (id, machine, notes, shut = []) => Object.entries(notes.parts).filter(([name, p]) => !tells(p.why, name) && !shut.includes(name)).map(([name, p]) => ({ kind: 'part', machine: id, title: machine, text: p.why, name, fact: p.fact?.text, ref: notes.refs?.[p.fact?.ref] }));
/** Points for a place: all of them close by, none far away. */
export const byDistance = km => Math.round(FULL * Math.min(1, Math.max(0, (FAR - km) / (FAR - NEAR))));
/** What is left of the points after the wrong clicks and the name. */
export const left = (points, wrong, named) => (wrong >= TRIES ? 0 : Math.max(0, points - PRICE * (wrong + (named ? 1 : 0))));
/** Where a view line meets a globe of radius r around the middle: { lat, lon } or null. from, to: two points of the line, as [x, y, z]. */
export function onGlobe(from, to, r = 1) {
  const d = to.map((v, i) => v - from[i]), a = d.reduce((s, v) => s + v * v, 0), b = d.reduce((s, v, i) => s + v * from[i], 0), c = from.reduce((s, v) => s + v * v, 0) - r * r, D = b * b - a * c; if (D < 0) return null;
  const t = (-b - Math.sqrt(D)) / a, [x, y, z] = d.map((v, i) => from[i] + v * t); return { lat: Math.asin(Math.max(-1, Math.min(1, y / r))) * 180 / Math.PI, lon: Math.atan2(x, z) * 180 / Math.PI };
}
/** A word at the end, for a share of the points. */
export const praise = share => (share >= .85 ? 'Excellent.' : share >= .6 ? 'Well done.' : share >= .3 ? 'A good start.' : 'Now you know more than before.');
