// How a standard is made. Three drawings: stories on terraces by who made the rule, the way of four bodies from an idea to a standard as stairs, and the bodies of eight parts of the world on a flat map.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Stories, by who made the rule', paths: 'From an idea to a standard', places: 'In different parts of the world' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('standards'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `standards-${pick.value}` : 'standards', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'paths' ? paths(app, file) : await places(app, file)) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'standards', title: file.title, caption: `${file.items.length} rules that let things fit together, or did not. Time runs to the right. The color marks the ones that a large part of the world uses.`, early: 1840, spans: [[1840, '1841 to 1909'], [1910, '1910 to 1969'], [1970, '1970 to 1999'], [2000, 'since 2000']], over: 3.4, trend: 'On this page, by decade', intro: 'A standard is a rule that many agree to follow, so that the thing of one maker fits the thing of another. The way to such a rule says a lot about who has the power.',
    bright: d => !!d.world, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...about(d.tech)],
    extra: ({ door }) => [door('From an idea to a standard', 'links', 'standards-paths'), door('In different parts of the world', 'links', 'standards-places'), door('How two makers use one text', 'diagram', 'spec-agree'), door('How makers test together', 'diagram', 'spec-test')],
  });
}

/** Stairs, one for each body: each step is a stage. The steps where somebody decides have the color. */
function paths(app, file) {
  const { kit, eng } = app, { T, box, at, group } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), rows = file.paths.rows, phone = eng.w <= 620, W = 2.25, D = 1.5, GAP = 2.75, UP = .13, most = Math.max(...rows.map(r => r.steps.length)), left = -most * W / 2, signs = [], nodes = [], { line, door } = tools(app, new Map(), file);
  rows.forEach((r, k) => {
    const z = (k - (rows.length - 1) / 2) * GAP, g = group(); signs.push(floor(T, left + .1, z + D / 2 + .1, r.name, 7, phone ? .7 : .56));
    r.steps.forEach((s, i) => { const x = left + (i + .5) * W, h = .14 + i * UP, b = at(box(W - .1, h, D, { tone: s.vote || s.end ? .58 : .95, accent: s.vote ? 1 : s.end ? 2 : 0 }), x, 0, z); b.userData.part = { n: k + 1, name: `${r.name}: ${s.name}`, note: s.text }; g.add(b); signs.push({ ...floor(T, 0, 0, s.name, W - .3, phone ? .5 : .42, true, .9), one: true, align: undefined, at: () => V(x, h + .01, z - .3) }); });
    g.userData = { era: 6, part: { n: k + 1, name: r.name, note: r.decides } }; root.add(g); nodes.push(g);
  });
  const li = beside(app, rows.map((r, k) => ({ name: r.name, nodes: () => [nodes[k]], body: [list('facts', line('li', ['Who may speak', r.who]), line('li', ['Who decides', r.decides], ...r.refs), ...(r.price ? [line('li', ['Who may read it', r.price])] : [])), list('facts', ...r.steps.map((s, i) => line('li', [`${i + 1}. ${s.name}`, s.text])))] })), [section('Who may speak, and who decides?', el('p', file.paths.what)), door('See the way of an internet standard as a diagram', 'diagram', 'spec-path'), door('Read the stories', 'links', 'standards')]);
  const deep = rows.length * GAP;
  return { root, caption: 'Each row is one body, and each step is a stage on its way. A vote or a last objection has the first color, and the finished standard has the second one.', signs: () => signs, ...frame(kit, [new T.Box3(V(left, 0, -deep / 2 + .5), V(-left, .8, deep / 2 + .3))], [.4, .5, .4]), ...li.ways };
}

/** A flat map with the home of each body, and its name on a small board beside it. */
async function places(app, file) {
  const { kit, eng } = app, { T, box, at, group, bar, cyl, ball } = kit, world = await app.data('world'), S = file.places, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], nodes = [], phone = eng.w <= 620, K = 16 / 360, X = lon => (lon - 10) * K, Z = lat => -(lat - 20) * K * 1.25, { line, door } = tools(app, new Map(), file);
  const area = p => { let s = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; s += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(s / 2); }, land = world.land.filter(p => area(p) > 6 && p[1] > -58).map(p => new T.Shape(Array.from({ length: p.length / 2 }, (_, i) => new T.Vector2(X(p[2 * i]), -Z(p[2 * i + 1])))));
  root.add(at(box(16.4, .1, 8.6, { tone: .97, cast: false }), 0, -.12, .35), kit.turn(kit.mesh(new T.ExtrudeGeometry(land, { depth: .06, bevelEnabled: false }), { tone: .78, cast: false }), -Math.PI / 2, 0, 0));
  S.items.forEach((d, i) => {
    const x = X(d.lon), z = Z(d.lat), [a, b] = [X(d.tile[0]), Z(d.tile[1])], w = 2.5, h = .62, accent = d.must ? 1 : 0, tile = at(box(w, .1, h, { tone: d.must ? .58 : .95, accent }), a, .2, b), g = group(tile, at(cyl(.02, .02, .42, { tone: .2 }, 10), x, .06, z), at(ball(.085, { tone: .5, accent: d.must ? 1 : 2 }, 18), x, .5, z), bar([x, .1, z], [a + Math.sign(x - a) * Math.min(w / 2, Math.abs(x - a)), .22, b + Math.sign(z - b) * Math.min(h / 2, Math.abs(z - b))], .014, { tone: .2 }, 8));
    g.userData = { era: 6, part: { n: i + 1, name: d.name, note: `${d.city}, since ${d.since}` } }; root.add(g); nodes.push(g); signs.push({ ...floor(T, 0, 0, d.name, w - .16, phone ? .4 : .34, true, .5), one: true, align: undefined, at: () => V(a, .31, b - .22) });
  });
  let figures; const li = beside(app, S.items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [list('facts', line('li', ['Home', d.city]), line('li', ['Since', d.since]), line('li', ['Can a rule be a must?', d.must ? 'Yes, for some things.' : 'Not by itself.'])), line('p', d.what, d.ref, ...(d.more == null ? [] : [d.more]))] })), [section('Who writes the rules here?', el('p', S.what), el('p', S.warn), figures = table('All of them as a table', ['Name', 'Since', 'A must?'], S.items.map(d => [d.name, d.since, d.must ? 'for some things' : 'no']))), door('Read the stories', 'links', 'standards'), door('From an idea to a standard', 'links', 'standards-paths')], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, caption: 'The home of eight standards bodies. The color marks the ones whose rules can be a must.', signs: () => signs, ...frame(kit, [new T.Box3(V(-8.2, -.1, -4), V(8.2, .4, 4.7))], [.3, .4, .3]), ...li.ways };
}
