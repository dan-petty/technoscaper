// A company under its headquarters: one plate for each layer, from the products at the surface down to the energy.
// Data: data/companies/<id>.json. A block area is in proportion to a published figure. No figure: a dashed outline.
import { cut, line, table } from '../core/plot.js';
import { runs } from '../core/heat.js';
import { icon } from '../parts/icons-tech.js';
import { slab } from './place.js';
import { load, providers } from '../live/status.js';
import { library, mentions, subject } from '../core/tech.js';
import { all, menu } from './companies.js';
import { opens } from '../core/list.js';
import { machine } from '../core/doors.js';
import { machineOf } from '../parts/index.js';
import { tag } from '../core/notes.js';
// Which status feed speaks for which part. The other parts keep the plain link from the data file.
const FEED = { 'amazon/aws': 'aws', 'alphabet/google-cloud': 'google-cloud', 'microsoft/github': 'github', 'microsoft/npm': 'npm' };
const LAYERS = [['product', 'Products'], ['data', 'Models and data'], ['platform', 'Platform software'], ['hardware', 'Hardware'], ['sites', 'Sites'], ['network', 'Network'], ['energy', 'Energy']];
const W = 10, short = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });
/** "$52.5B a year" or "30.8 TWh/year". */
export const amount = s => { if (s.unit === 'MWh/year' && s.value >= 1e6) s = { ...s, value: s.value / 1e6, unit: 'TWh/year' }; const v = short.format(s.value); if (s.value === 1) s = { ...s, unit: s.unit.replace(/^(hour|nanometer|meter|kilometer|day|year|ton|percent)s\b/, '$1') }; return s.unit.startsWith('USD') ? `$${v}${s.unit.slice(3).replace('/', ' a ')}` : s.unit === 'count' ? v : `${v} ${s.unit}`; };
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); if (text != null) e.textContent = text; for (const [k, v] of Object.entries(attrs)) if (v != null) (k in e ? (e[k] = v) : e.setAttribute(k, v)); return e; };
/** The name of a machine: "rack-network-switches" gives Server rack. */
const kind = to => machineOf(to).name;
const web = u => (/^https:\/\//.test(u || '') ? u : null);

/** One company as a model: { root, explode, parts, plates } */
function model(kit, d, hq) {
  const { T, box, at, group, Links, KIND } = kit, root = new T.Group(), plates = [], parts = new Map(), icons = [];
  LAYERS.forEach(([id, name], n) => {
    const list = d.components.filter(c => c.layer === id), g = new T.Group(), cols = Math.max(2, Math.ceil(Math.sqrt(list.length))), rows = Math.max(1, Math.ceil(list.length / cols)), cw = W / cols, cd = Math.min(cw, W / rows), cell = Math.min(cw, cd) * .84, best = {};
    // Areas compare only inside one unit. A bare count can count anything, so it never compares.
    for (const c of list) if (c.size) { const f = c.size.unit; (best[f] ??= { top: 0, n: 0 }).n++; best[f].top = Math.max(best[f].top, c.size.value); } const units = Object.keys(best).filter(u => u !== 'count' && best[u].n > 1).sort((a, b) => best[b].n - best[a].n);
    g.add(Object.assign(at(box(W + .5, .22, W + .5, { tone: .8 }), 0, -.22, 0), {})); g.children[0].userData.label = { name, note: `${list.length} parts. Click to come closer.`, layer: n };
    list.forEach((c, i) => {
      const x = (i % cols + .5) * cw - W / 2, z = (Math.floor(i / cols) + .5 - rows / 2) * cd, u = c.size ? units.indexOf(c.size.unit) : -1, lone = c.size && u < 0, w = cell * (lone ? .5 : c.size ? Math.max(.03, Math.sqrt(c.size.value / best[c.size.unit].top)) : 0), node = at(group(), x, 0, z), h = .3;
      const q = cell / 2, pad = [[-q, .01, -q], [q, .01, -q], [q, .01, q], [-q, .01, q], [-q, .01, -q]]; node.add(new Links([pad], c.size ? 'ghost' : 'assembly', { hidden: 0 })); if (c.size) node.add(box(cell, .008, cell, { tone: .8, cast: false, plain: true })); // the field of a part is not free floor, so the name of the layer does not end on it
      if (c.size) node.add(box(w, h, w, { tone: lone ? .55 : .35, accent: lone ? 0 : Math.min(3, u + 1) })); else node.add(box(cell, .02, cell, { kind: KIND.glass, tone: .9, cast: false }));
      const s = Math.max(cell * .42, Math.min(w, cell) * .62), m = icon(kit, c.icon); m.scale.setScalar(s); m.position.y = c.size && w > s * .9 ? h : .02; if (c.size && w <= s * .9) m.position.set(0, h + .02, 0); node.add(m); icons.push([m, cell * .8]);
      node.userData.part = { name: c.name, note: c.size ? `${amount(c.size)}: ${c.size.measure}, ${c.size.asOf}` : 'No size given', id: c.id }; g.add(node); parts.set(c.id, { c, node, n });
    });
    root.add(g); plates.push({ id, name, g, list });
  });
  const wires = new Links([], 'signal', { hidden: .55 }), spine = new Links([], 'guide'); root.add(spine, wires); const roof = hq && group(hq.root), pin = hq && group(at(kit.cyl(.13, .13, 6, { tone: .1, cast: false }, 8), 0, 0, 0), at(kit.ball(.8, { accent: 1, tone: .3, cast: false }), 0, 6.2, 0) /* taller than the towers, so that it stands out on every map */); if (roof) { pin.position.y = hq.t.land(0, 0); /* the middle of the map is the building */ roof.add(pin); roof.scale.setScalar((W + .5) / (2 * hq.W)); roof.userData.label = { name: d.hq.name, note: `${d.hq.city}. Relief and photo of the real place.`, enter: { scene: 'section', arg: `hq-${d.id}` } }; root.add(roof); } let chosen = null;
  const top = p => { const v = p.node.position.clone().add(p.node.parent.position); v.y += .5; return v; };
  root.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.cast = false; }); // area is data here: a shadow on a plate would look like a share of it
  const m = {
    root, plates, parts, top, pin, turn: [1, -1], down(on, az) { for (const [o, size] of icons) kit.lie(o, on, size, az); },
    /** The plates go apart to the left and to the right of the picture, whatever the direction of the view. */
    follow(az) { const u = Math.SQRT2 * Math.cos(az), v = -Math.SQRT2 * Math.sin(az); if (Math.hypot(u - m.turn[0], v - m.turn[1]) < .004) return false; m.turn = [u, v]; m.explode(m.at ?? 1); return true; },
    /** Icons are thin outlines from far away; the layer that you look at gets all its detail. */
    detail(n) { for (const p of parts.values()) p.node.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.plain = p.n !== n; }); },
    explode(t) { // first straight down, then to the sides, so that a wide screen shows all plates
      const a = Math.min(1, t * 2), b = Math.max(0, t * 2 - 1), e = b * b * (3 - 2 * b);
      m.at = t; const [u, v] = m.turn; plates.forEach(({ g }, i) => { const s = (i % 2 ? 1 : -1) * 4.1 * e; g.position.set(s * u, -i * (1.7 + 3.1 * a + .7 * e), s * v); });
      if (m.plan) { const all = [...(roof ? [roof] : []), ...plates.map(p => p.g)], n = Math.ceil(Math.sqrt(all.length)), P = W + 1.6; all.forEach((g, i) => g.position.set((i % n - (n - 1) / 2) * P, 0, (Math.floor(i / n) - (Math.ceil(all.length / n) - 1) / 2) * P)); spine.set([]); m.wire(chosen); return; } // from above all plates lie side by side
      if (roof) { const s = 4.1 * e; roof.position.set(s * u, 1.9 + 3.6 * a + 1.5 * e, s * v); }
      spine.set(e > .01 ? [] : /* apart to the sides, the numbers say the order */ [[1, -1], [-1, 1]].flatMap(([x, z]) => plates.slice(1).map((p, i) => [plates[i].g.position, p.g.position].map(v => [v.x + x * W / 2, v.y, v.z + z * W / 2])))); m.wire(chosen);
    }, roof,
    wire(id) { chosen = id; const p = parts.get(id), out = []; if (p) for (const o of parts.values()) for (const l of o.c.links || []) if ((o === p || l.to === id) && parts.has(l.to)) { const u = top(o), v = top(parts.get(l.to)), mid = u.clone().lerp(v, .5); out.push(o.n === parts.get(l.to).n ? [u, mid.setY(u.y + 1.4), v] : [u, v]); } wires.set(out); },
  };
  return m;
}

