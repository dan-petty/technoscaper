// The live feeds of the operations room: networks on one wall, security on the other. The browser reads each feed itself, without a key.
// Every text comes from outside: `clean` it and show it with textContent. A feed that fails gives level 'unknown', never 'ok'.
// A reading: { level, big, unit, lines: [{ text, url, level, door, when, lat, lon, size }], bars }. level: null when the feed only counts.
import { clean, LEVELS } from './status.js';
import { far } from '../core/where.js';
const DAY = 864e5, WAIT = 15000, day = t => new Date(t).toISOString().slice(0, 10), https = u => (/^https:\/\//.test(u || '') ? u : null), num = n => Math.round(n).toLocaleString('en');
/** 1,234,567 is 1.2 million. */
export const about = n => (n >= 1e9 ? `${+(n / 1e9).toPrecision(2)} billion` : n >= 1e6 ? `${+(n / 1e6).toPrecision(2)} million` : num(n));
export const worst = list => list.reduce((m, l) => (LEVELS.indexOf(l) > LEVELS.indexOf(m) ? l : m), 'ok');
/** How many times fall into each of n steps, the newest step last. */
export const steps = (times, now, step, n) => { const out = Array(n).fill(0); for (const t of times) { const k = Math.floor((now - t) / step); if (k >= 0 && k < n) out[n - 1 - k]++; } return out; };
/** The nearest working sea cable: { name, km }. A cable is a flat list lon, lat, ... with points far apart, so the way between them is measured too. */
export function nearest(place, cables) {
  let best = null; for (const c of cables) for (const p of [c.p, ...(c.branches || [])]) for (let i = 0; i + 3 < p.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / .5)); for (let k = 0; k <= n; k++) { const km = far(place, { lon: p[i] + (p[i + 2] - p[i]) * k / n, lat: p[i + 1] + (p[i + 3] - p[i + 1]) * k / n }); if (!best || km < best.km) best = { name: c.name, km }; } }
  return best;
}
const NEAR = 300, STRONG = 6, SHALLOW = 70;

