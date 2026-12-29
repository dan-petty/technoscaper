// Transport, cities and factories. Three drawings: famous inventions on terraces, a street that is cut open, and container ships at one scale.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Famous inventions', street: 'What lies under a street', ships: 'How container ships grew' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('works'), library(app.data).catch(() => new Map())]), view = VIEWS[first] ? first : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `works-${pick.value}` : 'works', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title}: ${VIEWS[view].toLowerCase()}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'street' ? street(app, file, lib) : ships(app, file, lib)) } : stories(app, file, lib, first);
}

function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'works', title: file.title, caption: `${file.items.length} stories about how we move, build and make things. Time runs to the right. The color marks the ones that were the first of their kind, or close to it.`, early: 1800, spans: [[1800, '1803 to 1899'], [1900, '1900 to 1949'], [1950, '1950 to 1999'], [2000, 'since 2000']], over: 3.4, trend: 'On this page, by decade', intro: 'Computers get the headlines, but a city runs on pipes, rails and machines. Many ideas of computing came from here: programs on cards, signals that stop in time, and boxes of one size.',
    bright: d => !!d.first, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...about(d.tech)],
    extra: ({ door }) => [door('What lies under a street', 'links', 'works-street'), door('How container ships grew', 'links', 'works-ships')],
  });
}

