// Writes data/search.json: the names that the search box finds, with their addresses: node tools/search.mjs   (a test fails when the file is old)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { catalogue } from '../src/parts/index.js'; import { slugOf } from '../src/core/search.js'; import { PAIRS } from '../src/core/pair.js'; import { MAPS } from '../src/core/heat.js'; import { span } from '../src/core/spectrum.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), json = f => JSON.parse(fs.readFileSync(path.join(root, `${f}.json`), 'utf8')), there = f => fs.existsSync(path.join(root, `${f}.json`)), row = (arg, name, ...more) => { const m = more.flat().filter(Boolean).join(' '); return m ? [arg, name, m] : [arg, name]; };
/** Other names that people use for a thing. */
export const ALSO = {
  'stack:alphabet': ['Google', 'YouTube', 'Android'], 'stack:meta': ['Facebook', 'Instagram', 'WhatsApp'], 'stack:amazon': ['AWS'], 'stack:microsoft': ['Azure', 'Windows'],
  'tech:kubernetes': ['k8s'], 'tech:large-language-model': ['LLM', 'GPT', 'ChatGPT', 'Claude', 'Gemini'], 'tech:relational-database': ['SQL', 'PostgreSQL', 'MySQL'], 'tech:containers': ['Docker'],
  'assembly:phone': ['iPhone'], 'assembly:cray': ['Cray-1'], 'assembly:system360': ['IBM System/360'], 'assembly:ramac': ['IBM 350', 'RAMAC'],
};
export async function lists() {
  const said = Object.fromEntries(await Promise.all(catalogue.map(async c => [c.id, (await import(`../src/parts/${c.id}.js`)).meta.caption]))); // a machine is often known by a name that only its text has, such as Cray-1
  const { hubs, kinds } = json('hubs'), kind = Object.fromEntries(kinds.map(k => [k.id, k.name])), land = new Intl.DisplayNames('en', { type: 'region' });
  const all = [
    { name: 'Tour', scene: 'tour', items: json('tours').tours.map(t => row(t.id, t.name, t.what)) },
    { name: 'Machine', scene: 'assembly', items: catalogue.map(c => row(c.id, c.name, there(`parts/${c.id}`) ? Object.keys(json(`parts/${c.id}`).parts) : [], said[c.id])) },
    { name: 'Connection', scene: 'assembly', items: Object.entries(json('connections').items).map(([id, l]) => row(`${id}-connections`, `${catalogue.find(c => c.id === id).name}: how it connects`, l.map(x => x.name), l.some(x => x.kind === 'radio') ? 'signal strength by distance, dBm, antenna, radio' : 'plug, socket, cable, speed')) },
    { name: 'Comparison', scene: 'pair', items: PAIRS.map(p => row(p.join('-'), p.map(id => catalogue.find(c => c.id === id).name).join(' and '), 'compare size side by side', p.flatMap(id => ALSO[`assembly:${id}`] || []))) },
    { name: 'Company', scene: 'stack', items: json('companies/index').companies.map(c => row(c.id, c.name, c.ticker, c.city)) },
    { name: 'Technology', scene: 'tech', items: fs.readdirSync(path.join(root, 'tech')).sort().flatMap(f => json(`tech/${f.slice(0, -5)}`).items.map(x => row(x.id, x.name, x.family, x.what))) },
    { name: 'Diagram', scene: 'diagram', items: json('diagrams/index').diagrams.map(d => row(d.id, d.name, json(`diagrams/${d.id}`).what)) },
    { name: 'Place', scene: 'section', items: json('places/index').map(p => row(p.id === 'marseille' ? '' : p.id, p.name, p.country)) },
    { name: 'Sea cable', scene: 'world', items: json('world').cables.map(c => row(`cable-${slugOf(c.name)}`, c.name, String(c.year), c.landings.map(l => l[0]))) },
    { name: 'Backbone', scene: 'world', items: json('backbones').networks.map(n => row(`net-${n.id}`, n.name, n.operator)) },
    { name: 'Signal', scene: 'links', items: ['cables', 'wireless'].flatMap(p => json(`signals/${p}`).items.map(x => row(`${p}-${x.id}`, x.name, x.standard))) },
    { name: 'Radio', scene: 'links', items: [row('spectrum', 'Who uses which frequency', 'radio spectrum, frequency bands, heat map, interference, noise, rain'), ...json('signals/spectrum').items.map(x => row(`spectrum-${x.id}`, x.name, 'frequency, spectrum', span(x)))] },
    { name: 'Fix', scene: 'links', items: [row('interference', 'Noise, errors and their fixes', 'interference, data corruption, error correction, crosstalk'), row('interference-bench', 'Break the bits', 'parity, checksum, CRC, Hamming code, simulator'), ...json('signals/interference').items.map(x => row(`interference-${x.id}`, x.name, String(x.since), 'noise, errors, interference', x.what))] },
    { name: 'Game', scene: 'links', items: [row('connect', 'Game: connect it', 'game, wireless, radio link, antenna, line of sight, coverage'), ...json('signals/connect').jobs.map(j => row(`connect-${j.id}`, j.name, j.where, 'game, wireless, antenna, coverage', j.story))] },
    { name: 'Incident', scene: 'links', items: [row('oncall', 'Game: on call', 'game, incident, outage, troubleshooting, alert, SRE, DevOps'), ...json('oncall/index').cases.map(c => row(`oncall-${c.id}`, c.name, 'game, incident, outage, troubleshooting, alert', c.alert))] },
    { name: 'Material', scene: 'links', items: [row('materials', 'Raw materials of technology', 'metals, mines, minerals, elements, supply chain'), ...json('signals/materials').items.map(x => row(`materials-${x.id}`, x.name, x.when || String(x.since), 'raw material, metal, mineral', x.what))] },
    { name: 'Protocol', scene: 'links', items: [row('protocols', 'Network protocols', 'all protocols by layer and year'), row('packets', 'Packets inside packets', 'encapsulation, layers, overhead'), ...json('protocols/headers').packets.map(p => row(`packets-${p.id}`, p.name, 'packet', p.what)), ...json('protocols/protocols').items.map(x => row(`protocols-${x.id}`, x.name, String(x.since), x.port && `port ${x.port}`, x.what))] },
    { name: 'Packet header', scene: 'links', items: json('protocols/headers').items.map(x => row(`headers-${x.id}`, x.name, 'header', x.standard, x.fields.map(f => f.name))) },
    { name: 'Failure', scene: 'links', items: [row('failures', 'Famous failures', 'bugs, outages, accidents, incidents, postmortems'), ...json('failures').items.map(x => row(`failures-${x.id}`, x.name, String(x.year), 'bug, outage, failure', x.what))] },
    { name: 'Tracking and privacy', scene: 'links', items: [row('privacy', 'Who follows you', 'privacy, tracking, surveillance, ads, advertising, cookies, data brokers, spying'), row('protect', 'Protect yourself', 'privacy, protection, block, cookies, VPN, tracker blocker, encryption, settings, tips'), ...json('privacy').items.map(x => row(`privacy-${x.id}`, x.name, String(x.year), 'privacy, tracking, surveillance, ads', x.what))] },
    { name: 'Security event', scene: 'links', items: [row('security', 'Famous security events', 'attacks, hacks, breaches, ransomware, malware, cybersecurity'), ...json('security').items.map(x => row(`security-${x.id}`, x.name, String(x.year), 'attack, hack, breach, security', x.what))] },
    { name: 'Live page', scene: 'links', items: [row('live', 'Operations room, live', 'NOC, SOC, dashboard, status, monitoring, incidents'), ...[['routes', 'Route changes, live', 'BGP updates stream'], ['quakes', 'Earthquakes and sea cables', 'seismic'], ['exploited', 'Flaws under attack', 'KEV, CVE, CISA, vulnerabilities'], ['scans', 'Doors that strangers try', 'port scans, honeypot, DShield'], ['breaches', 'Data breaches', 'leaks, passwords'], ['packages', 'Critical package flaws', 'supply chain, GitHub advisories, npm, PyPI'], ['flaws', 'New flaws', 'CVE, NVD']].map(([id, name, more]) => row(`live-${id}`, name, 'live', more))] },
    { name: 'Address', scene: 'links', items: [row('addresses', 'Addresses over time', 'message addressing, history'), ...json('protocols/addresses').items.map(x => row(`addresses-${x.id}`, x.name, String(x.since), x.who))] },
    { name: 'Map', scene: 'world', items: [row('years', 'Through the years', 'timeline, history, time slider'), ...MAPS.map(([id, name]) => row(`heat-${id}`, name, 'heat map'))] },
    { name: 'Site', scene: 'world', items: hubs.map(h => row(`site-${h.id}`, h.name, h.city, h.country && land.of(h.country), kind[h.kind])) },
  ];
  for (const [door, names] of Object.entries(ALSO)) { const [scene, arg] = door.split(':'), x = all.find(k => k.scene === scene)?.items.find(i => i[0] === arg); if (!x) throw new Error(`ALSO names ${door}, which is not there`); x[2] ??= ''; x[3] = names; } return all;
}
export const text = kinds => `{"kinds":[\n${kinds.map(k => `{"name":${JSON.stringify(k.name)},"scene":${JSON.stringify(k.scene)},"items":[\n${k.items.map(i => JSON.stringify(i)).join(',\n')}\n]}`).join(',\n')}\n]}\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { const l = await lists(); fs.writeFileSync(path.join(root, 'search.json'), text(l)); console.log(l.map(k => `${k.items.length} ${k.name}`).join(', ')); }
