// Writes data/orbits.json: the satellites of the globe as circular orbits at one time.
// Run: node tools/data/orbits.mjs [output file]. Node 22.7 or later, no dependencies.
// Source: CelesTrak, from data of USSPACECOM / Space-Track.org. Its rules (https://celestrak.org/usage-policy.php): ask only for data
// that you use, once for each update, as CSV and compressed, and stop at the first answer that is not 200.
// So one reading a day is enough. The hourly site job starts from the reading on the public site, and after a failure it waits six hours.
import { readFile, writeFile } from 'node:fs/promises'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { realpathSync } from 'node:fs';
import { EARTH, MU, later, turned } from '../../src/core/orbit.js';

const HOUR = 36e5, FRESH = 24 * HOUR, WAIT = 6 * HOUR, OLD = 7 * 24 * HOUR, file = fileURLToPath(new URL('../../data/orbits.json', import.meta.url));
const ASK = { GPS: 'GROUP=gps-ops', Galileo: 'GROUP=galileo', Geostationary: 'GROUP=geo', Starlink: 'GROUP=starlink', ISS: 'CATNR=25544', Hubble: 'CATNR=20580' };
const LEAST = { GPS: 20, Galileo: 15, Geostationary: 40, Starlink: 600, ISS: 1, Hubble: 1 }, SAMPLE = 900;

/** The rows of a CSV answer of CelesTrak as orbits at the time `now` (ms): [{ name, ecc, q: [inc, raan, arg, a] }]. */
export function orbits(csv, now) {
  const [head, ...rows] = csv.trim().split(/\r?\n/).map(l => l.split(',')), at = Object.fromEntries(head.map((h, i) => [h, i]));
  for (const k of ['OBJECT_NAME', 'EPOCH', 'MEAN_MOTION', 'ECCENTRICITY', 'INCLINATION', 'RA_OF_ASC_NODE', 'ARG_OF_PERICENTER', 'MEAN_ANOMALY']) if (!(k in at)) throw new Error(`The answer has no column ${k}.`);
  return rows.map(r => {
    const v = k => +r[at[k]], a = Math.cbrt(MU / (v('MEAN_MOTION') * 2 * Math.PI / 86400) ** 2), q = later([v('INCLINATION'), v('RA_OF_ASC_NODE'), v('ARG_OF_PERICENTER') + v('MEAN_ANOMALY'), a], (now - Date.parse(`${r[at.EPOCH]}Z`)) / HOUR);
    return { name: r[at.OBJECT_NAME], ecc: v('ECCENTRICITY'), q };
  }).filter(o => o.q.every(Number.isFinite));
}
/** The satellites at their working height: those in a layer of 10 km that holds at least one in fifty of their inclination. Others are on the way up or down. */
export function working(list) {
  const key = o => Math.round(o.q[0]), layer = o => `${key(o)}:${Math.round(o.q[3] / 10)}`, count = f => list.reduce((m, o) => m.set(f(o), (m.get(f(o)) || 0) + 1), new Map()), all = count(key), here = count(layer);
  return list.filter(o => here.get(layer(o)) >= Math.max(5, all.get(key(o)) / 50));
}
/** So many of a list, spread evenly over its inclinations and planes. */
export const spread = (list, n) => { const by = [...list].sort((a, b) => Math.round(a.q[0]) - Math.round(b.q[0]) || a.q[1] - b.q[1] || a.q[2] - b.q[2]); return by.length <= n ? by : Array.from({ length: n }, (_, i) => by[Math.floor(i * by.length / n)]); };

/** A new reading in the form of the last one. sets: { group name: orbits }. */
export function reading(last, sets, now) {
  const sats = [], turn = v => +(((v % 360) + 360) % 360).toFixed(2);
  const satGroups = last.satGroups.map((g, k) => {
    const all = sets[g.name], round = all.filter(o => o.ecc < .02), pick = g.name === 'Geostationary' ? g.names.map(n => round.find(o => o.name === n)).filter(Boolean) : g.name === 'Starlink' ? spread(working(round), SAMPLE) : round;
    if (pick.length < LEAST[g.name]) throw new Error(`Only ${pick.length} satellites of ${g.name}.`);
    const start = sats.length; for (const { q: [i, raan, arg, a] } of pick) sats.push([k, +i.toFixed(2), turn(raan), turn(arg), +a.toFixed(1)]);
    return { ...g, start, count: pick.length, inCatalogue: all.length, ...(g.names && { names: pick.map(o => o.name) }) };
  });
  return { epoch: new Date(now).toISOString(), gmstDeg: +turned(now).toFixed(4), format: last.format, satGroups, sats };
}
const good = d => d?.satGroups?.length === 6 && d.sats?.length > 600 && Number.isFinite(Date.parse(d.epoch));

/** The reading for the site: the newest that we have, or a new one when that is a day old. say: takes a warning. */
export async function present({ own, site, now = Date.now(), get = fetch, pause = 1000, say = console.log }) {
  let last = own; const warn = t => say(`::warning title=Orbits::${t}`), done = d => { if (now - Date.parse(d.epoch) > OLD) warn(`The orbits are from ${d.epoch}.`); return d; };
  try { const r = await get(`${site}data/orbits.json`, { signal: AbortSignal.timeout(20_000) }); if (r.ok) { const d = await r.json(); if (good(d) && Date.parse(d.epoch) >= Date.parse(own.epoch)) last = d; } else if (r.status !== 404) throw new Error(`HTTP ${r.status}`); }
  catch (e) { warn(`The public site did not give its last reading (${e.message}), so nobody asks CelesTrak now.`); return done(last); } // without it we cannot know when the last question was
  if (now - Date.parse(last.epoch) < FRESH || now - Date.parse(last.tried || 0) < WAIT) return done(last);
  try {
    const sets = {}; for (const [name, ask] of Object.entries(ASK)) { if (Object.keys(sets).length) await new Promise(r => setTimeout(r, pause)); const r = await get(`https://celestrak.org/NORAD/elements/gp.php?${ask}&FORMAT=csv`, { redirect: 'manual', signal: AbortSignal.timeout(60_000), headers: { 'user-agent': 'orbit-snapshot/1.0' } }); if (r.status !== 200) throw new Error(`HTTP ${r.status} for ${name}`); sets[name] = orbits(await r.text(), now); }
    return reading({ ...last, satGroups: last.satGroups.map((g, k) => (g.names ? { ...g, names: own.satGroups[k].names } : g)) }, sets, now);
  } catch (e) { warn(`No new reading of the orbits: ${e.message}. The site keeps the one of ${last.epoch}.`); return done({ ...last, tried: new Date(now).toISOString() }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const page = await readFile(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8'), site = page.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const d = await present({ own: JSON.parse(await readFile(file, 'utf8')), site }); await writeFile(process.argv[2] || file, JSON.stringify(d)); console.log(`Orbits of ${d.epoch}: ${d.satGroups.map(g => `${g.name} ${g.count} of ${g.inCatalogue}`).join(', ')}`);
}
