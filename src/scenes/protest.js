// Protest online. Three drawings: famous movements on terraces, six ways that messages travel when the network is cut, and internet shutdowns by year.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { icon } from '../parts/icons-tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Famous movements', cut: 'When the network is cut', years: 'Internet shutdowns by year' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('protest'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `protest-${pick.value}` : 'protest', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'cut' ? cut(app, file, lib) : years(app, file, lib)) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'protest', title: file.title, caption: `${file.items.length} movements and the technology that carried them. Time runs to the right. The color marks the ones that got what they asked for, at least in part.`, early: 1960, spans: [[1960, '1968 to 1999'], [2000, '2000 to 2009'], [2010, '2010 to 2017'], [2018, 'since 2018']], over: 3.4, trend: 'On this page, by decade', intro: file.intro,
    bright: d => !!d.first, enter: d => (d.see ? { scene: d.see[0], arg: d.see[1] } : d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about, door }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...(d.see ? [door(d.see[2], d.see[0], d.see[1])] : []), ...about(d.tech)],
    extra: ({ door }) => [door('When the network is cut', 'links', 'protest-cut'), door('Internet shutdowns by year', 'links', 'protest-years')],
  });
}

const W = 5, D = 4.1, STEP = 4.9; // one tile, and from one row to the next
function cut(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, tube, bar, cyl, KIND } = kit, S = file.cut, items = S.items, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, { line, door } = tools(app, lib, file);
  const small = (name, k, x, z, y = .1) => { const o = icon(kit, name); o.scale.setScalar(k); return at(group(o), x, y, z); }, hop = (a, b, up = .5) => tube([a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + up, (a[2] + b[2]) / 2], b], .045, { tone: .5, accent: 1, cast: false }, 32, 10);
  const made = {
    mesh: () => { const p = [[-1.7, -.2], [-.55, -1.1], [.5, .1], [1.7, -.8]]; return group(...p.map(([x, z]) => small('phone', .85, x, z)), ...p.slice(1).map(([x, z], i) => hop([p[i][0], .95, p[i][1]], [x, .95, z]))); },
    sky: () => group(small('satellite', 1.15, -.6, -1.1, 2.1), small('computer', .95, 1.2, .1), hop([-.4, 2.3, -.9], [1.2, .95, 0], .1)),
    tv: () => group(small('satellite', 1, -1.3, -.4, 1.55), at(box(1.5, .95, .16, { tone: .3 }), .55, .3, -.3), at(box(1.34, .78, .02, { kind: KIND.screen, tone: .3, cast: false }), .55, .38, -.21), at(box(.5, .2, .3, { tone: .4 }), .55, .1, -.3), hop([-1.05, 1.75, -.35], [.3, 1.28, -.3], .1), at(box(.22, .1, .55, { tone: .5, accent: 1 }), 1.85, .1, .3), at(box(.15, .07, .2, { tone: .95 }), 1.85, .115, .02)),
    radio: () => group(small('mast', 1.5, -1.5, -.9), at(box(1.25, .8, .55, { tone: .85 }), 1.1, .1, -.1), at(kit.turn(cyl(.25, .25, .06, { tone: .3 }, 28), Math.PI / 2, 0, 0), .82, .5, .18), at(box(.4, .16, .05, { tone: .5, accent: 1 }), 1.42, .56, .19), bar([1.6, .9, -.2], [1.95, 1.9, -.4], .03, { tone: .3 }), hop([-1.4, 1.5, -.85], [1.1, .95, -.1], .5)),
    line: () => group(at(box(1.05, .3, .75, { tone: .85 }), 1.2, .1, -.1), at(box(1.15, .16, .28, { tone: .35 }), 1.2, .4, -.1), at(box(.16, .06, .05, { tone: .5, accent: 1 }), 1.5, .28, .28), at(cyl(.09, .07, 2.2, { tone: .4 }, 12), -1.7, .1, -.9), at(box(.1, .1, 1, { tone: .4 }), -1.7, 2, -.9), tube([[-1.7, 2.1, -.9], [-.5, 1.2, -.7], [.6, .35, -.2]], .05, { tone: .5, accent: 1 }, 32, 10)),
    hand: () => group(small('user', 1.15, -1.5, -.6), small('user', 1.15, 1.5, -.6), hop([-1.1, .85, -.4], [1.1, .85, -.4], .75), at(box(.42, .16, .6, { tone: .5, accent: 1 }), 0, 1.45, -.4)),
  };
  items.forEach((d, i) => {
    const g = group(at(box(W - .3, .1, D - .3, { tone: .92, cast: false }), 0, 0, 0), made[d.id]()), x = (i % 3 - 1) * W, z = (Math.floor(i / 3) - .5) * STEP; g.position.set(x, 0, z); g.userData = { era: 6, part: { n: i + 1, name: d.name, note: d.what }, ...(d.door && { enter: { scene: d.door[1], arg: d.door[2] } }) }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, x - W / 2 + .35, z + D / 2 - .85, `${i + 1} ${d.name}`, W - .6, phone ? .54 : .44, true), one: true, at: () => V(x - W / 2 + .35, .12, z + D / 2 - .85) });
  });
  const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['How it can fail', d.weak])), ...(d.door ? [door(...d.door)] : [])] })), [section('No signal does not mean no messages', el('p', S.what), el('p', S.warn)), door('Internet shutdowns by year', 'links', 'protest-years'), door('Famous movements', 'links', 'protest'), door('Protect yourself', 'links', 'protect')]);
  return { root, caption: 'Six ways that messages traveled when a network was cut. The colored line is the path of the message.', signs: () => signs, ...frame(kit, [new T.Box3(V(-1.5 * W, 0, -D - .4), V(1.5 * W, .2, D + .4)), new T.Box3(V(-1.5 * W, 0, -D - .4), V(1.5 * W, 2.6, -.5 * D))], [.4, .4, .4]), ...li.ways };
}

