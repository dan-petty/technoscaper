// Games and 3D graphics. Three drawings: famous games on terraces, one teapot in six steps from lines to real mirrors, and the games with the most copies sold.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { towers } from './money.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Famous games', teapot: 'How a computer draws a teapot', sold: 'The best-sold games' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('games'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `games-${pick.value}` : 'games', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'teapot' ? teapots(app, file, lib) : sold(app, file)) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'games', title: file.title, caption: `${file.items.length} stories about games. Time runs to the right. The color marks the ones that were the first of their kind, or close to it.`, early: 1950, spans: [[1950, '1958 to 1979'], [1980, '1980 to 1989'], [1990, '1990 to 1999'], [2000, 'since 2000']], over: 3.4, trend: 'On this page, by decade', intro: 'Games ask a lot from a computer: pictures, sound, a network and an answer at once. So many ideas were tried in a game first, and the graphics cards made for games now also train AI models.',
    bright: d => !!d.first, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...about(d.tech)],
    extra: ({ door }) => [door('How a computer draws a teapot', 'links', 'games-teapot'), door('The best-sold games', 'links', 'games-sold'), door('Graphics card', 'tech', 'graphics-card')],
  });
}

// The body and the lid of the teapot as [radius, height], from the foot to the knob.
const SHAPE = [[.42, 0], [.6, .09], [.72, .27], [.72, .46], [.61, .67], [.5, .78], [.47, .82], [.28, .9], [.1, .94], [.08, .99], [.11, 1.05], [.06, 1.1]], ROUGH = [0, 2, 4, 5, 7, 9, 11].map(i => SHAPE[i]);
const SPOUT = [[.6, .26, 0], [.82, .36, 0], [.95, .6, 0], [1.12, .78, 0]], GRIP = [[-.62, .66, 0], [-.95, .7, 0], [-1.06, .5, 0], [-.92, .3, 0], [-.68, .24, 0]];

/** The same teapot, drawn in the way of one step. */
function teapot(kit, id) {
  const { T, group, revolve, tube, many, ball, mesh, bar } = kit, solid = (pts, hint, seg) => revolve([[0, pts[0][1]], ...pts, [0, pts.at(-1)[1]]], { crease: .2 }, hint, seg), on = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const ends = (hint, sides = 14, seg = 0) => [tube(SPOUT, .1, hint, seg, sides), tube(GRIP, .055, hint, seg, sides)];
  const flat = o => { const g = o.geometry.toNonIndexed(); g.computeVertexNormals(); o.geometry = g; return o; }; // each face has its own light
  if (id === 'lines') {
    const N = 10, hint = { tone: .2, accent: 1 }, r = .013, g = group(); for (const [R, y] of ROUGH) g.add(tube([...Array.from({ length: N + 1 }, (_, i) => on(R, y, i / N * 2 * Math.PI))], r, hint, N * 5, 5)); for (let i = 0; i < N; i++) for (let k = 1; k < ROUGH.length; k++) { const a = i / N * 2 * Math.PI; g.add(bar(on(...ROUGH[k - 1], a), on(...ROUGH[k], a), r, hint, 5)); }
    for (const [pts, R] of [[SPOUT, .1], [GRIP, .055]]) for (const s of [-1, 1]) g.add(tube(pts.map(([x, y, z]) => [x, y + s * R * .6, z + s * R * .6]), r, hint, 0, 5)); return g;
  }
  const hint = { tone: .8 }; if (id === 'faces') return group(flat(solid(ROUGH, hint, 10)), ...ends(hint, 5, 5).map(flat));
  if (id === 'picture') { const N = 12, g = group(solid(SHAPE.map(([r, y]) => [r - .006, y]), { tone: .95 }, 64), ...ends({ tone: .95 })); // a chessboard, wrapped around the body
    [[1, 2], [2, 3], [3, 4], [4, 5]].forEach(([a, b], row) => { for (let i = row % 2; i < N; i += 2) { const [p, q] = [SHAPE[a], SHAPE[b]]; g.add(revolve([[p[0] - .03, p[1]], [p[0] + .004, p[1]], [q[0] + .004, q[1]], [q[0] - .03, q[1]]], { open: 2 * Math.PI * (1 - 1 / N), start: i / N * 2 * Math.PI }, { tone: .5, accent: 1 }, 96)); } }); return g; }
  if (id === 'program') { const at = []; for (let k = 0; k < 9; k++) { const y = .1 + k * .078, j = SHAPE.findIndex(p => p[1] > y), [p, q] = [SHAPE[j - 1], SHAPE[j]], R = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); for (let i = 0; i < 26; i++) at.push(on(R, y, (i + k % 2 / 2) / 26 * 2 * Math.PI)); } return group(solid(SHAPE, hint, 64), ...ends(hint), many(ball(.042, {}, 10), at, { tone: .55, accent: 1, eachId: false })); }
  return group(solid(SHAPE, hint, 64), ...ends(hint));
}

