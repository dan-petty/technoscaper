// Live status of the providers that connect the world, from their own public feeds. No key, no dependency.
// Every text in a record is plain text from outside: show it with textContent. `at` is the time of the reading; show it when `live` is false.
// A feed that fails, or that this file does not understand, gives level 'unknown', never 'ok'.

/** Seconds between two rounds, and the longest wait for one feed. */
const EVERY = 300, WAIT = 8, AT_ONCE = 6;
/** The site terms of the 'restricted' providers limit reuse (personal or non-commercial use only, or no reading by programs). Set to true only if the owner accepts that. */
const READ_RESTRICTED = false;

/** A record without a reading: the provider was not asked, or its feed gave nothing. */
export const unread = r => (r.level === 'unknown' && /^Not read/.test(r.text) ? 'never' : r.level === 'unknown' && /^No reading/.test(r.text) ? 'failed' : null);
export const LEVELS = ['ok', 'maintenance', 'minor', 'major', 'down'];
export const kinds = { exchange: 'Internet exchange', carrier: 'Backbone network', research: 'Research network', cdn: 'Edge network', cloud: 'Cloud', dns: 'DNS', satellite: 'Satellite navigation', developer: 'Developer service', signal: 'World signal' };

// city, lat, lon: home or main hub, approximate; null when there is no one place.
// cors: false = a browser may not read the feed, so it is only in the snapshot (tools/data/status.mjs).
// (Cogent sends its access header twice, which browsers refuse.)
// terms: 'open' = open licence or public domain. 'public' = published for programs to read, but without a licence for its words: the snapshot
// then holds only the level and our own counts. 'restricted' = see READ_RESTRICTED.
const sp = host => ({ url: `https://${host}/`, feed: `https://${host}/api/v2/summary.json`, format: 'statuspage', cors: true, terms: 'public' });
const sio = (host, id) => ({ url: `https://${host}/`, feed: `https://api.status.io/1.0/status/${id}`, format: 'statusio', cors: true, terms: 'public' });
export const providers = [
  { id: 'ams-ix', name: 'AMS-IX', kind: 'exchange', city: 'Amsterdam', lat: 52.35, lon: 4.91, ...sp('status.ams-ix.net') },
  { id: 'de-cix', name: 'DE-CIX online systems', kind: 'exchange', city: 'Frankfurt', lat: 50.1, lon: 8.68, ...sp('de-cix.statuspage.io'), note: 'Covers the website, portal and looking glass, not the exchange.' },
  { id: 'ix-br', name: 'IX.br', kind: 'exchange', city: 'São Paulo', lat: -23.56, lon: -46.63, url: 'https://status.ix.br/', feed: 'https://status.ix.br/api/v1/components?per_page=100', format: 'cachet', cors: true, terms: 'public' },
  { id: 'ix-australia', name: 'IX Australia', kind: 'exchange', city: 'Sydney', lat: -33.92, lon: 151.18, ...sp('status.ix.asn.au') },
  { id: 'ix-nz', name: 'New Zealand Internet Exchange', kind: 'exchange', city: 'Auckland', lat: -36.85, lon: 174.76, ...sp('status.ix.nz') },
  { id: 'cogent', name: 'Cogent', kind: 'carrier', city: 'Washington', lat: 38.9, lon: -77.04, url: 'https://ecogent.cogentco.com/network-status', feed: 'https://ecogent.cogentco.com/api/network-status', format: 'cogent', cors: false, terms: 'public' },
  { id: 'inter-link', name: 'Inter.link', kind: 'carrier', city: 'Berlin', lat: 52.51, lon: 13.46, ...sp('status.inter.link') },
  { id: 'nordunet', name: 'NORDUnet', kind: 'research', city: 'Copenhagen', lat: 55.68, lon: 12.57, ...sio('status.nordu.net', '6135c0c26fcce8052dde4f06') },
  { id: 'aarnet', name: 'AARNet', kind: 'research', city: 'Canberra', lat: -35.28, lon: 149.13, ...sp('status.aarnet.edu.au') },
  { id: 'reannz', name: 'REANNZ', kind: 'research', city: 'Wellington', lat: -41.29, lon: 174.78, ...sio('reannz.status.io', '66a9b29008daeb175fa0a504') },
  { id: 'cloudflare', name: 'Cloudflare', kind: 'cdn', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sp('www.cloudflarestatus.com') },
  { id: 'akamai', name: 'Akamai', kind: 'cdn', city: 'Cambridge, Massachusetts', lat: 42.36, lon: -71.09, ...sp('www.akamaistatus.com') },
  { id: 'bunny', name: 'bunny.net', kind: 'cdn', city: 'Ljubljana', lat: 46.05, lon: 14.51, ...sp('status.bunny.net') },
  { id: 'gcore', name: 'Gcore', kind: 'cdn', city: 'Luxembourg', lat: 49.61, lon: 6.13, ...sp('status.gcore.com'), format: 'instatus' },
  { id: 'aws', name: 'Amazon Web Services', kind: 'cloud', city: 'Seattle', lat: 47.61, lon: -122.33, url: 'https://health.aws.amazon.com/health/status', feed: 'https://status.aws.amazon.com/rss/all.rss', format: 'aws', cors: true, terms: 'restricted' },
  { id: 'google-cloud', name: 'Google Cloud', kind: 'cloud', city: 'Mountain View', lat: 37.39, lon: -122.08, url: 'https://status.cloud.google.com/', feed: 'https://status.cloud.google.com/incidents.json', format: 'google', cors: true, terms: 'public' },
  { id: 'oracle-cloud', name: 'Oracle Cloud', kind: 'cloud', city: 'Austin', lat: 30.27, lon: -97.74, ...sp('ocistatus.oraclecloud.com'), feed: 'https://ocistatus.oraclecloud.com/api/v2/status.json', terms: 'restricted' },
  { id: 'digitalocean', name: 'DigitalOcean', kind: 'cloud', city: 'Broomfield, Colorado', lat: 39.92, lon: -105.09, ...sp('status.digitalocean.com') },
  { id: 'linode', name: 'Akamai Cloud (Linode)', kind: 'cloud', city: 'Philadelphia', lat: 39.95, lon: -75.17, ...sp('status.linode.com') },
  { id: 'ovhcloud', name: 'OVHcloud network', kind: 'cloud', city: 'Roubaix', lat: 50.69, lon: 3.17, ...sp('network.status-ovhcloud.com') },
  { id: 'scaleway', name: 'Scaleway', kind: 'cloud', city: 'Paris', lat: 48.87, lon: 2.33, ...sp('status.scaleway.com') },
  { id: 'upcloud', name: 'UpCloud', kind: 'cloud', city: 'Helsinki', lat: 60.17, lon: 24.94, ...sp('status.upcloud.com') },
  { id: 'hetzner', name: 'Hetzner', kind: 'cloud', city: 'Gunzenhausen', lat: 49.11, lon: 10.75, url: 'https://status.hetzner.com/', feed: 'https://status.hetzner.com/en.atom', format: 'hetzner', cors: false, terms: 'public' },
  { id: 'quad9', name: 'Quad9', kind: 'dns', city: 'Zurich', lat: 47.37, lon: 8.54, url: 'https://uptime.quad9.net/', feed: 'https://uptime.quad9.net/index.json', format: 'betterstack', cors: true, terms: 'public' },
  { id: 'umbrella', name: 'Cisco Umbrella (OpenDNS)', kind: 'dns', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sp('status.umbrella.cisco.com') },
  { id: 'ripe-ncc', name: 'RIPE NCC and K-root', kind: 'dns', city: 'Amsterdam', lat: 52.38, lon: 4.9, ...sp('status.ripe.net'), terms: 'restricted' },
  { id: 'github', name: 'GitHub', kind: 'developer', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sp('www.githubstatus.com') },
  { id: 'gitlab', name: 'GitLab', kind: 'developer', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sio('status.gitlab.com', '5b36dc6502d06804c08349f7'), terms: 'restricted' },
  { id: 'npm', name: 'npm', kind: 'developer', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sp('status.npmjs.org') },
  { id: 'docker', name: 'Docker Hub', kind: 'developer', city: 'Palo Alto', lat: 37.44, lon: -122.14, ...sp('www.dockerstatus.com') },
  { id: 'lets-encrypt', name: 'Let\u2019s Encrypt', kind: 'developer', city: 'San Francisco', lat: 37.77, lon: -122.42, ...sio('letsencrypt.status.io', '55957a99e800baa4470002da') },
  { id: 'python', name: 'Python and PyPI', kind: 'developer', city: 'Beaverton, Oregon', lat: 45.49, lon: -122.8, ...sp('status.python.org') },
  { id: 'maven', name: 'Maven Central', kind: 'developer', city: 'Fulton, Maryland', lat: 39.15, lon: -76.92, ...sp('status.maven.org') },
  { id: 'gps', name: 'GPS', kind: 'satellite', city: 'Schriever, Colorado', lat: 38.8, lon: -104.53, url: 'https://www.navcen.uscg.gov/gps-constellation', feed: 'https://www.navcen.uscg.gov/sites/default/files/gps/opsadvisory/current_opsadvisory.oa1', format: 'gps', cors: false, terms: 'open' },
  { id: 'galileo', name: 'Galileo', kind: 'satellite', city: 'Torrejón de Ardoz', lat: 40.46, lon: -3.47, url: 'https://www.gsc-europa.eu/system-service-status/constellation-information', feed: 'https://www.gsc-europa.eu/system-service-status/constellation-information', format: 'galileo', cors: false, terms: 'open' },
  { id: 'space-weather', name: 'Space weather scales', kind: 'signal', city: 'Boulder', lat: 40.02, lon: -105.27, url: 'https://www.swpc.noaa.gov/noaa-scales-explanation', feed: 'https://services.swpc.noaa.gov/products/noaa-scales.json', format: 'scales', cors: true, terms: 'open' },
  { id: 'kp', name: 'Geomagnetic index Kp', kind: 'signal', city: 'Boulder', lat: 40.02, lon: -105.27, url: 'https://www.swpc.noaa.gov/products/planetary-k-index', feed: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', format: 'kp', cors: true, terms: 'open' },
  { id: 'cables', name: 'Submarine cable alarms (GeoCables)', kind: 'signal', city: null, lat: null, lon: null, url: 'https://geocables.com/health', feed: 'https://geocables.com/api/v1/incidents?status=active&limit=100', format: 'cables', cors: true, terms: 'open' },
  { id: 'countries', name: 'Country connectivity (GeoCables)', kind: 'signal', city: null, lat: null, lon: null, url: 'https://geocables.com/health', feed: 'https://geocables.com/api/v1/outages?ongoing=1&limit=200', format: 'countries', cors: true, terms: 'open' },
];

/** Key providers without a status feed that this project can use (checked 2026-12-23). Draw them as "no open feed", never as "ok".
    Do not add lumen, zayo or starlink.statuspage.io: anyone can register such a name, and these are not pages of those companies (test pages and a hobby page). */
const none = 'No open status feed found.', page = 'A status page for people only; no feed found.';
export const noFeed = [
  ['azure', 'Microsoft Azure', 'cloud', 'Redmond', 47.67, -122.12, 'https://azure.status.microsoft/en-us/status', 'A feed exists, but browsers may not read it and the terms allow only personal, non-commercial use.'],
  ['ibm-cloud', 'IBM Cloud', 'cloud', 'Armonk', 41.13, -73.71, 'https://cloud.ibm.com/status', 'A feed exists, but browsers may not read it and the terms allow only non-commercial use.'],
  ['fastly', 'Fastly', 'cdn', 'San Francisco', 37.77, -122.42, 'https://www.fastlystatus.com/', 'The server refuses most requests of programs, and its feed of notices does not state the condition now.'],
  ['equinix', 'Equinix', 'exchange', 'Ashburn', 39.04, -77.49, 'https://status.equinix.com/', 'The status page refuses programs.'],
  ['linx', 'LINX', 'exchange', 'London', 51.5, -0.12, 'https://www.linx.net/incidents-log/', page],
  ['france-ix', 'France-IX', 'exchange', 'Paris', 48.87, 2.33, 'https://www.franceix.net/en/', none],
  ['netnod', 'Netnod', 'exchange', 'Stockholm', 59.35, 18.1, 'https://www.netnod.se/', none],
  ['nyiix', 'NYIIX', 'exchange', 'New York', 40.75, -73.98, 'https://www.nyiix.net/', none],
  ['jpnap', 'JPNAP', 'exchange', 'Tokyo', 35.69, 139.75, 'https://www.jpnap.net/en/', none],
  ['hkix', 'HKIX', 'exchange', 'Hong Kong', 22.31, 114.18, 'https://www.hkix.net/', none],
  ['napafrica', 'NAPAfrica', 'exchange', 'Johannesburg', -26.17, 28.03, 'https://www.napafrica.net/status/', page],
  ['extreme-ix', 'Extreme IX', 'exchange', 'Mumbai', 19.02, 72.86, 'https://status.extreme-ix.org/', page],
  ['nl-ix', 'NL-ix', 'exchange', 'Amsterdam', 52.35, 4.91, 'https://www.nl-ix.net/', 'The status page needs a sign-in.'],
  ['megaport', 'Megaport', 'exchange', 'Brisbane', -27.47, 153.03, 'https://www.megaport.com/', 'Status only inside the customer portal.'],
  ['lumen', 'Lumen', 'carrier', 'Monroe, Louisiana', 32.51, -92.12, 'https://www.lumen.com/', none],
  ['arelion', 'Arelion', 'carrier', 'Stockholm', 59.35, 18.1, 'https://www.arelion.com/', none],
  ['ntt', 'NTT Global IP Network', 'carrier', 'Tokyo', 35.69, 139.75, 'https://www.gin.ntt.net/support-center/', none],
  ['zayo', 'Zayo', 'carrier', 'Denver', 39.74, -104.99, 'https://www.zayo.com/', none],
  ['gtt', 'GTT', 'carrier', 'Arlington, Virginia', 38.88, -77.09, 'https://www.gtt.net/', none],
  ['hurricane', 'Hurricane Electric', 'carrier', 'Fremont, California', 37.55, -121.99, 'https://he.net/', none],
  ['tata', 'Tata Communications', 'carrier', 'Mumbai', 19.02, 72.86, 'https://www.tatacommunications.com/', none],
  ['telxius', 'Telxius', 'carrier', 'Madrid', 40.4, -3.69, 'https://telxius.com/en/', none],
  ['sparkle', 'Sparkle', 'carrier', 'Rome', 41.9, 12.48, 'https://www.tisparkle.com/', none],
  ['geant', 'GÉANT', 'research', 'Amsterdam', 52.31, 4.94, 'https://geant.org/', 'The status page covers websites, not the network.'],
  ['starlink', 'Starlink', 'satellite', 'Starbase, Texas', 25.99, -97.18, 'https://starlink.com/support', none],
  ['viasat', 'Viasat and Inmarsat', 'satellite', 'Carlsbad, California', 33.16, -117.35, 'https://www.viasat.com/', none],
  ['iridium', 'Iridium', 'satellite', 'McLean, Virginia', 38.93, -77.18, 'https://www.iridium.com/', none],
  ['ses', 'SES and Intelsat', 'satellite', 'Betzdorf, Luxembourg', 49.69, 6.33, 'https://www.ses.com/', none],
  ['eutelsat', 'Eutelsat OneWeb', 'satellite', 'Paris', 48.87, 2.33, 'https://www.eutelsat.com/', none],
  ['ns1', 'IBM NS1 Connect', 'dns', 'New York', 40.75, -73.98, 'https://www.ibm.com/products/ns1-connect', 'The old status page is closed; no new open feed found.'],
  ['root-servers', 'DNS root servers', 'dns', null, null, null, 'https://root-servers.org/', page],
].map(([id, name, kind, city, lat, lon, url, why]) => ({ id, name, kind, city, lat, lon, url, why }));

/* ---- text ---- */
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** Outside text to one plain line of at most 200 characters: no tags, no angle brackets, no control or direction characters. */
export function clean(s, max = 200) {
  s = String(s ?? '').slice(0, 5000).replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]{2,6}));/gi, (all, d, x, n) => { const c = d ? +d : x ? parseInt(x, 16) : 0; return c ? (c < 0x110000 ? String.fromCodePoint(c) : '') : NAMED[n?.toLowerCase()] ?? all; });
  s = s.replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ').replace(/\p{Cc}/gu, ' ').replace(/\p{Cf}|\p{Cs}/gu, '').replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : s.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/, '') + '\u2026';
}
const WORDS = { ok: 'All systems normal.', maintenance: 'Planned work in progress.', minor: 'Minor problem.', major: 'Major problem.', down: 'Critical outage.' };
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const need = (v, what) => { if (!v) throw new Error(`no ${what}`); return v; };
const tag = (xml, name) => xml.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '';
const blocks = (xml, name) => xml.match(new RegExp(`<${name}\\b[\\s\\S]*?</${name}>`, 'g')) || [];
const parts = (bad, all, work = 0) => (bad ? ` ${bad} of ${count(all, 'part')} not normal.` : '') + (work ? ` Planned work on ${count(work, 'part')}.` : '');