/** How far the text of a part is checked: by an independent source, not at all, or it only repeats the company. */
const PROOF = { confirmed: 'Checked by others.', differs: 'Sources differ.', claim: 'Company claim, not confirmed.' };
export const proved = (d, c) => (c.check ? { title: PROOF[c.check.kind], text: c.check.text, ref: c.check.ref } : d.self && c.refs.every(i => d.self.includes(d.refs[i]?.publisher)) ? { title: 'Source:', text: `only ${d.name} itself.` } : null);
/** What the page says about one part, with its sources. */
function panel(d, c, { go, pick, live, close, lib }) {
  const box = el('section', null, { id: 'part-panel' }), ref = i => d.refs[i], add = (...n) => box.append(...n.filter(Boolean)), head = t => el('h3', t);
  const cite = i => { const r = ref(i); if (!r) return null; const a = el('a', r.publisher || 'source', { href: web(r.url), target: '_blank', rel: 'noopener' }); return a; };
  const shut = el('button', 'Close', { type: 'button', className: 'close' }); shut.onclick = close; add(shut, el('h2', c.name), el('p', c.what)); if (c.how) add(head('How it is built'), el('p', c.how));
  const proof = proved(d, c); if (proof) { const p = el('p', null, { className: 'proof' }); p.append(el('b', proof.title), ` ${proof.text}${proof.ref == null ? '' : ' '}`, (proof.ref != null && cite(proof.ref)) || ''); add(p); }
  add(head('Size')); for (const s of [c.size, ...(c.more || [])].filter(Boolean)) { const p = el('p'); p.append(el('b', amount(s)), ` ${s.measure}, ${s.asOf}${s.basis === 'estimate' ? ' (an estimate)' : ''}. `, cite(s.ref) || ''); add(p); } if (!c.size) add(el('p', c.more?.length ? 'No single figure for its size, so the block is an outline.' : 'No figure here, so the block is an outline.'));
  add(head('Status')); const st = live?.(c), sp = el('p'); if (st) sp.append(el('b', st.text), ` ${st.when}. `); if (web(c.status?.url)) sp.append(el('a', 'Open the status page', { href: c.status.url, target: '_blank', rel: 'noopener' }), c.status.covers ? `. ${c.status.covers}` : ''); if (!sp.childNodes.length) sp.textContent = 'No public status page.'; add(sp);
  const uses = (c.links || []).map(l => [l, d.components.find(o => o.id === l.to)]).filter(x => x[1]), used = d.components.flatMap(o => (o.links || []).filter(l => l.to === c.id).map(l => [l, o]));
  for (const [t, list] of [['Uses', uses], ['Used by', used]]) if (list.length) { add(head(t)); const ul = el('ul'); for (const [l, o] of list) { const li = el('li'), b = el('button', o.name, { type: 'button' }); b.onclick = () => pick(o.id); li.append(b, l.why ? `: ${l.why}` : ''); ul.append(li); } add(ul); }
  const tech = mentions(`${c.name} ${c.what} ${c.how || ''}`).map(i => lib.get(i)).filter(Boolean); if (tech.length) { add(head('Related technologies')); const ul = el('ul'); for (const t of tech) { const li = el('li'), b = el('button', t.name, { type: 'button' }); b.onclick = () => go({ scene: 'tech', arg: t.id }); li.append(b, ` since ${t.from}`); ul.append(li); } add(ul); }
  if (c.places?.length) { add(head('Places'), el('p', c.places.slice(0, 12).map(p => p.name).join(', ') + (c.places.length > 12 ? ` and ${c.places.length - 12} more` : ''))); }
  const inside = machine(c); if (inside) { const b = el('button', `Take apart a typical one: ${kind(inside)}`, { type: 'button', className: 'line' }); b.onclick = () => go({ scene: 'assembly', arg: inside }); add(b); }
  add(head('References')); const ol = el('ul'); for (const i of c.refs || []) { const r = ref(i); if (!r) continue; const li = el('li'); li.append(el('a', r.title, { href: web(r.url), target: '_blank', rel: 'noopener' }), ` ${[r.publisher, r.kind, r.date].filter(Boolean).join(', ')}`); ol.append(li); } add(ol);
  return box;
}