/** urls(now): what to read. every: seconds between two readings. parse(answers, now, { cables, firms }). rule: when a line needs attention, in words. */
export const feeds = {
  quakes: {
    every: 300, urls: () => ['https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson'], page: 'https://earthquake.usgs.gov/', credit: 'U.S. Geological Survey', licence: 'Public domain',
    rule: `Needs attention: magnitude ${STRONG} or more, at most ${SHALLOW} km deep, and a sea cable of the globe within ${NEAR} km. The cable routes are schematic. A strong quake can start a slide of mud that breaks cables; it does not mean that one broke.`,
    parse([d], now, { cables = [] }) {
      const all = d.features.map(f => ({ m: f.properties.mag, place: clean(f.properties.place, 60), at: f.properties.time, url: https(f.properties.url), lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], deep: f.geometry.coordinates[2] })).filter(q => q.m && now - q.at < 7 * DAY).sort((a, b) => b.at - a.at), today = all.filter(q => now - q.at < DAY);
      const lines = [...all].sort((a, b) => b.m - a.m).slice(0, 8).map(q => { const c = nearest(q, cables), near = c && c.km <= NEAR; return { text: `Magnitude ${q.m.toFixed(1)}, ${q.place}${near ? `. ${c.name} cable: about ${num(Math.round(c.km / 10) * 10)} km away` : ''}`, url: q.url, when: q.at, lat: q.lat, lon: q.lon, size: q.m, level: near && q.m >= STRONG && q.deep <= SHALLOW ? 'minor' : 'ok' }; });
      return { level: worst(lines.map(l => l.level)), big: today.length, unit: 'earthquakes of 4.5 or more in 24 hours', lines, bars: steps(all.map(q => q.at), now, DAY, 7) };
    },
  },
  exploited: {
    every: 10800, urls: () => ['https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json'], page: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', credit: 'CISA, Known Exploited Vulnerabilities', licence: 'CC0',
    rule: 'Attackers already use each flaw of this list. Needs attention: added in the last 14 days; in the last 3 days it counts as major.',
    parse([d], now, { firms = [] }) {
      const all = d.vulnerabilities.map(v => ({ v, at: Date.parse(v.dateAdded) })).filter(x => x.at <= now).sort((a, b) => b.at - a.at), age = x => (now - x.at) / DAY;
      const sets = new Map(); for (const x of all.slice(0, 40)) { const k = `${x.v.vendorProject}|${x.v.product}|${x.at}`; sets.set(k, [...(sets.get(k) || []), x]); } // several flaws of one product on one day are one line
      const lines = [...sets.values()].slice(0, 12).map(([x, ...rest]) => { const maker = clean(x.v.vendorProject, 40), product = clean(x.v.product, 50), firm = firms.find(f => f.name.toLowerCase() === maker.toLowerCase()), id = /^CVE-\d{4}-\d{4,}$/.test(x.v.cveID) ? x.v.cveID : null; const name = product.toLowerCase().startsWith(maker.toLowerCase()) ? product : `${maker} ${product}`; return { short: name, text: `${name}, ${id || 'no number'}${rest.length ? ` and ${rest.length} more` : ''}. Repair before ${clean(x.v.dueDate, 10)} (US agencies)`, url: id && `https://nvd.nist.gov/vuln/detail/${id}`, when: x.at, door: firm && { scene: 'stack', arg: firm.id, name: firm.name }, level: age(x) < 4 ? 'major' : age(x) < 15 ? 'minor' : 'ok' }; });
      return { level: worst(lines.map(l => l.level)), big: all.filter(x => age(x) < 31).length, unit: 'flaws under attack added in 30 days', lines, bars: steps(all.map(x => x.at), now, 7 * DAY, 26) };
    },
  },
  flaws: {
    every: 1800, urls: now => [`https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=1&pubStartDate=${new Date(now - DAY).toISOString().slice(0, 23)}&pubEndDate=${new Date(now).toISOString().slice(0, 23)}`], page: 'https://nvd.nist.gov/', credit: 'National Vulnerability Database', licence: 'Public domain. This product uses the NVD API but is not endorsed or certified by the NVD.',
    rule: 'Only a count. Most new flaws are never used in an attack, so the number alone needs no action.',
    parse: ([d]) => { if (!Number.isFinite(d.totalResults)) throw new Error('no count'); return { level: null, big: d.totalResults, unit: 'new flaws published in 24 hours', lines: [] }; },
  },
  packages: {
    every: 900, urls: () => ['https://api.github.com/advisories?per_page=30&severity=critical&type=reviewed'], page: 'https://github.com/advisories?query=type%3Areviewed+severity%3Acritical', credit: 'GitHub Advisory Database', licence: 'CC BY 4.0',
    rule: 'Critical flaws in open source packages, checked by GitHub. Needs attention: published in the last 24 hours, if you use the package.',
    parse([list], now) {
      const all = list.map(a => ({ a, at: Date.parse(a.published_at) })).filter(x => now - x.at < 7 * DAY).sort((a, b) => b.at - a.at), lines = all.slice(0, 10).map(({ a, at }) => { const p = a.vulnerabilities?.[0]?.package, name = p ? `${clean(p.name, 50)} (${clean(p.ecosystem, 20)})` : clean(a.ghsa_id, 24); return { short: name, text: `${name}: ${clean(a.summary, 110)}`, url: https(a.html_url), when: at, level: now - at < DAY ? 'minor' : 'ok' }; });
      return { level: worst(lines.map(l => l.level)), big: all.length, more: list.length === all.length && all.length >= 30, unit: 'critical package flaws in 7 days', lines };
    },
  },
  breaches: {
    every: 3600, urls: () => ['https://haveibeenpwned.com/api/v3/breaches'], page: 'https://haveibeenpwned.com/PwnedWebsites', credit: 'Have I Been Pwned', licence: 'CC BY 4.0',
    rule: 'Stolen lists of accounts, on the day they were added. The theft can be years older. Needs attention: added in the last 3 days.',
    parse([list], now) {
      const all = list.filter(b => !b.IsSensitive && !b.IsSpamList && !b.IsFabricated).map(b => ({ b, at: Date.parse(b.AddedDate) })).sort((a, b) => b.at - a.at), month = all.filter(x => now - x.at < 30 * DAY);
      const lines = all.slice(0, 10).map(({ b, at }) => ({ short: `${clean(b.Title, 40)}: ${about(b.PwnCount)}`, text: `${clean(b.Title, 60)}: ${about(b.PwnCount)} accounts, stolen in ${clean(b.BreachDate, 10).slice(0, 7)}`, url: `https://haveibeenpwned.com/Breach/${encodeURIComponent(b.Name)}`, when: at, level: now - at < 3 * DAY ? 'minor' : 'ok' }));
      return { level: worst(lines.map(l => l.level)), big: month.length, unit: 'data breaches added in 30 days', lines, bars: steps(all.map(x => x.at), now, 30 * DAY, 12) };
    },
  },
  scans: {
    every: 1800, urls: now => ['https://isc.sans.edu/api/infocon?json', `https://isc.sans.edu/api/topports/records/10/${day(now - DAY)}?json`], page: 'https://isc.sans.edu/', credit: 'SANS Internet Storm Center, DShield', licence: 'CC BY-NC-SA 4.0',
    rule: 'Doors that strangers tried yesterday at the sensors of volunteers. The level is the Infocon of the Storm Center: green, yellow, orange or red.',
    parse([con, ports], now) {
      const level = { green: 'ok', yellow: 'minor', orange: 'major', red: 'down' }[con.status]; if (!level) throw new Error('no level'); const all = Object.values(ports).filter(p => p?.targetport != null && p.records > 0).sort((a, b) => b.records - a.records).slice(0, 8);
      return { level, big: clean(con.status, 10), unit: `Infocon. Most tried ports, ${day(now - DAY)}`, lines: all.map(p => { const port = Math.trunc(+p.targetport); return { short: `Port ${port}${PORTS[port] ? `, ${PORTS[port]}` : ''}`, text: `Port ${port}${PORTS[port] ? ` (${PORTS[port]})` : ''}: ${about(p.records)} reports from ${num(p.sources)} addresses`, url: `https://isc.sans.edu/data/port/${port}`, size: p.records, level: 'ok' }; }) };
    },
  },
};
/** What usually listens at a port. */
export const PORTS = { 22: 'SSH', 23: 'Telnet', 25: 'e-mail', 53: 'DNS', 80: 'web', 110: 'mailbox', 123: 'time', 137: 'Windows names', 139: 'Windows files', 143: 'mailbox', 443: 'secure web', 445: 'Windows files', 1433: 'SQL Server', 2222: 'SSH, other port', 2323: 'Telnet, other port', 3306: 'MySQL', 3389: 'remote desktop', 5060: 'internet calls', 5432: 'PostgreSQL', 5900: 'remote screen', 6379: 'Redis', 8080: 'web, other port', 8443: 'secure web, other port' };

