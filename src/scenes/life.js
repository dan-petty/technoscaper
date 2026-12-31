// The life of a tech company, in three drawings: what became of a hundred startups, how many offices are still open after some years, and how much large companies build or buy. The second page of this file: famous acquisitions on terraces.
import { tools, list, frame, terraces } from './protocols.js';
import { rowsOf } from '../core/rows.js';
import { line as graph, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
import { hundred, yearly, share, plots } from '../core/life.js';
const VIEWS = { fates: 'What became of 100 startups', open: 'How many are still open', built: 'Built or bought' };
let cohort = 2016; // the choice stays the same from one visit to the next
export async function page(app, id, first = '') {
  if (id === 'deals') return deals(app, first);
  const [file, index] = await Promise.all([app.data('life'), app.data('companies/index')]), view = VIEWS[first] ? first : 'fates', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value === 'fates' ? 'life' : `life-${pick.value}`, swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...{ fates, open: places, built }[view](app, file, index) };
}
export const section = (title, ...nodes) => { const s = el('section', null, { className: 'trend' }); s.append(el('h3', title, { ariaLevel: 2 }), ...nodes); return s; };
/** A list beside the drawing: one row for each thing that lights up. more: sections above the list. */
export function beside({ eng, calls, side }, items, more, changed = () => {}) { const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, changed: () => {}, lit: changed }, items.map((r, i) => ({ n: i + 1, ...r }))); panel.append(...more, ...li.rows); side.append(panel); return li; }
/** Many small houses, or the empty plots of the ones that are gone. */
const houses = (kit, at, hint) => kit.many(kit.extrude([[-.2, 0], [.2, 0], [.2, .24], [0, .42], [-.2, .24]], .42, {}), at, { ...hint, eachId: false }), gaps = (kit, at) => kit.many(kit.box(.4, .02, .42, {}), at, { tone: .5, cast: false, eachId: false });
/** Words that lie on the floor. on: they lie on a slab, not on the background. */
export const floor = (T, x, z, text, w, big, on, h = big * 1.4) => ({ text, bare: !on, align: 'start', at: () => new T.Vector3(x, .01, z), right: new T.Vector3(1, 0, 0), down: new T.Vector3(0, 0, 1), w, h, big });