/** The range of an estimate of our own. */
export const between = (v, unit) => { const [a, b] = [v.low, v.high].map(value => amount({ value, unit })); return a === b ? 'exact but for rounding' : `between ${a} and ${b}`; };
/** What the page says about the whole company, as rows that open one at a time. */
/** Ten years of money from the annual reports: a chart, what it shows, and the same numbers as a table. */
const LINES = [['revenue', 'Revenue', 'own'], ['research-development', 'Research', 'second'], ['capex', 'Buildings and machines', 'third']];
function history(d, h) {
  if (!h) return []; const cash = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3, style: 'currency', currency: h.unit, currencyDisplay: 'narrowSymbol' }), say = v => (v == null ? null : cash.format(v)), lines = LINES.filter(([k]) => h.values[k]), read = el('p', null, { className: 'read' }), key = el('p', null, { className: 'when keys' }), cuts = h.breaks || [];
  const rows = h.years.map((y, i) => [y, ...lines.map(([k]) => say(h.values[k][i]))]), names = lines.map(([, n]) => n);
  const svg = line({ from: h.years[0], to: h.years.at(-1), year: h.years.at(-1), short: say, lines: lines.map(([k, , look]) => ({ look, runs: cut(runs(h, k), cuts) })), say: p => { const r = rows[h.years.indexOf(p[0])]; read.replaceChildren(el('b', `${r[0]} `), names.map((n, i) => (r[i + 1] ? `${n} ${r[i + 1]}` : '')).filter(Boolean).join(', ')); } });
  for (const [, n, look] of lines) { const k = el('span'); k.append(el('i', null, { className: look }), n); key.append(k); } const note = el('p', `Fiscal years, by the year in which they end.${cuts.length ? ` Dotted: from ${cuts.join(' and ')} on, the reports count the company in another way, for example without a part that it sold, so the years do not compare.` : ''}${d.id === 'linde' ? ' Linde and Praxair merged in October 2018; the years before 2018 are those of Praxair.' : ''} `, { className: 'when' }); note.append(el('a', 'Reports at the SEC', { href: `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${h.cik}`, target: '_blank', rel: 'noopener' }));
  return [read, svg, key, table('Year by year', ['Year', ...names], [...rows].reverse() /* a copy: the chart reads rows by the year */), note];
}
function about(d, { index, measures, links, go, pick, past }) {
  const box = el('section', null, { id: 'part-panel', className: 'parts plain' }), me = index.companies.find(c => c.id === d.id), row = (title, ...inside) => { const r = el('details', null, { name: 'about' }), s = el('summary'); s.append(el('span', title)); r.append(s, ...inside); box.append(r); return r; };
  const cite = r => (r ? el('a', r.publisher || 'source', { href: web(r.url), target: '_blank', rel: 'noopener', title: r.title }) : ''), nth = n => ['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th';
  const trend = history(d, past); if (trend.length) { const s = el('section', null, { className: 'trend' }); s.append(...trend); box.append(s); }
  if (d.quirk) { const p = el('p', `${d.quirk.text} `); p.append(cite(d.refs[d.quirk.ref])); const wiki = el('p'); if (d.wiki) wiki.append(el('a', `${d.name} on Wikipedia`, { href: web(d.wiki), target: '_blank', rel: 'noopener' })); row('Good to know', p, ...(d.wiki ? [wiki] : [])).open = true; }
  const list = el('ul'); for (const m of measures.measures) { const v = m.values[d.id]; if (v?.value == null) continue; const li = el('li'); const ours = v.basis === 'ours'; li.append(el('b', `${ours ? 'About ' : ''}${amount({ value: v.value, unit: m.unit })}`), ` ${m.name}, ${v.period}${v.basis === 'estimate' ? ' (an estimate)' : ''}. `, ...(ours ? [] : [cite(measures.refs[v.ref])])); if (ours) { const p = el('p', `Our estimate, ${between(v, m.unit)}. ${v.covers}. ${v.how} `, { className: 'proof' }); v.refs.forEach((r, i) => p.append(...(i ? [', '] : []), cite(measures.refs[r]))); li.append(p); } list.append(li); } if (list.children.length) row('Figures', list);
  const mates = el('ul'), line = (to, text, year, end = '') => { const li = el('li'), c = index.companies.find(x => x.id === to), name = c ? el('button', c.name, { type: 'button', onclick: () => go({ scene: 'stack', arg: to }) }) : el('b', to); li.append(name, ` ${text}${year ? `, ${year}` : ''}. `, end); mates.append(li); }, SAY = { buys: 'sells to this company', supplies: 'buys from this company', 'runs-on': 'runs a part of it', 'builds-with': 'builds together with it' }, said = new Set();
  for (const p of d.partners || []) { said.add(p.to); line(p.to, `${SAY[p.kind]}: ${p.what}`, p.asOf, cite(d.refs[p.ref])); } for (const l of links) { const to = l.from === d.id ? l.to : l.to === d.id ? l.from : null; if (!to || said.has(to)) continue; said.add(to); line(to, `${l.kind === 'builds-with' ? SAY[l.kind] : l.from === d.id ? SAY.buys : 'is a customer'}: ${l.what}`, l.asOf); } if (mates.children.length) row(`Works with (${mates.children.length})`, mates);
  const parts = LAYERS.flatMap(([id, name]) => { const l = d.components.filter(c => c.layer === id), ul = el('ul'); for (const c of l) { const li = el('li'); li.append(el('button', c.name, { type: 'button', onclick: () => pick(c.id) }), c.size ? ` ${amount(c.size)}` : ''); ul.append(li); } return l.length ? [el('h4', name), ul] : []; }); row(`All parts (${d.components.length})`, ...parts);
  if (me) { const p = el('p', (me.named ? `Not in the Nasdaq-100 or the S&P 500. It is here because ${me.named} of the 50 companies from these lists name it as a partner.` : `Number ${me.place} of the ${index.companies.filter(c => c.place).length} here by market value. `) + [['nasdaq', 'the Nasdaq-100'], ['tech', 'the technology sector of the S&P 500']].map(([k, n]) => [me[k], n]).filter(x => x[0]).map(([r, n]) => `The ${r}${nth(r)} largest here in ${n}.`).join(' ') + ` Order of ${index.asOf}. ${d.ticker === 'private' ? 'Its shares are not on a stock exchange.' : `Ticker: ${d.ticker}.`}`); row('Place in the index', p); }
  if (d.gaps?.length) { const g = el('ul'); for (const t of d.gaps) g.append(el('li', t)); row('What is not public', g); }
  row('Head office', el('p', `${d.hq.name}, ${d.hq.city}. ${d.hq.note || ''}`), el('button', 'Open the map', { type: 'button', className: 'line', onclick: () => go({ scene: 'section', arg: `hq-${d.id}` }) })); return box;
}

/** The files of one company. The names of its files follow from its id, so all of them can be asked for at the same time. */
const files = (id, data) => { if (/^[a-z0-9]+$/.test(id)) for (const f of [`companies/${id}`, `places/hq-${id}`]) data(f).catch(() => {}); };
export default {
  /** What a visitor needs next who points at this company. */
  ahead(arg, { data }) { const [id] = arg.split('-'); if (!id || id === 'all') return; files(id, data); for (const f of ['height.png', '.jpg']) fetch(`data/places/hq-${id}${f === '.jpg' ? f : `-${f}`}`).then(r => r.blob()).catch(() => {}); },
  async build(app) {
    const { kit, data, side, eng, arg, open, setArg, refresh, still, shot } = app; if (!arg || /^all\b/.test(arg)) return all(app); files(arg.split('-')[0], data); const names_ = library(data), [index, measures, { links }, past] = await Promise.all(['index', 'measures', 'partners', 'history'].map(f => data(`companies/${f}`))), known = id => index.companies.find(c => c.id === id);
    const [id, ...rest] = (arg || '').split('-'), first = rest.join('-'), who = known(id) ? id : 'alphabet', d = await data(`companies/${who}`), lib = await names_, hq = await app.geo.maybe(slab(app, `hq-${who}`, { icons: false })), m = model(kit, d, hq), { T } = kit; let layer = -1, chosen = null;
    const stop = new AbortController(); let records = []; const start = await load('data/', { signal: stop.signal, onUpdate: shot ? undefined : r => (records = r) }).catch(() => []); if (!records.length) records = start; // an update can come before the first answer
    const live = c => { const host = u => { try { return new URL(u).host; } catch { return null; } }, key = FEED[`${who}/${c.id}`], p = providers.find(p => p.id === key || (c.status && host(p.url) === host(c.status.url))), r = p && records.find(r => r.id === p.id); return r && r.level !== 'unknown' ? { text: r.text, when: `${r.live ? 'Read' : 'Stored reading,'} ${new Date(r.at).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' })} UTC` } : null; };
    const names = el('select', null, { id: 'company' }); names.append(...menu(index)); names.value = who; opens(names, v => open({ scene: 'stack', arg: v, swap: true })); const slot = el('div'), facts = about(d, { index, measures, links, past: past.companies[who], go: open, pick: id => choose(id) }); slot.append(facts); side.append(tag('company', 'Company'), names, el('p', 'Compare blocks on one layer only. Same color: same unit, area in proportion. Gray: a unit of its own, fixed size. Dashed: no size given.', { id: 'legend' }), slot);
    const mark = on => { const p = chosen && m.parts.get(chosen), to = on && p && machine(p.c), about = on && p && subject(p.c); if (p) p.node.userData.part.enter = to ? { scene: 'assembly', arg: to } : lib.has(about) ? { scene: 'tech', arg: about } : undefined; }; // the first click chooses a part, the next one opens its machine, or else the page of its technology
    const choose = cid => { mark(false); chosen = m.parts.has(cid) ? cid : null; mark(true); m.wire(chosen); eng.wish = chosen && m.parts.get(chosen).node; eng.touch(); slot.replaceChildren(...(chosen ? [panel(d, m.parts.get(chosen).c, { go: open, pick: choose, live, lib, close: () => choose(null) })] : [facts])); setArg(chosen ? `${who}-${chosen}` : who); if (chosen && layer >= 0 && layer !== m.parts.get(chosen).n) focus(m.parts.get(chosen).n); refresh(); };
    const focus = n => { layer = n; m.detail(n); const v = new T.Vector3(); m.plates[n].g.getWorldPosition(v); eng.fly({ target: v.clone().setY(v.y + .4), zoom: content.view.height / 13 }, still ? 0 : 700).then(refresh); };
    const rim = v => new T.Vector3(v.x + (v.x < 0 ? -1 : 1) * W / 2, 0, v.z + (v.z < 0 ? -1 : 1) * W / 2); // the corner on the outside, so that no line crosses a plate
    const content = {
      root: m.root, end: () => stop.abort(), title: d.name, caption: d.summary, start: 1, slides: true, radius: 40, view: { target: [0, 0, 0], height: 34, aspect: 1.05 },
      plan(on, az) { m.plan = on; m.down(on, az); }, explode(t) { m.explode(t); if (m.plan) return; const y = m.plates.at(-1).g.position.y, top = m.roof ? m.roof.position.y : 0, mid = (y + top) / 2; content.view.target = [0, mid, 0]; content.view.height = (top - y) * .82 + 11; if (eng.content === content && layer < 0) { eng.view.height = content.view.height; eng.ctl.target.set(0, mid, 0); eng.fit(); eng.place(eng.ctl.getAzimuthalAngle(), eng.ctl.getPolarAngle()); } },
      tick() { if (!m.plan && m.follow(eng.ctl.getAzimuthalAngle())) eng.touch(); },
      home() { layer = -1; m.detail(-1); refresh(); },
      act(o) { const { part, label } = o.userData; return part ? () => choose(part.id) : label?.layer != null ? () => focus(label.layer) : undefined; }, click() { const is = !!chosen; if (is) choose(null); return is; },
      callouts() {
        if (layer >= 0) return m.plates[layer].list.map(c => ({ text: c.name, sub: c.size ? amount(c.size) : 'no size given', node: m.parts.get(c.id).node, at: () => m.top(m.parts.get(c.id)) }));
        const list = m.plates.map((p, i) => ({ n: i + 1, text: p.name, sub: `${p.list.length} parts`, node: p.g.children[0], at: () => (m.plan ? rim(p.g.position) : p.g.position.clone().add(new T.Vector3(i % 2 ? W / 2 : -W / 2, 0, i % 2 ? -W / 2 : W / 2))) }));
        if (m.roof) list.unshift({ n: 0, text: d.hq.name, sub: d.hq.city, ring: true, enter: { scene: 'section', arg: `hq-${d.id}` }, at: () => (m.plan ? rim(m.roof.position) : m.pin.children[1].getWorldPosition(new T.Vector3())) });
        if (chosen) { list.length = 0; const s = new Set([chosen, ...(m.parts.get(chosen).c.links || []).map(l => l.to), ...d.components.filter(o => o.links?.some(l => l.to === chosen)).map(o => o.id)]); for (const x of s) if (m.parts.has(x)) list.push({ text: m.parts.get(x).c.name, node: m.parts.get(x).node, at: () => m.top(m.parts.get(x)) }); }
        return list;
      },
      credits: [...(hq?.site.attribution || []), ...d.refs.map(r => ({ text: r.title, url: r.url, what: r.publisher }))],
    };
    m.explode(1); m.detail(-1); if (first) setTimeout(() => { const n = LAYERS.findIndex(l => l[0] === first); if (n >= 0) focus(n); else choose(first); }); return content;
  },
};