/* ---- one parser for each format: (body, now) => { level, text: our words, title?: the words of the provider } ----
   A parser throws when it does not find what it knows. */
const PAGE = { none: 'ok', maintenance: 'maintenance', minor: 'minor', major: 'major', critical: 'down' };
export const parsers = {
  statuspage(d) { // Atlassian Statuspage and compatible pages
    let level = need(PAGE[d.status?.indicator], 'indicator'); const open = (d.incidents || []).filter(i => !['resolved', 'postmortem'].includes(i.status)), real = open.filter(i => PAGE[i.impact] && i.impact !== 'none');
    // Planned work counts only for a part that a running maintenance names: Cloudflare writes "under_maintenance" for places with traffic partly re-routed.
    const all = (d.components || []).filter(c => !c.group), named = new Set((d.scheduled_maintenances || []).filter(m => ['in_progress', 'verifying'].includes(m.status)).flatMap(m => (m.components || []).map(c => c.id))), off = all.filter(c => c.status !== 'operational'), work = off.filter(c => c.status === 'under_maintenance' && named.has(c.id)).length, bad = off.length - work;
    if (level === 'ok' && (real.length || off.some(c => c.status !== 'under_maintenance'))) level = 'minor'; // the page says "all normal" above an open incident or a bad part
    return { level, text: WORDS[level] + (real.length ? ` ${count(real.length, 'open incident')}.` : '') + (open.length > real.length ? ` ${count(open.length - real.length, 'open notice')}.` : '') + parts(bad, all.length, work), title: (real[0] || open[0])?.name };
  },
  statusio({ result }) { // status.io
    const code = c => c >= 600 ? 'major' : { 100: 'ok', 200: 'maintenance', 300: 'minor', 400: 'major', 500: 'down' }[c]; let level = need(code(result?.status_overall?.status_code), 'status code');
    const all = result.status || [], work = all.filter(s => s.status_code === 200).length, bad = all.filter(s => s.status_code !== 100).length - work, open = result.incidents || [], real = open.filter(i => i.messages?.at(-1)?.status !== 100); // 100: the newest message says "normal again, we watch it"
    if (level === 'ok' && (real.length || bad)) level = 'minor';
    return { level, text: WORDS[level] + (real.length ? ` ${count(real.length, 'open incident')}.` : '') + (open.length > real.length ? ` ${count(open.length - real.length, 'open notice')}.` : '') + parts(bad, all.length, work), title: (real[0] || open[0])?.name };
  },
  instatus(d) { // Instatus
    const state = d.page?.status, open = d.activeIncidents || [], has = w => open.some(i => i.impact === w);
    const level = need({ UP: open.some(i => i.impact !== 'OPERATIONAL') ? 'minor' : 'ok', UNDERMAINTENANCE: 'maintenance', HASISSUES: has('MAJOROUTAGE') ? 'major' : 'minor' }[state], 'page status'); return { level, text: WORDS[level] + (open.length ? ` ${count(open.length, 'open incident')}.` : ''), title: open[0]?.name };
  },
  betterstack(d) { // Better Stack. Quad9 uses "maintenance" for the end of its service in France, so we do not call it planned work
    const level = need({ operational: 'ok', maintenance: 'maintenance', degraded: 'minor', downtime: 'major' }[d.data?.attributes?.aggregate_state], 'state');
    return { level, text: level === 'maintenance' ? 'The page shows a maintenance notice.' : WORDS[level], title: level === 'ok' ? undefined : (d.included || []).filter(i => i.type === 'status_report' && !['resolved', 'operational'].includes(i.attributes.aggregate_state)).at(-1)?.attributes.title };
  },
  cachet(d) { // Cachet 2: 1 normal, 2 slow, 3 partial outage, 4 major outage
    const all = need(d.data?.length && d.data, 'components'); if (all.some(c => !(c.status >= 1 && c.status <= 4))) throw new Error('unknown component status');
    const bad = all.filter(c => c.status > 1), level = !bad.length ? 'ok' : bad.filter(c => c.status > 2).length * 4 > all.length ? 'major' : 'minor'; return { level, text: WORDS[level] + parts(bad.length, all.length), title: bad[0]?.name };
  },
  cogent({ data: d }) {
    const say = [need(d?.net_status, 'network state'), need(d.dns_status, 'DNS state')], bad = say.filter(s => !/^normal$/i.test(s.trim())), level = !bad.length ? 'ok' : bad.some(s => /outage|down|critical|severe|major/i.test(s)) ? 'major' : 'minor';
    return { level, text: level === 'ok' ? 'Network and DNS normal.' : WORDS[level], title: bad.length ? `${bad[0]}. ${/^normal$/i.test(say[0].trim()) ? d.dns_description : d.net_description}` : undefined };
  },
  google(d) {
    need(Array.isArray(d) && d.length && d[0].begin, 'incident list'); const open = d.filter(i => !i.end), has = w => open.some(i => i.status_impact === w), level = has('SERVICE_OUTAGE') ? 'major' : open.some(i => i.status_impact !== 'SERVICE_INFORMATION') ? 'minor' : 'ok';
    return { level, text: open.length ? `${WORDS[level]} ${count(open.length, 'open incident')}.` : 'No open broad incident.', title: open[0]?.external_desc };
  },
  aws(xml) { // The newest item of each service and region counts
    need(/<rss[\s\S]*<channel>/.test(xml), 'channel'); const seen = new Set(), open = [];
    for (const i of blocks(xml, 'item')) { const key = tag(i, 'guid').replace(/_\d+$/, ''), title = clean(tag(i, 'title')); if (seen.has(key)) continue; seen.add(key); if (!/operating normally|\[resolved\]/i.test(title + tag(i, 'description').slice(0, 80))) open.push(title); }
    const level = open.some(t => /disruption|outage/i.test(t)) ? 'major' : open.some(t => !/^informational/i.test(t)) ? 'minor' : 'ok'; return { level, text: open.length ? `${WORDS[level]} ${count(open.length, 'open event')}.` : 'No open event.', title: open[0] };
  },
  hetzner(xml, now) { // The feed has open notices, but no field for how serious they are
    need(/<feed\b/.test(xml), 'feed'); const time = (e, w) => Date.parse(e.match(new RegExp(`<p>${w}[^<]*?: ?(\\d{4}-[^<]+)</p>`))?.[1] ?? '');
    const open = blocks(xml, 'entry').filter(e => !(time(e, 'Start') > now) && !(time(e, 'End') < now)); return open.length ? { level: 'unknown', text: `${count(open.length, 'open notice')}. The feed does not say how serious they are.`, title: clean(tag(open.at(-1), 'title')) } : { level: 'ok', text: 'No open notice.' };
  },
  gps(s) { // GPS Operational Advisory, United States Coast Guard
    const n = [...s.matchAll(/PRNS\s+([\d,\s]+)/g)].flatMap(m => m[1].match(/\d+/g) || []).length, lines = (from, to) => need(s.split(from)[1], from).split(to)[0].split('\n').filter(l => /^\d{7}\s/.test(l)).length; if (n < 24) throw new Error('satellite list too short');
    const plan = lines('A. FORECASTS', 'B. ADVISORIES'), out = lines('B. ADVISORIES', 'C. GENERAL'); return { level: out ? 'minor' : 'ok', text: `${n} satellites in service. ${out ? count(out, 'outage notice') : 'No outage notice'}.${plan ? ` ${count(plan, 'forecast notice')}.` : ''}` };
  },
  galileo(html) { // Table: name, SV ID, clock, status, notice, notice type, subject
    const rows = blocks(html, 'tr').map(r => blocks(r, 'td').map(c => clean(c))).filter(r => /^GSAT\d+$/.test(r[0])), good = rows.filter(r => r[3] === 'USABLE'), out = rows.filter(r => r[3] !== 'USABLE' && r[5] !== 'GENERAL'); if (rows.length < 20 || !good.length) throw new Error('satellite table not found');
    return { level: out.length ? 'minor' : 'ok', text: `${good.length} of ${rows.length} satellites usable.${out.length ? ` Out of service by notice: ${out.map(r => r[0]).join(', ')}.` : ''}` };
  },
  scales(d) { // NOAA scales from 0 to 5, with the words of NOAA. The highest one comes first, because it sets the level.
    const g = k => { const v = d['0']?.[k]?.Scale; if (!/^[0-5]$/.test(v)) throw new Error(`no ${k} scale`); return +v; }, [r, s, m] = ['R', 'S', 'G'].map(g), top = Math.max(r, s, m);
    return { level: top > 2 ? 'major' : top ? 'minor' : 'ok', text: `${[['Radio blackout', 'R', r], ['Radiation storm', 'S', s], ['Geomagnetic storm', 'G', m]].sort((a, b) => b[2] - a[2]).map(([name, k, v]) => `${name}: ${SCALE[v]} (${k}${v}).`).join(' ')} The scales go from 0 to 5.` };
  },
  kp(d) { // A storm (G1) starts at Kp 5-, which the feed writes as 4.67; a strong storm (G3) at 7-
    const l = need(Array.isArray(d) && d.at(-1), 'list'), k = l.Kp, step = Math.round(k); if (!(typeof k === 'number' && k >= 0 && k <= 9)) throw new Error('no Kp');
    return { level: step >= 7 ? 'major' : step >= 5 ? 'minor' : 'ok', text: `Kp ${k.toFixed(1)} of 9, ${step < 5 ? 'below a storm' : 'a geomagnetic storm'}, in the three hours from ${clean(l.time_tag).replace('T', ' ').slice(0, 16)} UTC.` };
  },
  cables(d) { // Alarms from changed latency. No alarm does not prove that a cable works, so the level is then 'unknown'.
    need(Array.isArray(d.data), 'list'); const sure = d.data.filter(a => a.confirmed || ['external', 'witnessed', 'hold'].includes(a.check)); if (!d.data.length) return { level: 'unknown', text: 'No latency alarm now. This is not a fault report: we know no open list of cable faults from operators.' };
    return { level: sure.length ? 'minor' : 'unknown', text: `${count(d.data.length, 'latency alarm')}, ${sure.length} confirmed. Measured from outside, not reported by operators.`, title: (sure[0] || d.data[0]).cable_name };
  },
  countries(d) { const n = l => need(Array.isArray(d.data) && d.data, 'list').filter(c => c.level === l && c.ongoing).length, o = n('outage'), g = n('degraded'), m = n('minor'); return { level: o ? 'major' : g || m ? 'minor' : 'unknown', text: `Countries with an outage: ${o}, degraded: ${g}, small problem: ${m}. Measured from outside.` }; },
};
const SCALE = ['none', 'minor', 'moderate', 'strong', 'severe', 'extreme'];
const TEXT = new Set(['aws', 'hetzner', 'gps', 'galileo']);