function fates(app, file) {
  const { kit, eng } = app, { T, box, at, group } = kit, root = new T.Group(), F = file.fates, of = hundred(F.items.map(f => f.n)), G = .62, SLAB = 5.4, phone = eng.w <= 620, V = (x, y, z) => new T.Vector3(x, y, z), nodes = [], signs = [], boxes = [], { line } = tools(app, new Map(), file);
  // Two rows of islands: the large groups at the back, the small ones in front.
  const spots = [[-1, 0, 8], [0, 0, 8], [1, 0, 8], [-.5, 1, 8], [.5, 1, 8]], deep = [Math.ceil(Math.max(...of.slice(0, 3)) / 8), 1];
  F.items.forEach((f, i) => {
    const [cx, r, n] = spots[i], x = cx * (SLAB + .7), rows = deep[r], d = rows * G + 1.15, z = r ? 3.1 : 0, back = z - (rows - 1) * G, lost = f.id === 'lost', shut = f.id === 'shut', p = plots(of[i], n, G).map(([a, b]) => [x + a - (Math.min(n, of[i]) < n ? (n - of[i]) / 2 * G : 0), 0, back + b]);
    const g = group(at(box(SLAB, .12, d, { tone: .88, cast: false }), x, -.12, back - G / 2 - .1 + d / 2), lost || shut ? gaps(kit, p) : houses(kit, p, { tone: .6, accent: f.id === 'public' ? 3 : f.id === 'bought' ? 1 : 0 })); if (shut) g.add(kit.many(box(.4, .1, .06, {}), p.map(([a, , c]) => [a, .02, c - .18]), { tone: .35, eachId: false }), kit.many(box(.06, .1, .42, {}), p.map(([a, , c]) => [a - .17, .02, c]), { tone: .35, eachId: false })); // only the lower walls are left
    g.userData = { era: 5, part: { n: i + 1, name: `${of[i]} of 100: ${f.name}`, note: f.what } }; root.add(g); nodes.push(g); signs.push(floor(T, x - SLAB / 2 + .15, z + G / 2 + .12, `${of[i]} ${f.name}`, SLAB - .3, phone ? .62 : .5, true)); boxes.push(new T.Box3(V(x - SLAB / 2, -.12, back - G), V(x + SLAB / 2, .45, z + 1.1)));
  });
  const A = file.after, n = new Intl.NumberFormat('en'), li = beside(app, F.items.map((f, i) => ({ name: `${of[i]} ${f.name}`, nodes: () => [nodes[i]], body: [line('p', f.what, F.ref), list('facts', line('li', ['In the study', `${n.format(f.n)} of ${n.format(F.total)}`]))] })), [
    section('Of 100 startups', line('p', F.what, F.ref), line('p', F.warn), list('facts', ...F.facts.map(f => line('li', f, F.ref)))),
    section('After the stock market', line('p', A.what, A.ref), list('facts', ...A.items.map(([k, v]) => line('li', [k, `${v}, or ${Math.round(v / A.total * 100)} of 100`]))), graph({ from: 1980, to: 2026, lines: [{ runs: [file.ipos.years] }], short: v => `${v} starts`, year: 1999 }), line('p', file.ipos.what, file.ipos.ref))]);
  return { root, caption: 'Each house is one of 100 young companies with money from investors. The empty plots are the ones that closed or left no trace.', ...frame(kit, boxes, [.5, .8, .5]), ...li.ways, signs: () => signs };
}

function places(app, file) {
  const { kit, eng, side, refresh } = app, { T, box, at, group } = kit, root = new T.Group(), O = file.open, G = .56, ROW = 25, W = ROW * G + .5, D = 4 * G + .5, phone = eng.w <= 620, V = (x, y, z) => new T.Vector3(x, y, z), sets = new Map(), { line } = tools(app, new Map(), file), most = Math.max(...O.cohorts.map(c => c.open.length)), z0 = i => (i - (most - 1) / 2) * (D + .12), says = a => (a ? `${a} year${a > 1 ? 's' : ''}` : 'Start');
  for (const c of O.cohorts) sets.set(c.year, c.open.map(([a, v], i) => {
    const keep = Math.round(v), all = plots(100, ROW, G).map(([x, z]) => [x, 0, z0(i) + z - 1.5 * G]), g = group(at(box(W, .12, D, { tone: i % 2 ? .8 : .9, cast: false }), 0, -.12, z0(i)), houses(kit, all.slice(0, keep), { tone: .6, accent: 1 })); if (keep < 100) g.add(gaps(kit, all.slice(keep)));
    g.userData = { era: 5, part: { n: i + 1, name: a ? `After ${says(a)}: ${keep} of 100` : 'At the start: 100', note: `Opened in the year to March ${c.year}` } }; g.visible = c.year === cohort; root.add(g); return g;
  }));
  const now = () => O.cohorts.find(c => c.year === cohort), pick = el('select', null, { id: 'part', onchange: () => { cohort = +pick.value; for (const [y, l] of sets) for (const g of l) g.visible = y === cohort; numbers(); eng.index(); refresh(); eng.touch(); } }); pick.append(...O.cohorts.map(c => new Option(`${c.year}: ${new Intl.NumberFormat('en').format(c.born)} new offices`, c.year, c.year === cohort, c.year === cohort))); side.append(tag('part', 'Opened in the year to March'), pick);
  const box1 = el('div'), numbers = () => { const c = now(), t = table('The same numbers as a table', ['After', 'Information', 'All business'], c.open.map(([a, v], i) => [says(a), `${v}%`, c.all[i] ? `${c.all[i][1]}%` : '\u2013'])); t.open = true; box1.replaceChildren(t); }; numbers();
  const li = beside(app, O.cohorts.map(c => ({ name: `Offices of ${c.year}`, nodes: () => (c.year === cohort ? sets.get(c.year) : []), body: [graph({ from: 0, to: 30, lines: [{ runs: [c.open] }, { look: 'second', runs: [c.all] }], short: v => `${Math.round(v)}%`, full: 100 }), line('p', 'Thick line: information. Second line: all private business.', O.ref, O.ref2)] })), [section('How long do they stay open?', line('p', O.what, O.ref, O.ref2), box1, line('p', 'Tech is harder than the average: after five years, fewer places are open than in all of business. The ones that opened in 2000, just before the crash of the internet companies, had the worst start of these four.'))]);
  return { root, entire: true, caption: 'Of 100 new offices, so many are still open after some years. An empty plot is an office that closed.', ...frame(kit, [new T.Box3(V(-W / 2, -.12, z0(0) - D / 2), V(W / 2 + (phone ? 4.6 : 3), .4, z0(most - 1) + D / 2))], [.5, .7, .5]), ...li.ways,
    signs: () => (phone ? now().open.map(([a, v], i) => floor(T, W / 2 + .3, z0(i) - .75, `${Math.round(v)}, ${a ? says(a) : 'start'}`, 6, 1.15)) : now().open.flatMap(([a, v], i) => [floor(T, W / 2 + .25, z0(i) - .75, `${Math.round(v)}`, 2.7, 1), floor(T, W / 2 + .25, z0(i) + .4, a ? `after ${says(a)}` : 'at the start', 3, .46)])) };
}

