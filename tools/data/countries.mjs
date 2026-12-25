// Writes data/earth/countries.json: the shape, the short name and a middle point of each country and territory, for the heat maps.
// Source: Natural Earth 1:50m "Admin 0 countries", public domain, https://www.naturalearthdata.com/about/terms-of-use/
//
// Run, in an empty folder outside the project:
//   1. curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
//   2. npm install --ignore-scripts mapshaper@0.8.28          (https://github.com/mbloch/mapshaper, MPL 2.0; the page does not use it)
//   3. node <project>/tools/data/countries.mjs ne_50m_admin_0_countries.geojson node_modules/.bin/mapshaper
//
// What it does: takes the overseas parts of France and the Netherlands that have a code of their own out of their country; joins the
// parts of each code; simplifies all borders together, so that two neighbors keep one shared border without a gap; rounds to .02
// degrees; leaves out islands below 150 km2 of a country that has a larger part. The borders are the de facto borders of Natural Earth,
// with one exception: Crimea is part of Ukraine, as in the resolutions of the United Nations General Assembly (68/262 and later).
// A middle point that lies in the sea, such as between two islands, moves into the largest part of the country. Places without a value
// in all files of data/heat/ get the mark "empty", so run it again after a change of these files.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [source, tool = 'mapshaper', out = fileURLToPath(new URL('../../data/earth/countries.json', import.meta.url))] = process.argv.slice(2);
const KEEP = '17%', GRID = .02, ISLAND = 150, SMALL = 3000; // km2. SMALL: such a place also gets a round plate, because its shape is too small to see
/** Parts of a country with a code of their own: code, country, then west, south, east and north in degrees, and a middle point. */
const PARTS = [['GUF', 'FRA', -55, 2, -51, 6, -53.1, 3.9], ['GLP', 'FRA', -62, 15.8, -61.1, 16.6, -61.55, 16.25], ['MTQ', 'FRA', -61.4, 14.3, -60.7, 15, -61, 14.65], ['REU', 'FRA', 55, -21.5, 56, -20.8, 55.53, -21.13], ['MYT', 'FRA', 44.9, -13.1, 45.4, -12.6, 45.15, -12.82], ['BES', 'NLD', -69, 12, -62.5, 18, -68.27, 12.18]];
/** A part that belongs to another country than in the source: code, code in the source, then west, south, east and north. */
const MOVED = [['UKR', 'RUS', 32, 44, 37, 46.5]]; // Crimea
/** Places without a shape at this scale. */
const POINTS = { GIB: ['Gibraltar', -5.35, 36.14] };
const CODE = { KOS: 'XKX' }, NAME = { BES: 'Caribbean Netherlands', BRN: 'Brunei', CIV: 'Ivory Coast', COD: 'DR Congo', COG: 'Congo', CPV: 'Cape Verde', CZE: 'Czechia', FLK: 'Falkland Islands', FRO: 'Faroe Islands', FSM: 'Micronesia', GLP: 'Guadeloupe', GUF: 'French Guiana', HMD: 'Heard and McDonald Islands', KOR: 'South Korea', LAO: 'Laos', MAC: 'Macau', MTQ: 'Martinique', MYT: 'Mayotte', PRK: 'North Korea', REU: 'R\u00e9union', KAS: '' /* disputed, and no country of its own */, RUS: 'Russia', SGS: 'South Georgia', STP: 'S\u00e3o Tom\u00e9 and Pr\u00edncipe', SWZ: 'Eswatini', VIR: 'U.S. Virgin Islands' };

const geo = JSON.parse(fs.readFileSync(source, 'utf8')), info = new Map(), parts = [];
for (const { properties: p, geometry: g } of geo.features) {
  const own = p.ISO_A3_EH === '-99' ? CODE[p.ADM0_A3] || p.ADM0_A3 : p.ISO_A3_EH; if (!info.has(own) || p.TYPE !== 'Dependency') info.set(own, { name: NAME[own] ?? p.NAME_LONG, at: [p.LABEL_X, p.LABEL_Y] });
  for (const rings of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
    const [x, y] = rings[0][0], cut = PARTS.find(([, of, w, s, e, n]) => of === own && x > w && x < e && y > s && y < n), moved = MOVED.find(([, of, w, s, e, n]) => of === own && rings[0].every(([x, y]) => x > w && x < e && y > s && y < n)), code = cut ? cut[0] : moved ? moved[0] : own; if (cut) info.set(code, { name: NAME[code], at: cut.slice(6) });
    parts.push({ type: 'Feature', properties: { code }, geometry: { type: 'Polygon', coordinates: rings } });
  }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'countries-')), a = path.join(tmp, 'a.json'), b = path.join(tmp, 'b.json'); fs.writeFileSync(a, JSON.stringify({ type: 'FeatureCollection', features: parts }));
execFileSync(tool, [a, '-dissolve', 'code', '-simplify', KEEP, 'weighted', 'keep-shapes', '-clean', 'gap-fill-area=0', '-o', b, `precision=${GRID}`, 'format=geojson'], { stdio: 'inherit' });