const kept = new Map(); // the last reading of each feed: a second visit inside its time sends no request
/** One reading. Never throws. */
export async function look(id, ctx = {}, { get = fetch, now = Date.now() } = {}) {
  const f = feeds[id]; try {
    const answers = await Promise.all(f.urls(now).map(async u => { const r = await get(u, { signal: AbortSignal.timeout(WAIT), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(`${r.status}`); return r.json(); }));
    return { ...f.parse(answers, now, ctx), at: now };
  } catch { return { level: 'unknown', big: '?', unit: 'No reading', lines: [], at: now, failed: true }; }
}
/** Reads all feeds, each at its own pace, only while the page is visible and until the signal aborts. onUpdate(id, reading). */
export function watch(ctx, { signal, onUpdate, options }) {
  for (const id of Object.keys(feeds)) (async () => {
    while (!signal.aborted) {
      let r = kept.get(id); const life = () => (r.failed ? 120 : feeds[id].every) * 1000; if (!r || Date.now() - r.at >= life()) { const next = await look(id, ctx, options); if (signal.aborted) return; r = next.failed && r && !r.failed ? { ...r, at: next.at, old: r.old || r.at } : next; kept.set(id, r); }
      onUpdate(id, r); await new Promise(done => { const t = setTimeout(done, Math.max(5000, r.at + life() - Date.now())); signal.addEventListener('abort', () => { clearTimeout(t); done(); }, { once: true }); });
      while (!signal.aborted && globalThis.document?.visibilityState === 'hidden') await new Promise(done => { document.addEventListener('visibilitychange', done, { once: true }); signal.addEventListener('abort', done, { once: true }); });
    }
  })();
}

/** What a message of the live route stream changes: { up, down } address blocks. */
export const changes = d => ({ up: (d?.announcements || []).reduce((n, a) => n + (a.prefixes?.length || 0), 0), down: (d?.withdrawals || []).length });
/** The stream of route changes from one collector, in Milan: about 3 MB a minute, so only after a button press. onSecond({ up, down }) comes once a second, onState('open' | 'closed' | 'failed'). Returns a function that ends it. */
export const STREAM = { page: 'https://ris-live.ripe.net/', credit: 'RIPE NCC, Routing Information Service', host: 'rrc10' };
export function stream({ onSecond, onState, Socket = globalThis.WebSocket }) {
  let up = 0, down = 0, timer = 0, over = false, was = false; const ws = new Socket('wss://ris-live.ripe.net/v1/ws/?client=web-dashboard'), end = state => { if (over) return; over = true; clearInterval(timer); try { ws.close(); } catch { /* it never opened */ } onState(state); };
  ws.onopen = () => { was = true; ws.send(JSON.stringify({ type: 'ris_subscribe', data: { host: STREAM.host, type: 'UPDATE' } })); onState('open'); timer = setInterval(() => { onSecond({ up, down }); up = down = 0; }, 1000); };
  ws.onmessage = e => { try { const m = JSON.parse(e.data); if (m.type !== 'ris_message') return; const c = changes(m.data); up += c.up; down += c.down; } catch { /* not a message that we know */ } };
  ws.onerror = () => end('failed'); ws.onclose = () => end(was ? 'closed' : 'failed'); return () => end('closed');
}