function teapots(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, turn, extrude } = kit, S = file.steps, items = S.items, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], nodes = [], phone = eng.w <= 620, W = 3.1, D = 3.8, COLS = 3, DEEP = 1.3, { line, door, about } = tools(app, lib, file), X = i => (i % COLS - 1) * W, Z = i => (Math.floor(i / COLS) - .5) * D;
  // A thick table. At the mirror, it has a hole, and the picture in the mirror is a second teapot that hangs below.
  const w = COLS * W + .1, d = 2 * D + .1, m = items.findIndex(s => s.id === 'rays'), [mx, mz, r] = [X(m), Z(m) - .35, 1.12], hole = [[mx - r, -mz - r], [mx + r, -mz - r], [mx + r, -mz + r], [mx - r, -mz + r]];
  root.add(at(turn(extrude([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], .2, { tone: .9, cast: false }, [hole]), -Math.PI / 2), 0, -.1, 0), at(box(2 * r + .02, .04, 2 * r + .02, { tone: .62, cast: false }), mx, -DEEP - .04, mz));
  for (const [bw, bd, x, z] of [[2 * r, .04, mx, mz - r], [.04, 2 * r, mx - r, mz]]) root.add(at(box(bw, DEEP - .2, bd, { tone: .62, cast: false }), x, -DEEP, z));
  root.add(at(box(w, DEEP - .2, .04, { tone: .84, cast: false }), 0, -DEEP, d / 2 - .02), at(box(.04, DEEP - .2, d, { tone: .84, cast: false }), w / 2 - .02, -DEEP, 0));
  items.forEach((s, i) => {
    const x = X(i), z = Z(i) - .35, pot = turn(teapot(kit, s.id), 0, Math.PI / 4), g = group(at(pot, x, .01, z)); if (s.id === 'rays') { const below = turn(teapot(kit, s.id), 0, Math.PI / 4); below.scale.y = -1; g.add(at(below, x, -.01, z)); }
    g.userData = { era: s.year < 1971 ? 3 : s.year < 1989 ? 4 : 5, part: { n: i + 1, name: s.name, note: s.what }, ...(s.tech && { enter: { scene: 'tech', arg: s.tech } }) }; root.add(g); nodes.push(g);
    signs.push({ ...floor(T, x - W / 2 + .25, Z(i) + (i < COLS ? .62 : .95) /* in front of the hole */, `${i + 1} ${s.name}`, W - .4, phone ? .56 : .46, true), at: () => V(x - W / 2 + .25, .11, Z(i) + (i < COLS ? .62 : .95)) });
  });
  const li = beside(app, items.map((s, i) => ({ name: s.name, nodes: () => [nodes[i]], body: [line('p', s.what, s.ref, ...(s.more == null ? [] : [s.more])), list('facts', line('li', ['The idea', s.year]), line('li', ['For players', `${s.play}, ${s.game}`])), ...about(s.tech)] })), [section('From lines to light', line('p', S.what, S.ref), el('p', S.fact), el('p', S.warn)), section('What this page does', el('p', 'Your browser draws this page with the steps 2 and 5: it asks which face is the nearest, and small programs on your graphics chip give each style its look. Change the style, and see how much a small program can do.')), door('Famous games', 'links', 'games'), door('Graphics card', 'tech', 'graphics-card')]);
  return { root, caption: 'The same teapot, drawn in six ways. Each step adds something to the one before it.', signs: () => signs, ...frame(kit, [new T.Box3(V(-w / 2, -DEEP, -d / 2), V(w / 2, 1.1, d / 2))], [.4, .4, .4]), ...li.ways };
}

function sold(app, file) {
  const S = file.sold, items = S.items, { line, door } = tools(app, new Map(), file), { nodes, ...drawn } = towers(app, items, { n: d => String(Math.round(d.value)), part: d => ({ name: `${d.name}, ${d.year}`, note: `${d.value} million copies` }), enter: () => null });
  let figures; const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [list('facts', line('li', ['Copies sold', `${d.value} million`]), line('li', ['First sold', d.year])), line('p', d.what, d.ref ?? S.ref)] })), [section('Copies sold', line('p', S.what, S.ref), el('p', S.warn), figures = table('All numbers as a table', ['Game', 'Year', 'Million copies'], items.map(d => [d.name, d.year, d.value]))), door('Famous games', 'links', 'games'), door('How a computer draws a teapot', 'links', 'games-teapot')], k => figures?.pick(k == null ? -1 : k - 1));
  return { ...drawn, ...li.ways, caption: 'Each tower is the number of copies of one game that were sold, in millions.' };
}