function built(app, file, index) {
  const { kit, eng, open } = app, { T, box, at, group } = kit, root = new T.Group(), B = file.built, items = [...B.items].sort((a, b) => share(b) - share(a)), phone = eng.w <= 620, V = (x, y, z) => new T.Vector3(x, y, z), name = d => index.companies.find(c => c.id === d.id).name, HIGH = 4.2, top = Math.max(...items.flatMap(d => [yearly(d, 'research'), yearly(d, 'bought')])), high = (d, k) => yearly(d, k) / top * HIGH, nodes = new Map(), signs = [], { line, door } = tools(app, new Map(), file), W = 3, D = 2.3, money = v => `${v < 10 ? v.toFixed(1) : Math.round(v)} billion USD`;
  // Four in a row. The highest ones stand at the back, so that they hide nobody.
  const COLS = 4, order = [...items].sort((a, b) => Math.max(high(b, 'research'), high(b, 'bought')) - Math.max(high(a, 'research'), high(a, 'bought'))), rows = Math.ceil(order.length / COLS), X = i => (i % COLS - (COLS - 1) / 2) * W, Z = i => (Math.floor(i / COLS) - (rows - 1) / 2) * D;
  order.forEach((d, i) => {
    const x = X(i), z = Z(i), g = group(at(box(W - .16, .12, D - .16, { tone: .9, cast: false }), x, -.12, z), at(box(.8, Math.max(.03, high(d, 'research')), .8, { tone: .6, accent: 1 }), x - .55, 0, z - .35), at(box(.8, Math.max(.03, high(d, 'bought')), .8, { tone: .6, accent: 3 }), x + .55, 0, z - .35));
    g.userData = { era: 7, part: { n: items.indexOf(d) + 1, name: name(d), note: `Each year: ${money(yearly(d, 'research'))} for research, ${money(yearly(d, 'bought'))} for buying companies` }, enter: { scene: 'stack', arg: d.id } }; root.add(g); nodes.set(d, g); signs.push(floor(T, x - W / 2 + .2, z + .3, name(d), W - .4, phone ? .56 : .46, true));
  });
  const face = (i, text, dx, k) => ({ ...floor(T, 0, 0, text, .8, .3, true), deep: true, align: undefined, at: () => V(X(i) + dx, high(order[i], k) + .01, Z(i) - .35), h: .7 });
  let figures; const li = beside(app, items.map(d => ({ name: name(d), nodes: () => [nodes.get(d)], body: [list('facts', line('li', ['Years', `${d.from} to ${d.to}`]), line('li', ['Research, all years', money(d.research)]), line('li', ['Buying companies, all years', money(d.bought)]), line('li', ['Share for buying', `${share(d)}%`])), ...(d.note ? [line('p', d.note, 4, ...(d.ref === 4 ? [] : [d.ref]))] : [line('p', 'From the annual reports.', d.ref)]), door(`Open the technology stack of ${name(d)}`, 'stack', d.id)] })), [
    section('Do they build it or buy it?', line('p', B.what), line('p', B.warn), figures = table('All numbers as a table', ['Company', 'Share for buying', 'Research, each year', 'Buying, each year'], items.map(d => [name(d), `${share(d)}%`, yearly(d, 'research').toFixed(1), yearly(d, 'bought').toFixed(1)]))),
    section('And the growth?', line('p', 'A few companies say how much a purchase added to their sales:'), ...B.growth.map(g => line('p', [`${g.who}, ${g.when}`, g.text], ...g.refs)), door('See famous acquisitions', 'links', 'deals'))], n => figures?.pick(n == null ? -1 : n - 1));
  return { root, caption: 'Money that large tech companies spend in an average year. The left tower is research and development, the right one is buying other companies.', ...frame(kit, [new T.Box3(V(-COLS * W / 2, -.12, -rows * D / 2), V(COLS * W / 2, .3, rows * D / 2)), new T.Box3(V(-COLS * W / 2, 0, Z(0) - .75), V(COLS * W / 2, HIGH, Z(0) + .05))], [.4, .6, .4]), ...li.ways, signs: () => [...signs, face(0, 'R&D', -.55, 'research'), ...(order.some(d => d.id === 'microsoft') ? [face(order.findIndex(d => d.id === 'microsoft'), 'Buy', .55, 'bought')] : [])] };
}