const RAD = Math.PI / 180, area = r => { let s = 0; for (let i = 0; i + 3 < r.length; i += 2) s += (r[i + 2] - r[i]) * RAD * (2 + Math.sin(r[i + 1] * RAD) + Math.sin(r[i + 3] * RAD)); return -s * 6371 ** 2 / 2; }; // km2; more than 0 when the ring runs against the clock
const turned = r => r.reduce((o, _, i) => (i % 2 ? o : [r[i], r[i + 1], ...o]), []), round = v => +(Math.round(v / GRID) * GRID).toFixed(2);
/** Is a point on the land of these rings? A hole counts as sea. */
const inside = (rings, [x, y]) => { let on = false; for (const r of rings) for (let i = 0; i + 3 < r.length; i += 2) if (r[i + 1] > y !== r[i + 3] > y && x < (r[i + 2] - r[i]) * (y - r[i + 1]) / (r[i + 3] - r[i + 1]) + r[i]) on = !on; return on; };
/** The point of a shape that is farthest from its border, found on a grid that gets finer. */
function middle(rings) {
  const [out] = rings, xs = out.filter((_, i) => i % 2 === 0), ys = out.filter((_, i) => i % 2), far = ([x, y]) => { let m = Infinity; for (const r of rings) for (let i = 0; i + 3 < r.length; i += 2) { const k = Math.cos(y * RAD), a = (r[i] - x) * k, b = r[i + 1] - y, u = (r[i + 2] - r[i]) * k, v = r[i + 3] - r[i + 1], t = Math.max(0, Math.min(1, -(a * u + b * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(a + t * u, b + t * v)); } return m; };
  let [w, e, s, n] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], best, low = -1; for (let k = 0; k < 4; k++) { const [dx, dy] = [(e - w) / 24, (n - s) / 24]; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const p = [w + i * dx, s + j * dy], d = inside(rings, p) ? far(p) : -1; if (d > low) { low = d; best = p; } } if (!best) break; [w, e, s, n] = [best[0] - dx, best[0] + dx, best[1] - dy, best[1] + dy]; } return best;
}
const heat = fileURLToPath(new URL('../../data/heat/', import.meta.url)), known = new Set(fs.readdirSync(heat).filter(f => f !== 'index.json').flatMap(f => Object.entries(JSON.parse(fs.readFileSync(heat + f, 'utf8')).values).filter(([, v]) => v.some(x => x != null)).map(([c]) => c)));
const countries = {};
for (const { properties: { code }, geometry: g } of JSON.parse(fs.readFileSync(b, 'utf8')).features) {
  const all = (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(rings => rings.map((ring, i) => { const r = ring.flat().map(round).filter((_, k, l) => k < 2 || !(l[k - k % 2] === l[k - k % 2 - 2] && l[k - k % 2 + 1] === l[k - k % 2 - 1])); return area(r) > 0 === !i ? r : turned(r); }).filter(r => r.length > 7)).filter(r => r.length && area(r[0]) > 0).map(rings => ({ rings, km2: area(rings[0]) })).sort((p, q) => q.km2 - p.km2);
  const { name, at } = info.get(code), big = all[0]?.km2 || 0, kept = all.filter(p => p.km2 >= Math.min(big, ISLAND)), sum = all.reduce((s, p) => s + p.km2, 0);
  const own = at.map(v => +v.toFixed(2)), mid = !kept.length || kept.some(p => inside(p.rings, own)) ? own : middle(kept[0].rings).map(v => +v.toFixed(2)); if (mid !== own) console.log(`${code}: the middle point moves from ${own} to ${mid}`);
  countries[code] = { name, at: mid, ...(sum < SMALL && name && { small: 1 }), ...(!known.has(code) && { empty: 1 }), ...(kept.length && { rings: kept.flatMap(p => p.rings) }) };
}
for (const [code, [name, lon, lat]] of Object.entries(POINTS)) countries[code] ??= { name, at: [lon, lat], small: 1 };
const file = { what: 'Countries and territories: name, middle point [lon, lat] and rings of [lon, lat, ...] in degrees. A ring that runs with the clock is a hole in the ring before it. small: too small to see, so the globe shows a round plate. empty: no heat map has a value for this place in any year. An area without a name is disputed and no country of its own.', source: 'Made with Natural Earth. De facto borders, 1:50m, simplified. Changed: Crimea is part of Ukraine.', licence: 'Public domain', url: 'https://www.naturalearthdata.com/about/terms-of-use/', countries: Object.fromEntries(Object.entries(countries).sort(([p], [q]) => (p < q ? -1 : 1))) };
fs.writeFileSync(out, JSON.stringify(file).replace(/("[A-Z]{3}":\{)/g, '\n$1') + '\n'); fs.rmSync(tmp, { recursive: true });
const l = Object.values(countries); console.log(`${l.length} countries, ${l.filter(c => c.small).length} small, ${l.flatMap(c => c.rings || []).reduce((n, r) => n + r.length / 2, 0)} points, ${Math.round(fs.statSync(out).size / 1000)} kB`);
