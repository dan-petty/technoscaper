// The page about the visitor: what the own requests of this browser say. All values stay in this tab: nothing is stored or put in the address of the page.
// Only the button asks a service, RIPEstat, because a page cannot read its own public address. Values are data from outside: show them with textContent.
import { alive, NOW } from '../core/nets.js';
const RIPE = 'https://stat.ripe.net/data/', NONE = 'Not told by this browser';
let net = null; // the answer about the address, kept until the tab closes

/** Browser, system and kind of device from the User-Agent text. touch: the number of fingers that the screen feels; an iPad says that it is a Mac. */
export function agent(ua = '', touch = 0) {
  const [, name, version] = [['Edge', /\bEdgA?(?:iOS)?\/(\d+)/], ['Opera', /\bOPR\/(\d+)/], ['Samsung Internet', /\bSamsungBrowser\/(\d+)/], ['Firefox', /\b(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /\b(?:Chrome|CriOS)\/(\d+)/], ['Safari', /\bVersion\/(\d+)[\d.]* .*Safari\//]].map(([n, rx]) => [rx.test(ua), n, ua.match(rx)?.[1]]).find(m => m[0]) || [];
  const pad = /\biPad\b/.test(ua) || (/\bMacintosh\b/.test(ua) && touch > 1), system = pad ? 'iPadOS' : /\biPhone\b/.test(ua) ? 'iOS' : /\bAndroid\b/.test(ua) ? 'Android' : /\bWindows\b/.test(ua) ? 'Windows' : /\bCrOS\b/.test(ua) ? 'ChromeOS' : /\bMacintosh\b/.test(ua) ? 'macOS' : /\bLinux\b/.test(ua) ? 'Linux' : '';
  return { name: name || '', version: version || '', system, kind: pad || (/\bAndroid\b/.test(ua) && !/\bMobile\b/.test(ua)) ? 'tablet' : /\bMobile\b|\biPhone\b/.test(ua) ? 'phone' : 'computer' };
}
/** The data center in an X-Served-By header. With several servers, the last one is the nearest to the visitor. */
export const edge = served => served?.split(',').at(-1).trim().match(/-([A-Z]{3})$/)?.[1] || '';
const PROTOCOL = { h3: 'HTTP/3', h2: 'HTTP/2', 'http/1.1': 'HTTP/1.1' };
/** The requests to one company: { n, protocol, wait, kb, hidden }. wait: the middle time to the first byte in ms. hidden: the server does not let a page read the times. */
export function trip(entries) {
  const seen = entries.filter(e => e.responseStart > 0 && e.requestStart > 0), waits = seen.map(e => e.responseStart - e.requestStart).sort((a, b) => a - b), sent = seen.filter(e => e.transferSize > 0);
  return { n: entries.length, protocol: PROTOCOL[entries.find(e => PROTOCOL[e.nextHopProtocol])?.nextHopProtocol] || '', wait: waits.length ? Math.round(waits[waits.length >> 1]) : null, kb: Math.round(sent.reduce((n, e) => n + e.transferSize, 0) / 1000), hidden: entries.length > 0 && !seen.length };
}
/** What each page can read at once, without a request. */
export const browser = (n = navigator) => ({ ua: n.userAgent, ...agent(n.userAgent, n.maxTouchPoints), langs: [...(n.languages || [])], gpc: n.globalPrivacyControl === true, screen: `${screen.width} × ${screen.height}`, zone: Intl.DateTimeFormat().resolvedOptions().timeZone, touch: n.maxTouchPoints > 0, net });
/** Everything that this browser tells, without a request to anybody new. */
async function read() {
  const n = navigator, c = n.connection, all = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')], at = rx => trip(all.filter(e => { try { return rx.test(new URL(e.name).host); } catch { return false; } }));
  const ask = url => fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(1500) }).then(r => edge(r.headers.get('x-served-by')), () => ''), code = all.find(e => /^https:\/\/cdn\.jsdelivr\.net\/.*three\.module/.test(e.name))?.name;
  const [here, there] = await Promise.all([ask(location.pathname), code ? ask(code) : '']), own = location.host.replace(/[.\\]/g, '\\$&'); let from = ''; try { from = document.referrer && new URL(document.referrer).host; } catch { /* not an address */ }
  return { ...browser(n), from, dense: devicePixelRatio, cores: n.hardwareConcurrency, memory: n.deviceMemory,
    link: c ? { type: c.type, speed: c.effectiveType, rtt: c.rtt } : null, site: { ...at(new RegExp(`^${own}$`)), edge: here }, lib: { ...at(/^cdn\.jsdelivr\.net$/), edge: there }, font: at(/^fonts\.(googleapis|gstatic)\.com$/) };
}
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
/** One line about a trip. */
const told = t => (!t.n ? 'No request in this visit' : [count(t.n, 'request'), t.protocol, t.hidden ? 'times hidden' : t.wait != null && `${t.wait} ms to the first byte`, t.edge && `data center ${t.edge}`].filter(Boolean).join(', '));
/** The tables of the page: [title, [[name, value], ...]]. */
export const tables = f => [
  ['Sent with each request', [['Browser', [f.name, f.version].filter(Boolean).join(' ') || 'Unknown'], ['System', f.system || 'Unknown'], ['Languages', f.langs.join(', ') || NONE], ['Came from', f.from || 'No page named'], ['Do not sell or share', f.gpc ? 'Requested' : 'No signal'], ['Full name of the browser', f.ua]]],
  ['Told to any page that asks', [['Screen', `${f.screen}${f.dense && f.dense !== 1 ? `, scale ${Math.round(f.dense * 100) / 100}` : ''}`], ['Touch', f.touch ? 'Yes' : 'No'], ['Processor threads', f.cores || NONE], ['Memory', f.memory ? `About ${f.memory} GB` : NONE], ['Time zone', f.zone || NONE], ['Speed class', f.link?.speed ? `Like ${f.link.speed.toUpperCase()}${f.link.rtt ? `, about ${f.link.rtt} ms round trip` : ''}` : NONE]]],
  ['How your requests went', [['This site', told(f.site)], ['jsDelivr', told(f.lib)], ['Google Fonts', told(f.font)]]],
  ...(f.net ? [['Your public address', [['Address', f.net.ip], ['Block', f.net.block || 'Not found'], ['Network', f.net.asn ? `AS${f.net.asn} ${f.net.holder}` : 'Not found'], ['Country, a guess', f.net.country || 'Not found']]]] : []),
];
const MODEL = { phone: ['Your phone', 'phone', 'assembly:phone'], tablet: ['Your tablet', 'phone', 'assembly:phone'], computer: ['Your computer', 'computer', 'assembly:towerpc'] };
/** The diagram of data/diagrams/you.json with the values of this visitor. */
export function fill(d, f) {
  const [device, model, machine] = MODEL[f.kind], cell = f.link?.type === 'cellular', wifi = f.link?.type === 'wifi', six = f.net?.ip.includes(':'), fast = f.site.protocol === 'HTTP/3' || f.lib.protocol === 'HTTP/3';
  const also = { device: `${f.system || 'The system is unknown'}, screen ${f.screen}.`, browser: `Yours says: ${[f.name, f.version].filter(Boolean).join(' ') || 'no known name'}.`, site: `${told(f.site)}.`, lib: `${told(f.lib)}.`, font: `${told(f.font)}.`, ...(f.net ? { addr: `Yours is ${f.net.ip}${f.net.holder ? `, in the network ${f.net.holder}` : ''}.` } : {}) };
  const label = { device, browser: f.name || 'Your browser', link: cell ? 'Mobile network' : wifi ? 'Wi-Fi' : 'Your connection' }; // fixed words only: a text from outside never gets into the Mermaid text
  return { ...d, text: d.text.replace(/\b(device|browser|link)\[[^\]]+\]/g, (_, id) => `${id}[${label[id]}]`), draw: { ...d.draw, device: model, link: cell ? 'mast' : 'router' },
    notes: Object.fromEntries(Object.entries(d.notes).map(([id, n]) => [id, also[id] ? { ...n, text: `${n.text} ${also[id]}` } : n])),
    doors: { ...d.doors, device: machine, browser: fast ? 'tech:quic-http3' : d.doors.browser, link: cell ? 'tech:cellular-4g' : wifi ? 'tech:wifi' : d.doors.link, addr: six ? 'tech:ipv6' : d.doors.addr }, tech: [...d.tech, ...(fast ? ['quic-http3'] : []), ...(six ? ['ipv6'] : [])] };
}
const json = (name, q = '') => fetch(`${RIPE}${name}/data.json${q}`, { signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(r => r.data);
/** The public address, its block, the network that announces it, and a rough place. */
async function look() {
  const { ip } = await json('whats-my-ip'); if (!/^[\da-f:.]{3,45}$/i.test(ip || '')) throw new Error('no address'); const q = `?resource=${encodeURIComponent(ip)}`, [p, g] = await Promise.all([json('prefix-overview', q).catch(() => null), json('maxmind-geo-lite', q).catch(() => null)]), a = p?.asns?.[0], at = g?.located_resources?.[0]?.locations?.[0], cc = at?.country, beside = a ? await json('asn-neighbours', `?resource=AS${+a.asn}`).catch(() => null) : null;
  let country = ''; try { country = /^[A-Z]{2}$/.test(cc) ? new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) : ''; } catch { country = cc; } return { ip, block: a ? p.resource : '', asn: a?.asn, holder: a?.holder || '', country, place: Number.isFinite(at?.latitude) && Number.isFinite(at?.longitude) ? { lat: at.latitude, lon: at.longitude } : null, up: (beside?.neighbours || []).filter(n => n.type === 'left').sort((x, y) => y.power - x.power).map(n => n.asn) };
}
/** Ask RIPEstat once, for this page and for the globe. */
export const asked = () => !!net, ask = async () => (net ??= await look());
export const ASKS = 'This asks RIPEstat, a free service of the European address registry RIPE NCC. It then sees your address, as each site that you visit does.', FAILED = 'RIPEstat did not answer. A blocker or the network can be the cause.';
/** Where the visitor is, roughly: from the public address after the visitor asked for it, else from the time zone. Null when neither names a place. */
export function spot(zones, zone = Intl.DateTimeFormat().resolvedOptions().timeZone, known = net) { const z = zones?.[zone]; return known?.place ? { ...known.place, from: 'from your public address' } : z ? { lat: z[0], lon: z[1], from: 'from your time zone' } : null; }
const NEAR = 300; // km
/** The backbones that belong to the visitor: { list, why }. The own network and the carriers that it connects to come from the routes of the internet; without them, the lines that pass nearby. far(place, network): km to the nearest city of a network. */
export function lines(networks, asn, place, far, known = net) {
  const now = networks.filter(n => alive(n, NOW) && n.state !== 'cut'), of = a => now.find(n => asn[n.id]?.includes(a)), own = known?.asn && of(known.asn), up = [...new Set((known?.up || []).map(of).filter(Boolean))].filter(n => n !== own).slice(0, 6), who = known?.holder || 'your provider';
  if (own || up.length) return { list: [...(own ? [own] : []), ...up], why: `${own ? `Your address belongs to this network: ${own.name}. ` : ''}${up.length ? `The routes of the internet show that ${own ? 'it' : who} connects to ${up.length === 1 ? 'the network' : 'the networks'} below.` : ''} Which one carries a request can change at any time.` };
  const near = place ? now.filter(n => n.kind !== 'research').map(n => [far(place, n), n]).filter(([d]) => d < NEAR).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, n]) => n) : []; // a research network does not serve homes
  return { list: near, why: `${known ? 'The network of your provider has no known link to a network on this map. ' : ''}${near.length ? `These networks have a city within ${NEAR} km of you. That does not show that your requests use them.` : place ? `No network on this map has a city within ${NEAR} km of you.` : 'Your time zone does not name a place.'}` };
}
/** Returns the filled page. panel(again): the tables, the button and the links. again(): draws the page anew. */
export default async function live(d, open) {
  const f = await read(), el = (t, text, o = {}) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o), away = (text, href) => { const li = el('li'); li.append(el('a', text, { href, target: '_blank', rel: 'noopener noreferrer' })); return li; };
  return { ...fill(d, f), panel: again => {
    const box = el('div', null, { className: 'client' }); for (const [title, rows] of tables(f)) { const t = el('table'); t.append(el('caption', title), ...rows.map(([k, v]) => { const tr = el('tr'); tr.append(el('th', k, { scope: 'row' }), el('td', v)); return tr; })); box.append(t); }
    if (!f.net) { const b = el('button', 'Look up my public address', { type: 'button' }), p = el('p', ASKS); b.onclick = async () => { b.disabled = true; b.textContent = 'Asking…'; try { await ask(); again(); } catch { b.disabled = false; b.textContent = 'Try again'; p.textContent = FAILED; } }; box.append(b, p); }
    const map = el('button', 'See yourself on the globe', { type: 'button' }), row = el('p'); map.onclick = () => open({ scene: 'world', arg: 'you' }); const ads = el('button', 'See what an ad auction tells about you', { type: 'button' }); ads.onclick = () => open({ scene: 'links', arg: 'privacy-auction' }); row.append(map, ' ', ads); box.append(row);
    const ul = el('ul'); ul.append(...(f.net ? [away('Your address at RIPEstat', `https://stat.ripe.net/resource/${encodeURIComponent(f.net.ip)}`)] : []), ...(f.net?.asn ? [away('Your network at RIPEstat', `https://stat.ripe.net/resource/AS${+f.net.asn}`)] : []), away('Test your browser against trackers: Cover Your Tracks, EFF', 'https://coveryourtracks.eff.org/'), away('How rare is your browser: AmIUnique', 'https://amiunique.org/'), away('Map of the edge network of this site: Fastly', 'https://www.fastly.com/network-map')); box.append(el('h3', 'On the internet'), ul); return box;
  } };
}
