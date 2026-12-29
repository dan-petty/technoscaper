// Software as a service. Four drawings: famous services on terraces, who looks after which layer, three ways to keep customers apart, and ten years in which one company went from selling to renting.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { icon } from '../parts/icons-tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Famous services', layers: 'Who looks after what', tenants: 'Many customers, one system', rent: 'From selling to renting' };
const more = (door, not) => Object.entries(VIEWS).filter(([v]) => v !== not).map(([v, t]) => door(t, 'links', v ? `saas-${v}` : 'saas'));
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('saas'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `saas-${pick.value}` : 'saas', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...{ layers, tenants, rent }[view](app, file, lib) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'saas', title: file.title, caption: `${file.items.length} stories about programs that you rent and do not own. Time runs to the right. The color marks the ones that were the first of their kind, or close to it.`, early: 1940, spans: [[1940, '1949 to 1994'], [1995, '1995 to 2004'], [2005, '2005 to 2012'], [2013, 'since 2013']], over: 3.4, trend: 'On this page, by decade', intro: file.intro,
    bright: d => !!d.first, enter: d => (d.see ? { scene: d.see[0], arg: d.see[1] } : d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about, door }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...[d.more, d.also].filter(r => r != null)), list('facts', line('li', ['What it shows', d.lesson])), ...(d.see ? [door(d.see[2], d.see[0], d.see[1])] : []), ...about(d.tech)],
    extra: ({ door }) => more(door, ''),
  });
}

/** Four towers of the same layers: what you look after has the color, what the provider looks after is white. */
function layers(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group } = kit, S = file.stack, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, { line, door } = tools(app, lib, file), W = 3.1, H = .58, B = 2.1, n = S.layers.length, X = i => (i - (S.items.length - 1) / 2) * W, L = S.items.length * W;
  root.add(at(box(L + .3, .12, 3.55, { tone: .92, cast: false }), 0, -.12, .78));
  S.items.forEach((d, i) => {
    const g = group(...S.layers.map((_, k) => at(box(B, H - .1, B - .3, k >= n - d.own ? { tone: .6, accent: 1, cast: i < 3 } : { tone: .97, cast: i < 3 }), 0, k * H, 0))); g.position.set(X(i), 0, 0); g.userData = { era: i ? 6 : 5, part: { n: i + 1, name: d.name, note: d.short } }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, X(i) - B / 2, B / 2 + .25, d.name, W - .3, phone ? .46 : .4, true), h: 1.1 });
  });
  S.layers.forEach((t, k) => signs.push({ ...floor(T, 0, 0, t, 4.4, phone ? .46 : .4), down: V(0, -1, 0), h: H, one: true, right: V(0, 0, -1), at: () => V(X(S.items.length - 1) + B / 2 + .02, k * H + H * .5 - .05, B / 2 - 2.3) }));
  const li = beside(app, S.items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), list('facts', line('li', ['You look after', d.you]), line('li', ['Example', d.example])), ...(d.door ? [door(...d.door)] : [])] })), [section('The same layers, other hands', line('p', S.what, S.ref), el('p', S.warn)), ...more(door, 'layers')]);
  return { root, caption: 'Every program needs all of these layers. The color marks what you look after yourself. The rest is the work of the provider.', signs: () => signs, ...frame(kit, [new T.Box3(V(-L / 2 - .15, -.12, -B / 2), V(L / 2 + .15, n * H, B / 2 + 1)), new T.Box3(V(L / 2, 0, -B / 2 - 2.6), V(L / 2 + .3, n * H, B / 2))], [.4, .4, .4]), ...li.ways };
}

