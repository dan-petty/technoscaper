// Who made the money with a technology, in three drawings: thirty inventions on terraces by who earned, a hundred dollars of benefit as coins, and what some kinds of product bring in a year.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { plots } from '../core/life.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Inventions, and who earned', share: 'Of 100 dollars of benefit', year: 'What a year brings' };
export async function page(app, id, first = '') {
  const [file, index, lib] = await Promise.all([app.data('money'), app.data('companies/index'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app, firm = id => index.companies.find(c => c.id === id)?.name;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `money-${pick.value}` : 'money', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...{ share: benefit, year }[view](app, file, firm) } : inventions(app, file, lib, first, firm);
}

/** The inventions on terraces, by who earned. Those that brought somebody 100 million dollars or more have the color. */
function inventions(app, file, lib, first, firm) {
  return terraces(app, file, lib, first, {
    id: 'money', title: file.title, caption: `${file.items.length} inventions, and who earned with them. Time runs to the right. The color marks at least 100 million dollars for one person, company or institute in our sources.`, early: 1830, spans: [[1830, '1837 to 1939'], [1940, '1940 to 1969'], [1970, '1970 to 1989'], [1990, 'since 1990']], over: 3.4, trend: 'On this page, by decade', intro: 'A good idea does not always make its inventor rich. A patent, an employer, a court or a gift decides who earns. These are known cases, and they are not an average.',
    bright: d => !!d.large, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : d.company ? { scene: 'stack', arg: d.company } : null),
    body: (d, { line, door, about }) => [list('facts', line('li', ['Made by', d.who]), line('li', ['They got', d.got]), line('li', ['Who else earned', d.others]), line('li', ['Year', d.since])), line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), ...about(d.tech), ...(firm(d.company) ? [door(`Technology stack of ${firm(d.company)}`, 'stack', d.company)] : [])],
    extra: ({ door }) => [door('How much stays with the maker?', 'links', 'money-share'), door('What does a year bring?', 'links', 'money-year')],
  });
}

/** Rows of a hundred coins on one slab for each part. rows: [{ name, what, parts: [[count, words, accent], …] }]. Returns the drawing and the group of each row. */
export function coins(app, rows) {
  const { kit, eng } = app, { T, box, cyl, at, group } = kit, root = new T.Group(), G = .56, phone = eng.w <= 620, nodes = [], signs = [], boxes = [], ROWS = 7, DEEP = ROWS * G + 1.2, V = (x, y, z) => new T.Vector3(x, y, z), wide = n => Math.max(6, Math.ceil(n / ROWS)) * G + .4;
  rows.forEach((r, i) => {
    const z = (i - (rows.length - 1) / 2) * (DEEP + 1.7), g = group(), left = -(r.parts.reduce((s, [n]) => s + wide(n) + .7, -.7)) / 2; let x = left;
    for (const [n, who, accent] of r.parts) {
      const w = wide(n), cols = Math.ceil(n / ROWS), places = plots(n, cols, G).map(([a, b]) => [x + w / 2 + a, 0, z - DEEP / 2 + .4 + b]); g.add(at(box(w, .12, DEEP, { tone: .9, cast: false }), x + w / 2, -.12, z), kit.many(cyl(.21, .21, .12, {}, 14), places, { tone: .6, accent, eachId: false }));
      signs.push(floor(T, x + .15, z + DEEP / 2 - .85, `${n} ${who}`, w - .2, phone ? .62 : .54, true)); boxes.push(new T.Box3(V(x, -.12, z - DEEP / 2), V(x + w, .2, z + DEEP / 2))); x += w + .7;
    }
    signs.push(floor(T, left + .1, z + DEEP / 2 + .32, r.name, 9, phone ? .74 : .6)); g.userData = { era: 6, part: { n: i + 1, name: r.name, note: r.what } }; root.add(g); nodes.push(g);
  });
  return { nodes, signs: () => signs, root, ...frame(kit, boxes, [.5, .8, .6]) };
}
/** How much of a benefit the maker keeps. */
function benefit(app, file) {
  const S = file.share, { line, door } = tools(app, new Map(), file), { nodes, ...drawn } = coins(app, S.rows.map(r => ({ ...r, parts: [[r.keep, r.keeper, 1], [100 - r.keep, r.rest, 0]] })));
  const li = beside(app, S.rows.map((r, i) => ({ name: r.name, nodes: () => [nodes[i]], body: [line('p', r.what, r.ref), ...(r.id === 'gould' ? [door('See the story of the laser', 'links', 'money-laser')] : [])] })), [section('Who gets the benefit?', line('p', S.what, S.ref), line('p', S.why), line('p', S.warn)), door(`See who earned with ${file.items.length} inventions`, 'links', 'money')]);
  return { ...drawn, ...li.ways, entire: true, caption: 'Each coin is one of 100 dollars that a new thing brings. The coins with the color stay with the one who made it.' };
}

