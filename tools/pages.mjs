// The text pages of the site, one for each machine, technology, company, place, diagram, signal topic, packet header and tour, and a list of all pages. tools/site.mjs calls it when it makes the site folder.
// A search engine and a shared link see one address for each thing. Each page has the words and the sources of its drawing, and a link to the drawing.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { homes, title, race, said } from '../src/core/adopt.js';
import { catalogue } from '../src/parts/index.js'; import { FOLDER, pageOf, mistake } from '../src/core/pages.js'; import { APART, ABOUT, go } from '../src/core/doors.js'; import { library, years } from '../src/core/tech.js'; import { fields, text, guide } from '../src/core/bits.js'; import { feeds, STREAM } from '../src/live/desk.js'; import { brief, long, trip } from '../src/core/trip.js'; import { level, far } from '../src/core/reach.js'; import { middle, rain, shares, span, useAt } from '../src/core/spectrum.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = f => path.join(root, f), json = f => JSON.parse(fs.readFileSync(at(`data/${f}.json`), 'utf8')), there = f => fs.existsSync(at(f));
export const HOME = fs.readFileSync(at('index.html'), 'utf8').match(/rel="canonical" href="([^"]+)"/)[1];
const SUITS = Object.fromEntries([...fs.readFileSync(at('src/scenes/index.js'), 'utf8').matchAll(/id: '(\w+)', name: '[^']+', suits: '(\w+)'/g)].map(([, id, s]) => [id, s]));
const KIND = { assembly: ['Machine', 'Machines'], tech: ['Technology', 'Technologies'], stack: ['Company', 'Companies'], section: ['Site', 'Sites'], diagram: ['Diagram', 'Diagrams'], links: ['Topic', 'Topics'], oss: ['Open source', 'Open source'], tour: ['Tour', 'Tours'] };
const LAYERS = [['product', 'Products'], ['data', 'Models and data'], ['platform', 'Platform software'], ['hardware', 'Hardware'], ['sites', 'Sites'], ['network', 'Network'], ['energy', 'Energy']], PROOF = { confirmed: 'Checked by others.', differs: 'Sources differ.', claim: 'Company claim, not confirmed.' };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = u => { if (!/^https?:\/\//.test(u || '')) throw new Error(`not a web address: ${u}`); return esc(u); };
const drawing = (scene, arg) => scene === 'tour' ? `?tour=${arg}` : `#${[scene, SUITS[scene], arg].filter(Boolean).join('-')}`, up = '../../';
/** A link to the text page of a door, or to its drawing when it has no page. */
const link = (door, name) => { const { scene, arg } = go(door), p = pageOf(scene, arg), spot = scene === 'oss' && arg ? `#${arg}` : scene === 'links' && p && !/(headers|failures|security|privacy|states)-/.test(p) && arg.includes('-') ? `#${arg.slice(arg.indexOf('-') + 1)}` : ''; return `<a href="${up}${esc(p ? p + spot : drawing(scene, arg))}">${esc(name)}</a>`; };
const p = s => (s ? `<p>${esc(s)}</p>` : ''), list = l => (l.length ? `<ul>\n${l.map(x => `<li>${x}</li>`).join('\n')}\n</ul>` : ''), part = (title, body) => (body ? `<h2>${title}</h2>\n${body}` : '');
const sources = refs => part('Sources', list([...new Map(refs.filter(r => r?.url).map(r => [r.url, r])).values()].map(r => `<a href="${url(r.url)}" rel="noopener">${esc(r.title)}</a>${r.publisher ? `, ${esc(r.publisher)}` : ''}`)));
/** At most so many letters, cut after a sentence or a word. */
export const short = (s, n = 160) => { if (s.length <= n) return s; const cut = s.slice(0, n + 1), dot = cut.lastIndexOf('. '); return dot > n * .5 ? cut.slice(0, dot + 1) : `${cut.slice(0, cut.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '')}\u2026`; };
const picture = (scene, id) => { const f = `assets/share/${FOLDER[scene]}-${id}.jpg`; return there(f) ? f : null; };

/** The pages of the Topics scene, and a page for each packet header. */
function signals(put, lib) {
  const about = id => (id && lib.has(id) ? `<p>${link(`tech:${id}`, `Read about: ${lib.get(id).name}`)}</p>` : ''), entry = (x, year, ...body) => `<dt id="${esc(x.id)}">${esc(x.name)}${year ? ` (${esc(year)})` : ''}</dt><dd>${body.join('')}</dd>`, dl = l => `<dl>\n${l.join('\n')}\n</dl>`, quirks = x => (x.quirks || [x.quirk]).filter(Boolean).map(q => p(q.text)).join('');
  for (const [id, name, what] of [['cables', 'Network cables', 'The cables of computer networks, from the thick yellow one of 1980 to glass fiber: how fast they are and how far they reach.'], ['wireless', 'Wireless protocols', 'How devices share the air, from a chat between two coils to satellites: how fast they are, how far they reach and which frequencies they use.']]) {
    const d = json(`signals/${id}`); put('links', id, name, what, null, `${part('One by one', dl(d.items.map(x => entry(x, x.until ? `${x.since} to ${x.until}` : `since ${x.since}`, p(x.what), p(`Standard: ${x.standard}`), x.speed?.text ? p(`Speed: ${x.speed.text}`) : '', x.reach?.text ? p(`Reach: ${x.reach.text}`) : '', quirks(x), about(x.tech)))))}${sources(d.refs)}`);
  }
  const R = json('signals/spectrum'), radios = [...R.items].sort((a, b) => middle(a) - middle(b));
  put('links', 'spectrum', 'Who uses which frequency', `${radios.length} radios on the radio spectrum, from AM radio to the radar of cars: who may send, how busy each band is, and what disturbs it.`, null, `${part('One by one', dl(radios.map(x => { const u = useAt(x, R.use), r = rain(middle(x)), o = shares(x, radios); return entry(x, span(x), p(x.harm), p(`Who may send: ${x.open ? 'everybody, within power limits' : 'only those with a right to this band'}.`), o.length ? p(`Same frequencies: ${o.map(y => y.short).join(', ')}.`) : '', u ? p(`How busy: ${u.percent}% (${u.ref ? 'Barcelona, 2010' : 'Chicago, 2005'}).`) : '', r != null && r >= .1 ? p(`Heavy rain takes ${+r.toPrecision(2)} dB on each kilometer.`) : '', about(x.tech)); })))}${part('How busy each band is', `${p(R.layers[0].text)}<ul>\n${R.use.map(u => `<li>${esc(span(u))}, ${esc(u.name)}: ${u.percent}%</li>`).join('\n')}\n</ul>`)}${part('What disturbs a signal', `${p(R.layers[1].text)}${p(R.layers[2].text)}${p(R.rule.text)}`)}${sources(R.refs)}`);
  const N = json('signals/interference');
  put('links', 'interference', N.title, `${N.items.length} ways to get a message through noise, from the coaxial cable of 1880 to the codes of 5G.`, null, `<p><a href="${up}${esc(drawing('links', 'interference-bench'))}">Break the bits of a message, and see what each code repairs</a>.</p>${N.kinds.map(k => part(esc(k.name), dl(N.items.filter(x => x.kind === k.id).sort((a, b) => a.since - b.since).map(x => entry(x, x.since, p(x.what), p(x.more?.text), about(x.tech)))))).join('\n')}${sources(N.refs)}`);
  const J = json('signals/connect');
  put('links', 'connect', `${J.title}: a game with radios`, `${J.jobs.length} jobs at real places. Choose a radio and put the antenna where it reaches every device over the hills and houses.`, null, `${part('The jobs', dl(J.jobs.map(j => entry(j, j.where, p(j.story), p(`It needs: ${j.needs.join('. ')}.`), `<p><a href="${up}${esc(drawing('links', `connect-${j.id}`))}">Play this job</a>.</p>`))))}${part('The radios', dl(J.radios.map(r => entry(r, '', p(r.text)))))}${sources(J.refs)}`);
  const O = json('oncall/index');
  put('links', 'oncall', `${O.title}: a game with alerts`, `${O.cases.length} incidents. Read the alert, look at the parts of the system, name the cause and choose the repair.`, null, `${part('The incidents', dl(O.cases.map(c => entry(c, c.at, p(c.alert), p(json(`oncall/${c.id}`).what), `<p><a href="${up}${esc(drawing('links', `oncall-${c.id}`))}">Take the call</a>.</p>`))))}${sources(O.refs)}`); // the text page does not give the causes away
  const G = json('protect'), tale = new Map(json('privacy').items.map(x => [x.id, x.name])), does = { stops: 'stops it', helps: 'makes it weaker' };
  put('links', 'protect', G.title, `${G.steps.length} steps against tracking, and what each one does to ${tale.size} true stories.`, null, `${part('The steps', dl(G.steps.map(s => entry(s, '', p(s.do), list(Object.entries(s.acts).map(([id, a]) => `${link(`links:privacy-${id}`, tale.get(id))}: ${does[a.does]}. ${esc(a.why)}`)), p(`What it does not do: ${s.limit}`)))))}${part('No step of your own helps here', list(G.open.map(o => `${link(`links:privacy-${o.id}`, tale.get(o.id))}: ${esc(o.why)}`)))}${p('What a step does to a story is a conclusion of this page from the sources.')}${sources(G.refs)}`);
  put('links', 'live', 'Operations room, live', 'A network operations center (NOC) and a security operations center (SOC) in one room, with public feeds that your browser reads now.', null, `${p('The numbers are only in the live drawing. This page lists the feeds and their rules.')}${part('The feeds', dl(Object.entries(feeds).map(([id, f]) => entry({ id, name: f.credit }, '', p(f.rule), `<p><a href="${f.page}">${esc(f.credit)}</a>, ${esc(f.licence)}</p>`))))}${p(`Also in the room: the status pages of network providers, the connectivity of countries, space weather, and a stream of route changes from the ${STREAM.credit}, which starts after a button press.`)}`);
  const F = json('signals/opensource');
  put('oss', '', F.title, `${F.items.length} open source projects, what each one does, and what runs on it.`, null, `${F.kinds.map(k => part(esc(k.name), dl(F.items.filter(x => x.kind === k.id).sort((a, b) => a.since - b.since).map(x => entry(x, x.when || x.since, p(x.what), p(`Used in: ${x.used.text}`), p(x.more.text), p(`License: ${x.license}`), x.closed ? p(`${x.closed.name}: ${x.closed.says}`) : '', x.call ? p(`${x.call.year}, ${x.call.who} ${x.call.what}: ${x.call.facts.map(([t]) => t).join(' ')} ${x.call.reason}`) : '', about(x.tech)))))).join('\n')}${part(esc(F.clash.title), F.clash.text.map(([t]) => p(t)).join('\n'))}${sources(F.refs)}`);
  const Y = json('signals/displays'), kin = new Map(['hardware'].flatMap(f => json(`tech/${f}`).items).map(x => [x.id, x]));
  put('links', 'displays', Y.title, `${Y.items.length} screens from ${Math.min(...Y.items.map(x => x.since))} to today and how many points each one has, and ${Y.kinds.flatMap(k => k.tech).length} kinds of displays.`, null, `${Y.rows.map(k => part(esc(k.name), dl(Y.items.filter(x => x.kind === k.id).map(x => entry(x, x.since, p(`${x.w} x ${x.h} points. ${x.what}`), p(x.more.text), about(x.tech)))))).join('\n')}${p(Y.giant.text)}${Y.kinds.map(k => part(esc(k.name), list(k.tech.map(t => link(`tech:${t}`, kin.get(t).name))))).join('\n')}${sources(Y.refs)}`);
  const C = json('signals/chip');
  put('links', 'chip', C.title, `${C.items.length} steps from a piece of rock to a finished chip, and the loop that builds its layers.`, null, `${C.kinds.map(k => part(esc(k.name), dl(C.items.filter(x => x.kind === k.id).map(x => entry(x, '', p(x.what), x.facts.length ? list(x.facts.map(f => `${esc(f.name)}: ${esc(f.text)}`)) : '', p(x.more.text), about(x.tech)))))).join('\n')}${p(C.air.text)}${sources(C.refs)}`);
  const S = json('adoption'), us = homes(S), quick = race(S);
  put('links', 'spread', 'How fast technologies spread', `${us.length} technologies in the United States, from the telephone to the tablet, and how many years each one needed to reach half.`, null, `${part('From 10% to 50%', list(quick.map(r => esc(`${title(r.i)}: ${r.years} years, ${r.from} to ${r.to}`))))}${part('One by one', dl(us.map(x => { const [a, z] = [x.points[0], x.points.at(-1)]; return entry({ id: x.id, name: title(x) }, '', p(`${a[0]}: ${said(a[1], x.unit)}. ${z[0]}: ${said(z[1], x.unit)}.`), p(`${x.counts}.`), ...x.shows.map(about)); })))}${sources(us.map(x => S.refs[x.ref]))}`);
  const Q = json('signals/materials'), M = json('heat/index').maps;
  put('links', 'materials', Q.title, `${Q.items.length} raw materials, what each one does in technology, and the countries that it comes from.`, null, `${Q.kinds.map(k => part(esc(k.name), dl(Q.items.filter(x => x.kind === k.id).sort((a, b) => a.since - b.since).map(x => { const m = M.find(m => m.id === `mine-${x.id}`); return entry(x, x.when || x.since, p(x.what), p(x.more.text), m ? `<p><a href="${up}${esc(drawing('world', `heat-${m.id}`))}">Shares of the world in ${m.year}</a>: ${esc(m.top.map(([c, v]) => `${c} ${+v.toFixed(v < 10 ? 1 : 0)}%`).join(', '))}.</p>` : '', about(x.tech)); })))).join('\n')}${sources(Q.refs)}`);
  const P = json('protocols/protocols'), H = json('protocols/headers'), A = json('protocols/addresses'), head = new Map(H.items.map(h => [h.id, h])), bytes = n => `${n} ${n === 1 ? 'byte' : 'bytes'}`;
  put('links', 'protocols', 'Network protocols', `${P.items.length} rules for how machines talk, by layer and year. Each layer uses the ones below it.`, null, `${P.layers.map(l => part(esc(l.name), dl(P.items.filter(x => x.layer === l.id).sort((a, b) => a.since - b.since).map(x => entry(x, `since ${x.since}`, p(x.what), x.port ? p(`Port ${x.port}`) : '', x.header ? `<p>${link(`links:headers-${x.header}`, 'See its header, bit by bit')}</p>` : ''))))).join('\n')}${sources(P.refs)}`);
  put('links', 'packets', 'Packets inside packets', 'Each layer of a network puts its own header around the data of the layer above. These examples show how much of a packet is load.', null, `${H.packets.map(k => { const all = [...k.parts, ...k.tail.map(t => [0, t[2]])].reduce((n, x) => n + x[1], k.data[1]); return `<h2 id="${k.id}">${esc(k.name)}</h2>${p(k.what)}${p(`On the wire: ${bytes(all)}. The load: ${bytes(k.data[1])}, ${Math.round(k.data[1] / all * 100)}% of it.`)}<ol>${k.parts.map(([id, n, note]) => `<li>${link(`links:headers-${id}`, head.get(id).name)}: ${bytes(n)}${note ? ` (${esc(note)})` : ''}</li>`).join('')}<li>${esc(k.data[0])}: ${bytes(k.data[1])}</li>${k.tail.map(t => `<li>${esc(t[0])}: ${bytes(t[2])}</li>`).join('')}</ol>`; }).join('\n')}${sources(H.packets.map(k => H.refs[k.ref]))}`);
  put('links', 'headers', 'Packet headers', `${H.items.length} headers with the bytes of a real example: what each field is for, and what it says.`, null, part('All headers', list(H.items.map(h => link(`links:headers-${h.id}`, h.name)))));
  for (const h of H.items) {
    const inside = H.packets.filter(k => k.parts.some(q => q[0] === h.id));
    put('links', `headers-${h.id}`, h.name, h.what, null, `<p class="soft">Since ${h.since}. Rules: ${esc(h.standard)}. Length: ${esc(h.length?.replace(/ The drawing.*/, '') || `${bytes(h.hex.length / 2)}.`)}</p>${p(`Example: ${h.example}`)}${part('How to read it', `<ul>${guide(h).map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ul>`)}${part('Its place in a packet', `<p>${[...h.nest.in.map(id => link(`links:headers-${id}`, head.get(id).short)), esc(h.short), 'its content'].join(' › ')}</p>${p(`Before it: ${h.nest.named}`)}${p(`After it: ${h.nest.next}`)}`)}${part('Its fields', dl(fields(h).map(f => `<dt>${esc(f.name)} (${f.bits === 1 ? '1 bit' : `${f.bits} bits`})</dt><dd>${p(f.means)}${p(`In the example: ${text(f)}${f.says ? ` (${f.says})` : ''}`)}</dd>`)))}${p(h.tail?.means)}${part('Good to know', p(h.quirk.text))}${part('Packets that have it', list(inside.map(k => link(`links:packets-${k.id}`, k.name))))}${about(h.tech)}<p>${link('links:headers', 'All packet headers')}</p>${sources([...new Set([h.ref, h.quirk.ref, h.nest.ref, H.order])].map(i => H.refs[i]))}`);
  }
  const when = d => new Date(`${d}T00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }), refs = (F, x) => sources([x.ref, x.quote?.ref, ...x.chain.map(c => c.ref), x.after?.ref, x.quirk?.ref].map(i => F.refs[i]));
  for (const [id, title, about, all] of [['failures', 'Famous failures', n => `${n} failures of technology and their causes, from a lost line in 1962 to a file that was too long in 2025.`, 'All failures'], ['security', 'Famous security events', n => `${n} attacks on computers: how each one went through the system, and what would stop it.`, 'All security events'], ['privacy', 'Who follows you', n => `${n} true stories of tracking, ads and surveillance: who gets the data about you, and what would stop it.`, 'All stories of tracking'], ['states', 'When states use the network', n => `${n} true stories of censorship, espionage, disruption and drones: what happened, step by step, and what would stop it.`, 'All stories of states']]) {
    const F = json(id); put('links', id, title, about(F.items.length), null, F.kinds.map(k => part(esc(k.name), list(F.items.filter(x => x.kind === k.id).map(x => `${link(`links:${id}-${x.id}`, `${x.name}, ${x.year}`)}: ${esc(x.what)}`)))).join('\n'));
    for (const x of F.items) put('links', `${id}-${x.id}`, x.name, x.what, null, `<p class="soft">${x.when ?? when(x.date)}</p>${p(x.story)}${x.quote ? `<blockquote>${p(x.quote.text)}<cite>${esc(x.quote.by)}</cite></blockquote>` : ''}${p(id === 'privacy' || id === 'states' ? x.cost : `Harm: ${x.cost}`)}${part(id === 'failures' ? 'The causes, one after the other' : 'What happened, one step after the other', `<ol>\n${x.chain.map(c => `<li><b>${esc(c.name)}.</b> ${esc(c.text)}${c.stop ? ` <i>What would stop it:</i> ${esc(c.stop)}` : ''}</li>`).join('\n')}\n</ol>`)}${p(x.after?.text)}${p(x.quirk?.text)}${p('"What would stop it" is a conclusion of this page from the sources.')}${part('Read on', list([...x.doors.map(([d, n]) => link(d, n)), link(`links:${id}`, all)]))}${refs(F, x)}`);
  }
  put('links', 'addresses', 'Addresses over time', `${A.items.length} ways to say where a message goes, from the first telephone numbers to IPv6.`, null, `${part('One by one', dl(A.items.map(x => entry(x, `since ${x.since}`, p(x.what), p(`Example: ${x.example}`), p(x.note), quirks(x), about(x.tech)))))}${sources(A.refs)}`);
}

/** All pages as { path, scene, id, name, what, image, body }. */
export async function things() {
  const out = [], ways = json('ways'), put = (scene, arg, name, what, image, body, id = arg) => out.push({ path: pageOf(scene, arg), scene, arg, id, name, what, image, body });
  const back = (w = {}, skip) => part('Where it appears', ['inside', 'diagrams', 'signals', 'failures', 'security', 'privacy', 'states', 'companies', 'places'].flatMap(k => w[k] || []).length ? list(['inside', 'diagrams', 'signals', 'failures', 'security', 'privacy', 'states', 'companies', 'places'].flatMap(k => w[k] || []).filter(([d]) => d !== skip).map(([d, n]) => link(d, n))) : '');
  const lib = await library(async f => json(f)), known = new Map(json('diagrams/index').diagrams.map(d => [d.id, d.name]));
  const nets = json('connections'), stop = s => (/[.!?]$/.test(s) ? s : `${s}.`), joined = id => part('How it connects', nets.items[id] ? `<dl>\n${nets.items[id].map(c => `<dt>${esc(c.name)}</dt><dd>${c.kind === 'radio' ? p(`${stop(c.power)} In free space: ${c.at.map(m => `${far(m)}, ${Math.round(level(c, m))} dBm`).join('; ')}.`) : p(`Speed: ${stop(c.speed)}${c.reach ? ` Reach: ${stop(c.reach)}` : ''}`)}${p(c.note)}</dd>`).join('\n')}\n</dl>\n<p><a href="${up}${esc(drawing('assembly', `${id}-connections`))}">See the drawing of its connections</a>.</p>` : '');
  const netRefs = id => [...new Set((nets.items[id] || []).flatMap(c => [c.ref, c.reachRef, c.noteRef, c.kind === 'radio' ? nets.loss : null]))].map(i => nets.refs[i]);
  for (const { id, name } of catalogue) {
    const { meta } = await import(`../src/parts/${id}.js`), notes = there(`data/parts/${id}.json`) ? json(`parts/${id}`) : { parts: {}, refs: [] }, about = ABOUT[id] && lib.get(ABOUT[id]);
    put('assembly', id, name, meta.caption, picture('assembly', id), `${about ? `<p>The technology: ${link(`tech:${about.id}`, about.name)}.</p>` : ''}${part('Its parts', Object.keys(notes.parts).length ? `<dl>\n${Object.entries(notes.parts).map(([n, x]) => `<dt>${esc(n)}</dt><dd>${p(x.why)}${p(x.fact?.text)}</dd>`).join('\n')}\n</dl>` : '')}${joined(id)}${back(ways.machines[id])}${sources([...notes.refs, ...netRefs(id), ...(notes.refs.length ? [] : (meta.source || []).map(u => ({ url: u, title: u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] })))])}`);
  }
  const REL = { earlier: 'Before it', later: 'After it', instead: 'In place of it', madeOf: 'It uses', usedBy: 'Used by' }, number = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 });
  for (const x of lib.values()) {
    const machine = APART[x.id], other = x.specs?.other || [];
    put('tech', x.id, x.name, x.what, (machine && picture('assembly', machine)) || null, `<p class="soft">In use ${esc(years(x))}.</p>${part('How it works', p(x.how))}${machine ? `<p>${link(`assembly:${machine}`, 'See the machine and its parts')}.</p>` : ''}${part('Numbers', list(other.map(o => `${esc(o.name)}: ${esc(typeof o.value === 'number' ? number.format(o.value) : o.value)} ${esc(o.unit || '')}`)))}${part('Good to know', list(x.quirks.map(q => esc(q.text))))}${part('Related technologies', Object.entries(REL).filter(([k]) => x.rel[k].length).map(([k, t]) => `<h3>${t}</h3>${list(x.rel[k].map(y => link(`tech:${y.id}`, y.name)))}`).join('\n'))}${back(ways.tech[x.id])}${sources([...x.refs, ...x.quirks.map(q => q.ref)])}`);
  }
  for (const c of json('companies/index').companies) {
    const d = json(`companies/${c.id}`), layer = (id, title) => { const l = d.components.filter(x => x.layer === id); return l.length ? `<h3>${title}</h3><dl>${l.map(x => `<dt>${esc(x.name)}</dt><dd>${p(x.what)}${x.check ? `<p class="soft">${esc(PROOF[x.check.kind])} ${esc(x.check.text)}</p>` : ''}</dd>`).join('\n')}</dl>` : ''; };
    put('stack', c.id, c.name, d.summary, picture('stack', c.id), `<p class="soft">Head office: ${esc(d.hq.city)}. State of ${esc(d.asOf)}. From public records.</p>${part('Good to know', p(d.quirk?.text))}${part('Its technology', LAYERS.map(l => layer(...l)).join('\n'))}${part('What is not published', list((d.gaps || []).map(esc)))}${sources(d.refs)}`);
  }
  for (const s of json('places/index')) put('section', s.id === 'marseille' ? '' : s.id, s.name, s.why, picture('section', s.id), `<p class="soft">${esc(s.country)}. The map shows ${s.size.map(n => n / 1000).join(' by ')} km.</p>`, s.id);
  for (const { id } of json('diagrams/index').diagrams) if (pageOf('diagram', id)) {
    const d = json(`diagrams/${id}`); if (d.live) continue;
    put('diagram', id, d.name, d.what, picture('diagram', id), `${part(d.group === 'trouble' ? 'What goes wrong, and the repair' : 'How it works', d.how?.length ? `<ol>\n${d.how.map(h => `<li>${esc(h.text)}</li>`).join('\n')}\n</ol>` : '')}${part('Good to know', list((d.quirks || []).map(q => esc(q.text))))}${part('Technologies in it', list((d.tech || []).filter(t => lib.has(t)).map(t => link(`tech:${t}`, lib.get(t).name))))}${part('See also', list((d.see || []).filter(s => known.has(s)).map(s => link(`diagram:${s}`, known.get(s)))))}${sources(d.refs || [])}`);
  }
  signals(put, lib);
  const meter = (stops, i) => { const m = trip(stops, i); return m ? `<p class="soft">Carried by ${m.by}. Way so far: ${long(m.km)}. At least ${brief(m.ms)}.</p>` : ''; };
  // A tour: its stops in order. Each has its text, a link to the stop in the 3D drawing, and a link to the text page of what it shows.
  const page = new Map(out.map(t => [t.path, t]));
  for (const t of json('tours').tours) {
    const seen = t.stops.map(([d]) => { const { scene, arg } = go(d); return page.get(pageOf(scene, arg)); });
    put('tour', t.id, t.name, t.what, seen.find(x => x?.image)?.image || null, part(`Its ${t.stops.length} stops`, `<ol>\n${t.stops.map(([d, says], i) => `<li>${p(says)}${meter(t.stops, i)}<p><a href="${up}${esc(drawing('tour', `${t.id}.${i + 1}`))}">Open stop ${i + 1}</a>${seen[i] ? ` \u00b7 ${link(d, `Read about: ${seen[i].name}`)}` : ''}</p></li>`).join('\n')}\n</ol>`) + (t.note ? p(t.note) : ''));
  }
  return out;
}
const frame = ({ title, about, address, image, up: to, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${HOME}${address}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Technoscaper">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${HOME}${address}">
<meta property="og:image" content="${HOME}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${to}src/page.css">
</head>
<body>
<header><a href="${to}">Technoscaper</a><a href="${to}contents/">All pages</a></header>
<main>
${body}
</main>
<footer>Technoscaper is an independent project. The companies and organizations that it shows have no part in it and do not endorse it. The data keeps the licenses of its <a href="https://github.com/dan-petty/technoscaper/blob/main/SOURCES.md">sources</a>. <a href="${esc(mistake(HOME + address, {}))}" rel="noopener">Found a mistake? Tell us</a> on GitHub.</footer>
</body>
</html>
`;
/** The files of all text pages: Map of path -> text. */
export async function pages() {
  const all = await things(), out = new Map();
  for (const t of all) { const to = drawing(t.scene, t.arg), open = `${up}${esc(to)}`, kind = KIND[t.scene][0]; out.set(`${t.path}index.html`, frame({ title: `${t.name} \u00b7 Technoscaper`, about: short(t.what), address: t.path, image: t.image || 'assets/preview.jpg', up, body: `<p class="kind">${kind}</p>\n<h1>${esc(t.name)}</h1>\n${p(t.what)}\n${t.image ? `<a class="picture" href="${open}"><img src="${up}${t.image}" width="1200" height="630" alt="3D drawing: ${esc(t.name)}"></a>\n` : ''}<a class="open" href="${open}">${t.scene === 'tour' ? 'Start the tour' : 'Open the 3D drawing'}</a>\n${t.body}` })); }
  const lists = Object.entries(KIND).map(([scene, [, name]]) => `<h2>${name}</h2>\n<ul class="columns">\n${all.filter(t => t.scene === scene).sort((a, b) => a.name.localeCompare(b.name, 'en')).map(t => `<li><a href="../${t.path}">${esc(t.name)}</a></li>`).join('\n')}\n</ul>`).join('\n');
  out.set('contents/index.html', frame({ title: 'All pages \u00b7 Technoscaper', about: `${all.length} text pages about machines, technologies, companies, sites, diagrams, topics, open source and tours, each with its sources and a 3D drawing.`, address: 'contents/', image: 'assets/preview.jpg', up: '../', body: `<h1>All pages</h1>\n<p>Each page has the words and the sources of one drawing.</p>\n${lists}` }));
  out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'contents/', ...all.map(t => t.path)].map(a => `<url><loc>${HOME}${a}</loc></url>`).join('\n')}\n</urlset>\n`);
  out.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${HOME}sitemap.xml\n`); return out;
}
/** The names at the top of the site folder that these pages make. */
export const TOPS = [...new Set(Object.values(FOLDER)), 'contents', 'sitemap.xml', 'robots.txt'];