function years(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, Links } = kit, S = file.years, items = S.items, { line, door } = tools(app, lib, file), V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, P = 1.12, UP = 1 / 62, L = items.length * P, X = i => (i + .5) * P - L / 2, B = -1.75, top = 320 * UP;
  root.add(at(box(L + .5, .14, 3.8, { tone: .92, cast: false }), 0, -.14, .1), at(box(L + .5, top + .2, .08, { tone: .97, cast: false }), 0, 0, B - .04), new Links([100, 200, 300].map(v => [[-L / 2 - .2, v * UP, B + .01], [L / 2 + .2, v * UP, B + .01]]), 'guide'));
  items.forEach((d, i) => {
    const g = group(at(box(P - .22, d.all * UP, .6, { tone: .5, cast: false }), X(i), 0, -.95), at(box(P - .22, d.protest * UP, .8, { tone: .6, accent: 1 }), X(i), 0, .5)); g.userData = { era: d.year < 2020 ? 6 : 7, part: { n: i + 1, name: String(d.year), note: `${d.all} shutdowns, ${d.protest} of them during protests` } }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, 0, 0, String(d.year), 1.1, phone ? .46 : .42, true), align: undefined, one: true, at: () => V(X(i), .01, 1.4) });
  });
  for (const v of [100, 200, 300]) signs.push({ ...floor(T, 0, 0, String(v), 1.3, phone ? .56 : .46), down: V(0, -1, 0), h: .6, at: () => V(L / 2 + .4, v * UP, B) });
  let figures; const li = beside(app, items.map((d, i) => ({ name: String(d.year), nodes: () => [nodes[i]], body: [list('facts', line('li', ['Shutdowns', String(d.all)], S.ref), line('li', ['During protests', String(d.protest)]), line('li', ['Countries', String(d.lands)]))] })), [section('Off by order', line('p', S.what, S.ref), el('p', S.why), el('p', S.warn), figures = table('All numbers as a table', ['Year', 'Shutdowns', 'During protests', 'Countries'], items.map(d => [d.year, d.all, d.protest, d.lands]))), door('When the network is cut', 'links', 'protest-cut'), door('Famous movements', 'links', 'protest')], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, caption: 'Internet shutdowns in each year. In front, in color: the ones during protests and political instability.', signs: () => signs, ...frame(kit, [new T.Box3(V(-L / 2 - .25, -.14, B - .08), V(L / 2 + .25, .2, 2)), new T.Box3(V(-L / 2 - .25, 0, B - .08), V(L / 2 + 1.6, top + .2, B))], [.4, .4, .4]), ...li.ways };
}