/** One tower for each item, the highest ones at the back. items: [{ name, value }], sorted by value. part(d): the name and the note of a tower, enter(d): where the second click goes, n(d): the number on its top. Returns the drawing and the group of each tower. */
export function towers(app, items, { part, enter, n }) {
  const { kit, eng } = app, { T, box, at, group } = kit, root = new T.Group(), phone = eng.w <= 620, V = (x, y, z) => new T.Vector3(x, y, z), COLS = Math.ceil(items.length / 2), W = 2.5, D = 3.9, HIGH = 4.6, top = items[0].value, nodes = [], signs = [];
  const rows = Math.ceil(items.length / COLS), X = i => (i % COLS - (COLS - 1) / 2) * W, Z = i => (Math.floor(i / COLS) - (rows - 1) / 2) * D; // the rows are far apart, so that no tower hides a name
  items.forEach((d, i) => {
    const x = X(i), z = Z(i), h = Math.max(.04, d.value / top * HIGH), g = group(at(box(W - .16, .12, 2.2, { tone: .9, cast: false }), x, -.12, z), at(box(1.3, h, 1, { tone: .6, accent: 1 }), x, 0, z - .4)), to = enter(d); g.userData = { era: 7, part: { n: i + 1, ...part(d) }, ...(to && { enter: to }) }; root.add(g); nodes.push(g);
    signs.push(floor(T, x - W / 2 + .2, z + .36, d.name, W - .4, phone ? .54 : .44, true), { ...floor(T, 0, 0, n(d), 1.2, .5, true), deep: true, align: undefined, at: () => V(x, h + .01, z - .75), h: .7 });
  });
  return { nodes, signs: () => signs, root, ...frame(kit, [new T.Box3(V(-COLS * W / 2, -.12, -rows * D / 2), V(COLS * W / 2, .3, rows * D / 2)), new T.Box3(V(-COLS * W / 2, 0, Z(0) - .9), V(0, HIGH, Z(0) + .1))], [.4, .6, .4]) };
}
/** One tower for each kind of product: all the money of a year. */
function year(app, file, firm) {
  const Y = file.year, items = Y.items, { line, door } = tools(app, new Map(), file), n = d => (d.value / 1e9).toFixed(d.value < 1e11 ? 1 : 0), money = d => `${n(d)} billion USD`, { nodes, ...drawn } = towers(app, items, { n, part: d => ({ name: `${d.name}, ${firm(d.company)}`, note: `${money(d)} in a year` }), enter: d => ({ scene: 'stack', arg: `${d.company}-${d.part}` }) });
  let figures; const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [list('facts', line('li', ['Who gets it', firm(d.company)]), line('li', ['In a year', money(d)]), line('li', ['Which year', d.when]), line('li', ['What is counted', d.measure])), line('p', d.what, d.ref), door(`Open it in the technology stack of ${firm(d.company)}`, 'stack', `${d.company}-${d.part}`)] })), [
    section('What one kind of product brings', line('p', Y.what), line('p', Y.warn), figures = table('All numbers as a table', ['Product', 'Company', 'Billion USD', 'Year'], items.map(d => [d.name, firm(d.company), n(d), d.when]))), section('The whole world, to compare', list('facts', ...Y.world.map(w => line('li', [w.name, w.text], w.ref)))), door(`See who earned with ${file.items.length} inventions`, 'links', 'money')], k => figures?.pick(k == null ? -1 : k - 1));
  return { ...drawn, ...li.ways, caption: 'Each tower is the money that one kind of product brings to one company in a year, in billions of dollars. It is not the profit.' };
}