/* ---- reading ---- */
const record = (p, level, text, live, at = new Date()) => ({ id: p.id, name: p.name, kind: p.kind, level, text: clean(text), url: p.url, at: at.toISOString(), live });
/** Read one feed. Always gives a record. live: false = for the stored snapshot. */
export async function read(p, { live = true, get = fetch, wait = WAIT } = {}) {
  if (p.terms === 'restricted' && !READ_RESTRICTED) return record(p, 'unknown', 'Not read: the terms of the provider limit reuse. See its status page.', false);
  let body; try { const r = await get(p.feed, { signal: AbortSignal.timeout(wait * 1000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); body = await r.text(); } catch { return record(p, 'unknown', 'No reading: the status feed did not answer.', live); }
  try {
    const at = new Date(), { level, text, title } = parsers[p.format](TEXT.has(p.format) ? body : JSON.parse(body), +at), words = title && (live || p.terms === 'open') ? clean(title) : '';
    return record(p, level, [text, p.note, words].filter(Boolean).join(' '), live, at);
  } catch { return record(p, 'unknown', 'No reading: the status feed has a form that this page does not know.', live); }
}
/** Read many feeds, a few at a time. Gives the records in the order of the list. each(record): called for each one as soon as it is there. */
export async function readAll(list, { each, ...options } = {}) { const out = [], next = list.map((p, i) => [p, i]); await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let j; (j = next.shift());) { out[j[1]] = await read(j[0], options); each?.(out[j[1]]); } })); return out; }