/** Acquisitions on terraces, by what came of them. Those of 10 billion dollars or more have the color. */
async function deals(app, first) {
  const [file, lib, index] = await Promise.all([app.data('deals'), library(app.data).catch(() => new Map()), app.data('companies/index')]), company = d => index.companies.find(c => c.id === d.company);
  return terraces(app, file, lib, first, {
    id: 'deals', title: file.title, caption: `${file.items.length} times when a tech company was for sale, and what came of it. Time runs to the right. The color marks a price of 10 billion dollars or more.`, early: 1990, spans: [[1990, '1997 to 2004'], [2005, '2005 to 2010'], [2011, '2011 to 2015'], [2016, 'since 2016']], over: 3.4, trend: 'On this page, by decade', intro: 'A study of tech startups found that 57 of 100 that ended from 2002 to 2020 failed or were sold for less than investors had put in. These are the famous ones, good and bad, and they are not an average.',
    bright: d => !!d.large, enter: d => (d.company ? { scene: 'stack', arg: d.company } : d.tech ? { scene: 'tech', arg: d.tech } : null), near: d => file.items.filter(x => x !== d && x.buyer === d.buyer),
    body: (d, { line, door, about }) => [list('facts', line('li', [d.layer === 'miss' ? 'Possible buyer' : 'Buyer', d.buyer]), line('li', ['Price', d.price]), line('li', ['Year', d.since])), line('p', d.what), line('p', ['Then', d.after], d.ref), ...(company(d) ? [door(`Technology stack of ${company(d).name}`, 'stack', d.company)] : []), ...about(d.tech)],
    extra: ({ door }) => [door('See the life of a tech company', 'links', 'life'), door('Who builds and who buys?', 'links', 'life-built')],
  });
}
