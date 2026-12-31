// Medicine and science tools. Three drawings: famous instruments and treatments on terraces, how CRISPR cuts DNA in six steps, and what it costs to read the DNA of a person.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Tools and treatments', crispr: 'How CRISPR cuts DNA', cost: 'What it costs to read a genome' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('science'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `science-${pick.value}` : 'science', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view]}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'crispr' ? scissors(app, file, lib) : price(app, file, lib)) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'science', title: file.title, caption: `${file.items.length} stories about instruments and treatments. Time runs to the right. The color marks the ones that were the first of their kind, or close to it.`, early: 1890, spans: [[1890, '1895 to 1969'], [1970, '1970 to 1989'], [1990, '1990 to 2009'], [2010, 'since 2010']], over: 3.4, trend: 'On this page, by decade', intro: 'A new instrument often comes before a new idea: people see, measure or change something for the first time. In medicine, a tool must also be safe, and somebody must repair it and pay for it.',
    bright: d => !!d.first, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, door, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...(d.see ? [door(d.see[1], 'links', d.see[0])] : []), ...about(d.tech)],
    extra: ({ door }) => [door('How CRISPR cuts DNA', 'links', 'science-crispr'), door('What it costs to read a genome', 'links', 'science-cost')],
  });
}

const PITCH = 1.5, SIDE = .31; // the DNA: one turn, and the distance of a strand from the middle
/** A piece of DNA along x, from a to b: two strands and the steps between them. on(x): the accent of a step, or null for none. */
function dna(kit, a, b, on = () => 0) {
  const { group, tube, bar } = kit, p = (x, s) => [x, Math.sin(x / PITCH * 2 * Math.PI) * SIDE * s, Math.cos(x / PITCH * 2 * Math.PI) * SIDE * s], xs = Array.from({ length: Math.ceil((b - a) / .1) + 1 }, (_, i) => a + (b - a) * i / Math.ceil((b - a) / .1)), g = group(...[1, -1].map(s => tube(xs.map(x => p(x, s)), .036, { tone: s > 0 ? .3 : .6 }, xs.length * 2, 8)));
  for (let x = Math.ceil(a / .15) * .15; x <= b; x += .15) { const c = on(x); if (c != null) g.add(bar(p(x, 1), p(x, -1), c ? .06 : .022, { tone: c ? .6 : .85, accent: c }, 8)); } return g;
}
/** The guide: one strand with a letter at each of its 20 steps, and the loop that holds it in the protein. */
const guide = (kit, n = 20, gap = .11) => { const { group, tube, bar } = kit, w = n * gap, hint = { tone: .5, accent: 1 }; return group(tube([[-w / 2, 0, 0], [0, 0, 0], [w / 2, 0, 0]], .05, hint, 24, 8), ...Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + .5) * gap; return bar([x, 0, 0], [x, .22, 0], .028, hint, 6); })); };
/** Cas9: two lobes, one behind the DNA and one below it, so that the DNA stays in sight. */
const cas9 = kit => { const { group, at, ball } = kit, lobe = (x, y, z, a, b, c) => { const o = ball(1, { tone: .9 }, 32); o.scale.set(a, b, c); return at(o, x, y, z); }; return group(lobe(-.12, .16, -.62, .98, .62, .42), lobe(.16, -.44, -.08, .84, .3, .6)); };
const cell = (kit, sick) => { // a red blood cell: round with a dent, or bent like a sickle
  const { revolve, extrude, turn } = kit; if (!sick) return revolve([[0, .07], [.12, .08], [.24, .13], [.34, .12], [.39, .06], [.34, 0], [.24, 0], [0, 0]], { crease: .2 }, { tone: .6, accent: 1 }, 40);
  const N = 18, out = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * (i / N); return [Math.cos(a) * .46, Math.sin(a) * .46]; }), back = Array.from({ length: N - 1 }, (_, i) => { const a = Math.PI * (1 - (i + 1) / N); return [Math.cos(a) * .44, Math.sin(a) * .2]; }); return turn(extrude([...out, ...back], .1, { tone: .8 }), -Math.PI / 2);
};
/** One step as a small model, about 3 wide, on y = 0. */
function scene(kit, id) {
  const { group, at, box, many, turn, tube, ball, bar } = kit, H = .72;
  if (id === 'memory') { const g = group(), w = .34; for (let i = 0; i < 9; i++) g.add(at(i % 2 ? box(w - .04, .5, .62, { tone: .55, accent: [1, 2, 1, 3][(i - 1) / 2] }) : kit.cyl(.2, .2, .4, { tone: .85 }, 4), (i - 4) * w, 0, .5)); // repeats, and pieces of four viruses between them
    const head = ball(.34, { tone: .8 }, 6), V = [[-.9, 1], [.35, 2]]; V.forEach(([x, a]) => { const legs = [0, 1, 2, 3, 4, 5].map(k => { const t = k / 6 * 2 * Math.PI; return tube([[0, .3, 0], [Math.cos(t) * .24, .36, Math.sin(t) * .24], [Math.cos(t) * .38, 0, Math.sin(t) * .38]], .022, { tone: .4 }, 12, 5); }); g.add(at(group(at(head.clone(), 0, 1.02, 0), kit.at(kit.cyl(.09, .09, .52, { tone: .6, accent: a }, 12), 0, .28, 0), ...legs), x, 0, -.72)); }); return g; }
  if (id === 'guide') return group(at(guide(kit), 0, .16, .2), at(tube([[1.1, 0, 0], [1.35, .1, 0], [1.45, .5, 0], [1.3, .72, 0], [1.12, .6, 0], [1.16, .3, 0]], .05, { tone: .5, accent: 1 }, 40, 8), 0, .16, .2));
  if (id === 'search') return group(at(cas9(kit), -.1, H, 0), at(dna(kit, -1.7, 1.7, x => (x > .75 && x < 1.1 ? 3 : 0)), 0, H, 0), at(guide(kit, 12), -.25, H + .42, .12));
  if (id === 'cut') return group(at(cas9(kit), -.1, H, 0), at(dna(kit, -1.7, -.2, x => (x > -1 ? 1 : 0)), -.14, H, 0), at(dna(kit, .02, 1.7, x => (x > .75 && x < 1.1 ? 3 : x < .5 ? 1 : 0)), .14, H, 0));
  if (id === 'repair') return group(at(dna(kit, -1.7, 1.7, x => (Math.abs(x) < .1 ? null : 0)), 0, .5, -.62), at(dna(kit, -1.7, 1.7, x => (Math.abs(x) < .5 ? 2 : 0)), 0, .5, .62));
  const put = (sick, x, z, y = 0, a = 0) => at(turn(cell(kit, sick), 0, a), x, y, z); return group(put(true, -1.1, -.6, .06, .3), put(true, -1.1, .05, .06, .3), put(true, -1.1, .7, .06, .3), at(turn(extrudeArrow(kit), -Math.PI / 2), .12, .03, 0), put(false, .8, -.65), put(false, 1.4, .05), put(false, .7, .45));
}
const extrudeArrow = kit => kit.extrude([[-.32, -.08], [.05, -.08], [.05, -.22], [.34, 0], [.05, .22], [.05, .08], [-.32, .08]], .05, { tone: .3 });