// Where each thing comes out of the front of the block: [x, y of the middle, x of the name, width of the name].
const PLACE = { road: [0, 0, -1.55, 3.4], telecom: [-4.2, -.95, -3.6, 3], power: [1.35, -.95, 1.95, 3], gas: [-4.2, -2.3, -3.75, 3], heat: [1.35, -2.3, 1.95, 3], rain: [-4.2, -3.65, -3.6, 3], water: [1.35, -3.65, 1.95, 3], sewer: [-3.95, -5.3, -3.05, 2.2], subway: [1.7, -6.05, 3.15, 2] };
function street(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, turn, cyl, washer, slab, ball, extrude } = kit, S = file.under, items = S.items, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, W = 5.2, DEEP = 7.75, FRONT = 2.2, OUT = .75, { line, door } = tools(app, lib, file);
  const along = (o, x, y, z) => at(turn(o, Math.PI / 2), x, y, z), pipe = (x, y, R, r, hint, inner) => group(along(washer(R, r, OUT + .1, hint, 40), x, y, FRONT - .1), along(cyl(r, r, .12, inner ?? { tone: .12, cast: false }, 32), x, y, FRONT - .05)); // a pipe comes out of the ground toward the viewer
  // The ground in three layers, with the sidewalks and the road on top.
  let y = 0; for (const [h, tone] of [[1.62, .86], [2.78, .74], [DEEP - 4.4, .82]]) { y -= h; root.add(at(box(2 * W, h, 2 * FRONT, { tone, cast: false }), 0, y, 0)); }
  for (const s of [-1, 1]) root.add(at(box(W - 2.4, .14, 2 * FRONT, { tone: .95 }), s * (W + 2.4) / 2, 0, 0)); root.add(at(box(4.8, .04, 2 * FRONT, { tone: .5, cast: false }), 0, 0, 0)); for (const z of [-1.6, -.4, .8]) root.add(at(box(.1, .01, .6, { tone: 1, cast: false }), -.9, .045, z));
  const tree = (x, z) => group(at(cyl(.07, .05, .7, { tone: .4 }, 10), x, .14, z), at(ball(.45, { tone: .7, accent: 2 }, 14), x, 1.15, z)), lamp = (x, z) => group(at(cyl(.06, .04, 2.1, { tone: .3 }, 10), x, .14, z), at(box(.75, .07, .1, { tone: .3 }), x + .3, 2.2, z)); root.add(tree(-4.3, -1.3), tree(4.4, -1.4), lamp(-2.75, -.6), at(kit.group(at(slab(.86, .3, 1.7, .16, { tone: .9 }), 0, .14, 0), at(slab(.72, .28, .95, .14, { tone: .35 }), 0, .44, .1), ...[-1, 1].flatMap(a => [-1, 1].map(b => at(turn(cyl(.17, .17, .1, { tone: .2 }, 20), 0, 0, Math.PI / 2), a * .42 + .05, .2, b * .55)))), 1.1, 0, -.9));
  const made = {
    road: () => group(turnedLoop(kit, 1.1, .9), at(cyl(.05, .05, 2, { tone: .3 }, 10), 2.75, .14, 1.4), at(box(.34, .86, .26, { tone: .25 }), 2.75, 1.7, 1.4), ...[3, 0, 2].map((a, i) => at(turn(cyl(.09, .09, .05, { tone: a ? .5 : .9, accent: a }, 16), Math.PI / 2), 2.75, 2.4 - i * .26, 1.54))),
    telecom: (x, y) => { const h = []; for (const a of [-1, 1]) for (const b of [-1, 1]) h.push([a, b]); return group(at(box(.86, .86, OUT, { tone: .93 }), x, y - .43, FRONT + OUT / 2), ...h.map(([a, b], i) => along(cyl(.15, .15, i < 3 ? .3 : .02, { tone: i < 3 ? .5 : .1, accent: i < 3 ? 1 : 0 }, 20), x + a * .21, y + b * .21, FRONT + OUT - .01))); },
    power: (x, y) => group(...[[-.26, -.18], [.26, -.18], [0, .27]].map(([a, b]) => group(along(cyl(.24, .24, OUT, { tone: .35 }, 28), x + a, y + b, FRONT), along(cyl(.12, .12, .3, { tone: .55, accent: 3 }, 20), x + a, y + b, FRONT + OUT - .02)))),
    gas: (x, y) => pipe(x, y, .27, .2, { tone: .6, accent: 2 }), heat: (x, y) => group(...[-.3, .3].map(a => group(pipe(x + a, y, .27, .13, { tone: .95 }), along(washer(.16, .12, OUT + .3, { tone: .5, accent: 3 }, 24), x + a, y, FRONT)))),
    rain: (x, y) => pipe(x, y, .42, .34, { tone: .9 }), water: (x, y) => pipe(x, y, .4, .32, { tone: .6, accent: 1 }, { tone: .7, accent: 1, cast: false }),
    sewer: (x, y) => group(pipe(x, y, .72, .56, { tone: .66 }), along(extrude(half(.56), .5, { tone: .35, cast: false }), x, y, FRONT + .3)),
    subway: (x, y) => group(along(washer(1.3, 1.16, .35, { tone: .9 }, 64), x, y, FRONT - .1), along(cyl(1.16, 1.16, .05, { tone: .16, cast: false }, 48), x, y, FRONT - .03), at(turn(extrude(front(.86, .9), .6, { tone: .9 }), 0, 0, 0), x, y - .05, FRONT + .3), at(box(1.1, .5, .04, { tone: .12, cast: false }), x, y + .02, FRONT + .6), at(box(1.36, .14, .04, { tone: .5, accent: 3, cast: false }), x, y - .42, FRONT + .6), ...[-.5, .5].map(a => at(cyl(.07, .07, .02, { tone: 1 }, 12), x + a, y - .6, FRONT + .61))),
  };
  items.forEach((d, i) => {
    const [x, py, nx, w] = PLACE[d.id], g = made[d.id](x, py); g.userData = { era: 5, part: { n: i + 1, name: d.name, note: d.what }, ...(d.door && { enter: { scene: d.door[1], arg: d.door[2] } }) }; root.add(g); nodes.push(g);
    if (d.id !== 'road') signs.push({ ...floor(T, 0, 0, `${i + 1} ${d.name}`, w, phone ? .56 : .46, true), down: V(0, -1, 0), h: .7, at: () => V(nx, py, FRONT + .02) }); else signs.push(floor(T, nx - .7, 1.62, `${i + 1} ${d.name}`, w, phone ? .5 : .42, true));
  });
  const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref, ...(d.more == null ? [] : [d.more])), el('p', d.fact), ...(d.door ? [door(...d.door)] : [])] })), [section('Under your feet', el('p', S.what), el('p', S.warn)), door('Famous inventions', 'links', 'works'), door('How container ships grew', 'links', 'works-ships')]);
  return { root, caption: 'A street, cut open. Everything that comes out of the front is a pipe, a cable or a tunnel.', signs: () => signs, ...frame(kit, [new T.Box3(V(-W, -DEEP, -FRONT), V(W, .2, FRONT + OUT)), new T.Box3(V(-W, 0, -1.5), V(W, 2.4, 1.5))], [.4, .4, .4]), ...li.ways };
}
const half = r => Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI; return [Math.cos(a) * r, -.12 + Math.sin(a) * -r * .78]; });
const front = (w, h) => [[-w, -h * .8], [w, -h * .8], [w, h * .3], [w * .66, h * .85], [-w * .66, h * .85], [-w, h * .3]]; // the front of a train in a round tunnel
const turnedLoop = (kit, w, d) => kit.group(...[-1, 1].flatMap(s => [kit.at(kit.box(2 * w, .03, .07, { tone: .6, accent: 1, cast: false }), .9, .045, .5 + s * d * .6), kit.at(kit.box(.07, .03, d * 1.2, { tone: .6, accent: 1, cast: false }), .9 + s * w, .045, .5)]));

