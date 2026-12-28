// Where a technology or a machine is on the globe: the places of its story, the sites that do this work today, and the companies that use it.
import { ABOUT, APART, go } from './doors.js';
/** The kind of site of data/hubs.json that is this technology at work. */
export const SITES = {
  'internet-exchange': 'ix', 'submarine-fiber-cable': 'landing', 'sdm-submarine-cable': 'landing', 'hyperscale-hall': 'dc', 'public-cloud': 'cloud', dns: 'root', 'wafer-fab': 'fab', 'euv-lithography': 'fab',
  supercomputer: 'super', 'gpu-server': 'ai', 'ai-rack': 'ai', 'large-language-model': 'ai', 'geostationary-relay': 'teleport', vsat: 'teleport', 'reusable-rocket': 'launch', 'atomic-clock': 'time', ntp: 'time',
};
const MOST = 8, RAD = Math.PI / 180, spot = p => Number.isFinite(p?.lat) && Number.isFinite(p?.lon);
export const isWhere = arg => /^(tech|part)-./.test(arg);
/** What the address names: { tech, part }, ids or undefined. A machine also has the places of its technology. */
export const asked = arg => { const id = arg.slice(5); return arg.startsWith('part-') ? { part: id, tech: ABOUT[id] } : { tech: id, part: APART[id] }; };
const waysOf = ({ tech, part }, ways, kind) => [...new Map([...(ways.tech[tech]?.[kind] || []), ...(ways.machines[part]?.[kind] || [])].map(w => [w[0].split('-')[0] /* one entry for a company */, w])).values()];
/** Does the globe have anything for it? tech: the item of the library, if there is one. */
export const hasPlaces = (arg, tech, ways) => { const a = asked(arg); return !!(tech?.places?.some(spot) || SITES[a.tech] || waysOf(a, ways, 'companies').length || waysOf(a, ways, 'places').length); };
/** Kilometers between two places. */
export const far = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b.lat - a.lat) * RAD / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2));
/** The most important sites that do not stand close together. */
const best = list => { const out = []; for (const h of [...list].sort((a, b) => a.tier - b.tier || (b.n || 0) - (a.n || 0))) if (out.length < MOST && out.every(o => far(o, h) > 700)) out.push(h); return out; };
/**
 * The places in groups: [{ id, name, list: [{ name, lat, lon, year, text, door, site }], all }]. The story runs forward in time. all: { id, n } of the map layer with all sites of the kind.
 * techs: the library. hubs, kinds: of data/hubs.json. companies: the list of data/companies/index.json. slabs: data/places/index.json. ways: data/ways.json.
 */
export function placesOf(arg, { techs, hubs, kinds, companies, slabs, ways }) {
  const a = asked(arg), t = techs.get(a.tech), kind = kinds.find(k => k.id === SITES[a.tech]), sites = kind ? hubs.filter(h => h.kind === kind.id) : [];
  return [
    { id: 'story', name: 'In its story', list: (t?.places || []).filter(spot).map(p => ({ name: p.name, lat: p.lat, lon: p.lon, year: p.year, text: p.why })).sort((x, y) => when(x) - when(y)) },
    { id: 'site', name: 'At work today', list: best(sites).map(h => ({ name: h.name, lat: h.lat, lon: h.lon, text: h.name.includes(h.city) ? kind.name : `${kind.name}, ${h.city}`, site: h })), ...(kind && { all: { id: kind.id, n: sites.length, name: kind.name } }) },
    { id: 'slab', name: 'Places to open', list: waysOf(a, ways, 'places').map(([door, name]) => ({ ...slabs.find(p => p.id === (go(door).arg || 'marseille')), name, door })).filter(spot).map(p => ({ name: p.name, lat: p.lat, lon: p.lon, text: p.why, door: p.door })) },
    { id: 'firm', name: 'At a company', list: waysOf(a, ways, 'companies').map(([door, name]) => { const c = companies.find(c => c.id === go(door).arg.split('-')[0]); return { ...c, door, text: name.slice(name.indexOf(': ') + 2) }; }).filter(spot).map(c => ({ name: c.name, lat: c.lat, lon: c.lon, city: c.city, text: c.text, door: c.door })) },
  ].filter(g => g.list.length);
}
/** The year of a place, or the year that its text names. A place without one comes last. */
function when(p) { return p.year || +(/\b1[89]\d\d\b|\b20\d\d\b/.exec(p.text)?.[0] || 9999); }
/** The place that has most of the others on its side of the Earth. Places of the story count more. */
export const middle = groups => { const all = groups.flatMap(g => g.list.map(p => ({ p, w: g.id === 'story' ? 3 : 1 }))), score = q => all.reduce((s, { p, w }) => s + w * Math.max(0, 1 - far(p, q) / 8000), 0); return all.reduce((m, x) => (m && score(m) >= score(x.p) ? m : x.p), null); };