function scissors(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group } = kit, S = file.crispr, items = S.items, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], nodes = [], phone = eng.w <= 620, W = 4.1, D = 4.3, COLS = 3, { line, door } = tools(app, lib, file);
  items.forEach((s, i) => {
    const x = (i % COLS - 1) * W, z = (Math.floor(i / COLS) - .5) * D, g = group(at(box(W - .16, .16, D - .16, { tone: .92, cast: false }), x, -.16, z), at(scene(kit, s.id), x, .01, z + (i < COLS ? -.5 : .25))); g.userData = { era: 6, part: { n: i + 1, name: s.name, note: s.what } }; root.add(g); nodes.push(g);
    signs.push(floor(T, x - W / 2 + .3, z + (i < COLS ? .75 /* before the high models of the front row */ : 1.62), `${i + 1} ${s.name}`, W - .5, phone ? .56 : .46, true));
  });
  const li = beside(app, items.map((s, i) => ({ name: s.name, nodes: () => [nodes[i]], body: [line('p', s.what, s.ref, ...(s.more == null ? [] : [s.more])), el('p', s.fact)] })), [section('Scissors with a guide', line('p', S.what, S.ref), el('p', S.warn)), door('Tools and treatments', 'links', 'science'), door('What it costs to read a genome', 'links', 'science-cost')]);
  return { root, caption: 'From a defense of bacteria to a treatment, in six steps. The guide and the places that it fits have the same color.', signs: () => signs, ...frame(kit, [new T.Box3(V(-COLS * W / 2, -.16, -D), V(COLS * W / 2, 1.3, D))], [.4, .4, .4]), ...li.ways };
}

