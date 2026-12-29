// The layer "Through the years" of the globe: what is new in each year. No dependency, so the tests can use it.
/** The first year of the slider, with the first technology, and the year that the layer opens with. */
export const FIRST = 1794, START = 1969;
/** years, years-1866: { year }, or null for any other address. */
export const yearsArg = arg => { const m = /^years(?:-(\d{4}))?$/.exec(arg || ''); return m && { year: m[1] ? +m[1] : START }; };
/** All that has a year, from the first to the last: { year, kind: 'tech', 'site', 'cable' or 'net', id, name, why, item }. A technology has one entry for each dated place, with lat and lon. begins: its first entry. ends: it leaves service. */
export function happenings({ techs, hubs, cables, networks }) {
  const tech = t => { const own = (t.places || []).filter(p => p.year).map(p => ({ year: p.year, kind: 'tech', id: t.id, name: t.name, why: p.why, place: p.name, lat: p.lat, lon: p.lon, item: t })); if (!own.some(e => e.year <= t.from)) own.push({ year: t.from, kind: 'tech', id: t.id, name: t.name, item: t }); own.sort((a, b) => a.year - b.year)[0].begins = true; return own; };
  return [...techs.flatMap(tech), ...networks.filter(n => n.kind === 'historic').map(n => ({ year: n.from, kind: 'net', id: n.id, name: n.name, item: n })),
    ...cables.flatMap(c => [{ year: c.year, kind: 'cable', id: c.name, name: c.name, item: c }, ...(c.end ? [{ year: c.end, kind: 'cable', id: c.name, name: c.name, ends: true, item: c }] : [])]),
    ...hubs.filter(h => h.since).map(h => ({ year: h.since, kind: 'site', id: h.id, name: h.name, lat: h.lat, lon: h.lon, item: h }))].sort((a, b) => a.year - b.year);
}
/** The years with something new. What is older than the first one stands there from the start. */
export const stops = all => [...new Set([FIRST, ...all.map(e => e.year)])].filter(y => y >= FIRST).sort((a, b) => a - b);
/** The last stop that is not after a year. */
export const near = (stops, year) => stops.filter(y => y <= year).at(-1) ?? stops[0];
/** The historic networks of a year. A map of one single year stays until the next map of the same network, or until the network ends. ends: { name before the year in the id: last year }. */
export function standing(networks, year, ends = {}) {
  const base = n => n.id.replace(/-\d{4}$/, ''), old = networks.filter(n => n.kind === 'historic');
  return old.filter(n => { if (n.from > year) return false; if (n.from !== n.to) return n.to >= year; const next = old.filter(m => base(m) === base(n) && m.from > n.from).map(m => m.from); return next.length ? year < Math.min(...next) : year <= (ends[base(n)] ?? n.to); });
}
/** Is it new in its year? A cable that leaves is not, and a later event of a technology is not. */
export const isNew = e => !e.ends && (e.kind !== 'tech' || !!e.begins);
/** How much is new in each decade: [{ from, n }]. */
export function decades(all) {
  const some = all.filter(e => e.year >= FIRST && isNew(e)), at = y => Math.floor(y / 10) * 10, last = at(some.at(-1).year);
  return Array.from({ length: (last - at(FIRST)) / 10 + 1 }, (_, i) => { const from = at(FIRST) + 10 * i; return { from, n: some.filter(e => at(e.year) === from).length }; });
}
/** The years in which a technology began or was used for the last time. */
export const turns = techs => [...new Set(techs.flatMap(t => [t.from, ...(t.to ? [t.to] : [])]))].sort((a, b) => a - b);
/** What a technology is in a year: it comes 'later', it is in 'use', or it is 'gone'. */
export const stage = (t, year) => (t.from > year ? 'later' : t.to && t.to < year ? 'gone' : 'use');