const M = 1 / 36, BLOCK = 500; // one unit is 36 meters; one block is 500 containers
/** One ship at the common scale: a hull, the bridge, and its boxes in blocks of 500. */
function ship(kit, d) {
  const { group, at, box, extrude, turn, many } = kit, L = d.long * M, B = d.wide * M, n = Math.max(1, Math.round(d.teu / BLOCK)), H = .3 + B * .22, hull = [[-L / 2, -B * .4], [-L / 2 + .15, -B / 2], [L / 2 - B * .9, -B / 2], [L / 2, 0], [L / 2 - B * .9, B / 2], [-L / 2 + .15, B / 2], [-L / 2, B * .4]], g = group(at(turn(extrude(hull, H, { tone: .5 }), -Math.PI / 2), 0, H / 2, 0));
  if (d.teu < BLOCK) return group(g, at(box(L * .4, .09, B * .8, { tone: .6, accent: 1 }), .1, H, 0), at(box(.3, .5, B * .8, { tone: .97 }), -L / 2 + .5, H, 0));
  const cols = Math.min(13, Math.ceil(n / 4) + (n < 12 ? 2 : 0)), from = -L / 2 + .25, w = (L - B * .8 - .75) / cols, rows = d.wide > 40 ? 2 : 1, at2 = []; for (let i = 0; i < n; i++) { const c = i % cols, k = Math.floor(i / cols), r = k % rows, y = Math.floor(k / rows); at2.push([from + (c + .5) * w + (c >= Math.floor(cols * .7) ? .42 : 0), H + y * .42, rows > 1 ? (r - .5) * B * .47 : 0]); }
  const x = from + Math.floor(cols * .7) * w + .2; return group(g, many(box(w - .06, .38, B * (rows > 1 ? .44 : .86), {}), at2, { tone: .6, accent: 1 }), at(box(.28, 1.25, B * .9, { tone: .97 }), x, H, 0));
}

function ships(app, file, lib) {
  const { kit, eng } = app, { T, box, at } = kit, S = file.ships, items = S.items, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), nodes = [], signs = [], phone = eng.w <= 620, L = 400 * M, SIDE = 6.2 /* room for the names, before the ships */, D = 2.8, { line, door } = tools(app, lib, file), Z = i => (i - (items.length - 1) / 2) * D, deep = items.length * D;
  root.add(at(box(L + 1 + SIDE, .16, deep + .3, { tone: .9, cast: false }), SIDE / 2, -.16, 0));
  items.forEach((d, i) => {
    const g = at(ship(kit, d), L / 2 - d.long * M / 2, 0, Z(i)); g.userData = { era: d.year < 1970 ? 3 : d.year < 2020 ? 6 : 7, part: { n: i + 1, name: d.name, note: `${d.say} containers` } }; root.add(g); nodes.push(g);
    signs.push(floor(T, L / 2 + .5, Z(i), `${d.name}: ${d.say}`, SIDE - .3, phone ? .7 : .6, true));
  });
  let figures; const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [list('facts', line('li', ['Containers', d.say]), line('li', ['Since', d.year]), line('li', ['Length', `${d.long} m`])), line('p', d.what, d.ref, ...(d.more == null ? [] : [d.more]))] })), [section('More boxes on one ship', el('p', S.what), el('p', S.warn), figures = table('All numbers as a table', ['Ship', 'Since', 'Containers', 'Length'], items.map(d => [d.name, d.year, d.say, `${d.long} m`]))), door('Famous inventions', 'links', 'works'), door('What lies under a street', 'links', 'works-street')], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, caption: 'Six ships at one scale. Each colored block is 500 containers of 20 feet.', signs: () => signs, ...frame(kit, [new T.Box3(V(-L / 2 - .5, -.16, -deep / 2 - .15), V(L / 2 + .5, 1.8, deep / 2 + .15)), new T.Box3(V(L / 2, -.16, -deep / 2 - .15), V(L / 2 + .5 + SIDE, .1, deep / 2 + .15))], [.4, .4, .4]), ...li.ways };
}