/** Three plots: a house for each customer, one house with a room for each, and one room with a name on each row. */
function tenants(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, tube } = kit, S = file.tenants, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, { line, door } = tools(app, lib, file), W = 5.4, D = 6.4, U = [-1.6, 0, 1.6], ROWS = [0, 1, 2, 1, 0], Z = r => -2.75 + r * .31;
  const small = (name, k, x, z, y = .1) => { const o = icon(kit, name); o.scale.setScalar(k); return at(group(o), x, y, z); }, way = (a, b, k) => tube([[a, .16, 1.15], [a, .16, .75], [b, .16, .35], [b, .16, -.05]], .05, { tone: .5, accent: k, cast: false }, 24, 8), back = (a, b, k) => tube([[a, .16, -1.05], [b, .16, -1.75]], .05, { tone: .5, accent: k, cast: false }, 12, 8);
  const made = {
    own: () => [...U.flatMap((x, i) => [small('server', 1, x, -.55), small('database', .9, x, -2.2), way(x, x, i + 1), back(x, x, i + 1)])],
    base: () => [small('server', 1.5, 0, -.55), ...U.flatMap((x, i) => [small('database', .9, x, -2.2), way(x, x * .25, i + 1), back(x * .3, x, i + 1)])],
    rows: () => [small('server', 1.5, 0, -.55), at(box(2.9, .08, 1.65, { tone: .85 }), 0, .1, Z(2)), ...ROWS.map((k, r) => at(box(2.7, .12, .2, { tone: .6, accent: k + 1 }), 0, .18, Z(r))), ...U.map((x, i) => way(x, x * .25, i + 1)), tube([[0, .16, -1.05], [0, .16, -1.4]], .05, { tone: .3, cast: false }, 8, 8)],
  };
  S.items.forEach((d, i) => {
    const x = (i - 1) * W, g = group(at(box(W - .3, .1, D - .3, { tone: .92, cast: false }), 0, 0, 0), ...U.map(u => small('user', .85, u, 1.55)), ...made[d.id]()); g.position.set(x, 0, 0); g.userData = { era: 6, part: { n: i + 1, name: d.name, note: d.what } }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, 0, 0, `${i + 1} ${d.name}`, W - .6, phone ? .5 : .44, true), one: true, at: () => V(x - W / 2 + .35, .12, D / 2 - .85) });
    for (const [k, u] of U.entries()) signs.push({ ...floor(T, 0, 0, 'ABC'[k], .5, .42, true), one: true, at: () => V(x + u + .42, .12, 1.4) });
    if (d.id === 'rows') ROWS.forEach((k, r) => signs.push({ ...floor(T, 0, 0, 'ABC'[k], .4, .3, true), h: .3, one: true, at: () => V(x + 1.6, .12, Z(r) - .17) }));
  });
  const li = beside(app, S.items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), list('facts', line('li', ['Good', d.good]), line('li', ['Bad', d.bad]))] })), [section('How to keep customers apart', line('p', S.what, S.ref), el('p', S.warn)), door('Read about: Relational database', 'tech', 'relational-database'), ...more(door, 'tenants')]);
  return { root, caption: 'Three customers, three ways to serve them. A, B and C are the customers. In the last one, the letters also stand at the rows of the table.', signs: () => signs, ...frame(kit, [new T.Box3(V(-1.5 * W, 0, -D / 2), V(1.5 * W, .2, D / 2)), new T.Box3(V(-1.5 * W, 0, -D / 2), V(1.5 * W, 1.4, D / 4))], [.4, .4, .4]), ...li.ways };
}

const KINDS = [['rent', 'Subscriptions', { tone: .6, accent: 1 }], ['sold', 'Products', { tone: .97 }], ['help', 'Services and support', { tone: .4 }]];
const money = v => (v >= 1000 ? `$${(v / 1000).toFixed(1)} billion` : `$${v} million`);
function rent(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, Links } = kit, S = file.rent, items = S.items, { line, door } = tools(app, lib, file), V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, P = 1.12, UP = 1 / 1500, L = items.length * P, X = i => (i + .5) * P - L / 2, B = -.75, top = 7500 * UP, sum = d => d.rent + d.sold + d.help, part = d => `${Math.round(d.rent / sum(d) * 100)}%`;
  root.add(at(box(L + .5, .14, 2.6, { tone: .92, cast: false }), 0, -.14, .55), at(box(L + .5, top + .2, .08, { tone: .97, cast: false }), 0, 0, B - .04), new Links([2, 4, 6].map(v => [[-L / 2 - .2, v * 1000 * UP, B + .01], [L / 2 + .2, v * 1000 * UP, B + .01]]), 'guide'));
  items.forEach((d, i) => {
    let y = 0; const g = group(...KINDS.map(([k, , hint]) => { const h = d[k] * UP, o = at(box(P - .22, Math.max(.02, h), .8, hint), X(i), y, .1); y += h; return o; })); g.userData = { era: d.year < 2006 ? 5 : 6, part: { n: i + 1, name: String(d.year), note: `${part(d)} from subscriptions` } }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, 0, 0, String(d.year), 1.1, phone ? .46 : .42, true), align: undefined, one: true, at: () => V(X(i), .01, 1) });
  });
  for (const v of [2, 4, 6]) signs.push({ ...floor(T, 0, 0, `$${v} billion`, 2.6, phone ? .52 : .42), down: V(0, -1, 0), h: .6, at: () => V(L / 2 + .4, v * 1000 * UP, B) });
  let figures; const li = beside(app, items.map((d, i) => ({ name: `${d.year}: ${part(d)}`, nodes: () => [nodes[i]], body: [list('facts', ...KINDS.map(([k, t]) => line('li', [t, money(d[k])], ...(k === 'rent' ? [S.ref] : []))), line('li', ['Together', money(sum(d))]))] })), [section('Adobe stops selling', line('p', S.what, S.ref, S.more), el('p', S.why), el('p', S.warn), figures = table('All numbers as a table', ['Year', 'Rented', 'Sold', 'Services'], items.map(d => [d.year, money(d.rent), money(d.sold), money(d.help)]))), ...more(door, 'rent')], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, caption: 'The yearly sales of Adobe. From the bottom: subscriptions in color, products that people buy once, services and support.', signs: () => signs, ...frame(kit, [new T.Box3(V(-L / 2 - .25, -.14, B - .08), V(L / 2 + .25, .2, 1.85)), new T.Box3(V(-L / 2 - .25, 0, B - .08), V(L / 2 + 2.6, top + .2, B))], [.4, .4, .4]), ...li.ways };
}
