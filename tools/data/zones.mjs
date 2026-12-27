// Writes data/you.json: a place for each time zone, and the network numbers (ASN) of the backbones on the map: node tools/data/zones.mjs
// The places come from the time zone database of IANA (public domain). The numbers were checked with the holder names at RIPEstat on 2026-12-27.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const FROM = 'https://data.iana.org/time-zones/tzdb/', ASN = { lumen: [3356, 209, 3549], zayo: [6461], cogent: [174], arelion: [1299], 'hurricane-electric': [6939], eunetworks: [13237], colt: [8220], 'telstra-aura': [1221], 'vocus-australia': [4826], 'liquid-one-africa': [30844], 'china-8x8': [4134], 'egypt-crossings': [8452], 'ttk-eurasia-highway': [20485], geant: [20965, 21320], nordunet: [2603], janet: [786], 'x-win': [680], renater: [2200], garr: [137], sinet6: [2907], kreonet: [17579], cernet2: [23910, 23911], nkn: [55824], sanren: [2018], ubuntunet: [36944], esnet6: [293], internet2: [11537], calren: [2152, 2153], canarie: [6509], 'redclara-land': [27750], 'rnp-ipe': [1916], reuna: [11340], aarnet: [7575], reannz: [38018, 38022] };
/** "+404251" is 40 degrees, 42 minutes and 51 seconds. */
export const degrees = s => { const [, sign, d, m, sec] = s.match(/^([+-])(\d{2,3})(\d\d)(\d\d)?$/); return Math.round((sign === '-' ? -1 : 1) * (+d + m / 60 + (sec || 0) / 3600) * 100) / 100; };
/** { zone: [lat, lon] } from zone.tab and zone1970.tab, with the old names of the file "backward". */
export function zones(tabs, backward) {
  const out = {}; for (const row of tabs.join('\n').split('\n')) if (row && row[0] !== '#') { const [, at, name] = row.split('\t'), [, lat, lon] = at.match(/^([+-]\d+)([+-]\d+)$/); out[name] ??= [degrees(lat), degrees(lon)]; }
  for (let i = 0; i < 3; i++) for (const row of backward.split('\n')) { const m = row.match(/^Link\s+(\S+)\s+(\S+)/); if (m && out[m[1]]) out[m[2]] ??= out[m[1]]; } return Object.fromEntries(Object.entries(out).filter(([n]) => n.includes('/')).sort(([a], [b]) => (a < b ? -1 : 1)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const get = f => fetch(FROM + f).then(r => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.text(); }), [a, b, old] = await Promise.all(['zone.tab', 'zone1970.tab', 'backward'].map(get)), z = zones([a, b], old);
  fs.writeFileSync(new URL('../../data/you.json', import.meta.url), `{\n "attribution": [{ "what": "Places of the time zones", "text": "IANA Time Zone Database", "licence": "Public domain", "url": "https://www.iana.org/time-zones" }, { "what": "Your address and its network, on request", "text": "RIPEstat, RIPE NCC", "url": "https://stat.ripe.net/" }],\n "asn": ${JSON.stringify(ASN)},\n "zones": ${JSON.stringify(z)}\n}\n`); console.log(Object.keys(z).length, 'time zones');
}