const short = v => (v >= 1e6 ? `$${+(v / 1e6).toPrecision(2)} million` : `$${Math.round(v).toLocaleString('en-US')}`);
function price(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, Links } = kit, S = file.cost, items = S.items, { line, door } = tools(app, lib, file), V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, W = .62, LOW = 2, HIGH = 8, UP = .85, L = items.length * W, h = v => (Math.log10(v) - LOW) * UP, X = i => (i + .5) * W - L / 2, B = -1.75, top = h(10 ** HIGH);
  root.add(at(box(L + .5, .14, 3.6, { tone: .92, cast: false }), 0, -.14, 0), at(box(L + .5, top + .2, .08, { tone: .97, cast: false }), 0, 0, B - .04), new Links(Array.from({ length: HIGH - LOW }, (_, k) => [[-L / 2 - .2, (k + 1) * UP, B + .01], [L / 2 + .2, (k + 1) * UP, B + .01]]), 'guide'));
  items.forEach((d, i) => {
    const own = at(box(W - .08, h(d.value), .8, { tone: .6, accent: 1 }), X(i), 0, .5), law = at(box(W - .08, h(d.moore), .6, { tone: .45, cast: false }), X(i), 0, -.95), g = group(own, law); g.userData = { era: d.year < 2006 ? 5 : d.year < 2020 ? 6 : 7, part: { n: i + 1, name: String(d.year), note: short(d.value) } }; root.add(g); nodes.push(g);
    if (i % 3 === 0) signs.push({ ...floor(T, 0, 0, String(d.year), 1.6, phone ? .6 : .5, true), align: undefined, at: () => V(X(i), .01, 1.35) });
  });
  for (const [k, t] of [[3, '$1,000'], [4, '$10,000'], [5, '$100,000'], [6, '$1 million'], [7, '$10 million'], [8, '$100 million']]) signs.push({ ...floor(T, 0, 0, t, 2.6, phone ? .52 : .42), down: V(0, -1, 0), h: .6, at: () => V(L / 2 + .4, (k - LOW) * UP, B) });
  let figures; const li = beside(app, items.map((d, i) => ({ name: String(d.year), nodes: () => [nodes[i]], body: [list('facts', line('li', ['One genome', short(d.value)], S.ref), line('li', ['If it halved every two years', short(d.moore)]))] })), [section('From millions to hundreds', line('p', S.what, S.ref), el('p', S.why), el('p', S.moore), el('p', S.warn), figures = table('All numbers as a table', ['Year', 'One genome', 'Halved every two years'], items.map(d => [d.year, short(d.value), short(d.moore)]))), door('Tools and treatments', 'links', 'science'), door('How CRISPR cuts DNA', 'links', 'science-crispr')], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, entire: true, caption: 'What it costs to read as much DNA as one person has. Each line up is ten times more money. Behind: a price that halves every two years.', signs: () => signs, ...frame(kit, [new T.Box3(V(-L / 2 - .25, -.14, B - .08), V(L / 2 + .25, .2, 1.85)), new T.Box3(V(-L / 2 - .25, 0, B - .08), V(L / 2 + 2.9, top + .2, B))], [.4, .4, .4]), ...li.ways };
}