let last = { at: -Infinity, job: null, got: [] };
/** One round over all feeds. early(records): the records that are there already, about each half second, so that one slow feed does not hold back the others. */
function round(early) {
  if (Date.now() - last.at >= EVERY * 1000) { const got = []; last = { at: Date.now(), got, job: readAll(providers.filter(p => p.cors), { each: r => got.push(r) }) }; }
  const { got, job } = last; if (!early) return job; let n = 0; const t = setInterval(() => { if (got.length > n) { n = got.length; early([...got]); } }, 500); return job.finally(() => clearInterval(t));
}
const until = (signal, start) => new Promise(done => { if (signal?.aborted) return done(); signal?.addEventListener('abort', done, { once: true }); start(done); });
const visible = signal => until(signal, done => { if (!globalThis.document || document.visibilityState === 'visible') return done(); document.addEventListener('visibilitychange', done, { once: true, signal }); });

/**
 * Read all feeds that a browser may read. Resolves to the records of the first round. With onUpdate it goes on: one round every five minutes,
 * only while the page is visible, until the signal aborts. Callers share a round, so a new call inside the five minutes sends no request.
 */
export async function poll({ signal, onUpdate } = {}) {
  const early = onUpdate && (l => { if (!signal?.aborted) onUpdate(l); }); await visible(signal); if (signal?.aborted) return []; const first = await round(early); if (!onUpdate || signal?.aborted) return first; onUpdate(first);
  (async () => { for (;;) { await until(signal, done => { const t = setTimeout(done, Math.max(1000, last.at + EVERY * 1000 - Date.now())); t.unref?.(); }); await visible(signal); if (signal?.aborted) return; const r = await round(early); if (signal?.aborted) return; onUpdate(r); } })();
  return first;
}

/**
 * Resolves to one record for each provider from the stored snapshot (live: false). With onUpdate it then reads the live feeds and calls
 * onUpdate(records) with live records in place of stored ones. Where the page may not fetch (a claude.ai artifact, no network), the snapshot stays.
 */
export async function load(base = 'data/', { signal, onUpdate } = {}) {
  const now = new Map(providers.map(p => [p.id, record(p, 'unknown', 'No reading yet.', false)])), list = () => [...now.values()]; let seen = false;
  try { const r = await fetch(`${base}status.json`, { signal }); for (const s of r.ok ? (await r.json()).records : []) { const p = providers.find(x => x.id === s.id), at = new Date(s.at); if (p && !isNaN(at)) now.set(p.id, record(p, LEVELS.includes(s.level) ? s.level : 'unknown', s.text, false, at)); } } catch { /* no snapshot: the records stay 'unknown' */ }
  if (onUpdate) poll({ signal, onUpdate: got => { seen ||= got.some(r => r.live && r.level !== 'unknown'); if (!seen) return; for (const r of got) now.set(r.id, r); onUpdate(list()); } });
  return list();
}
