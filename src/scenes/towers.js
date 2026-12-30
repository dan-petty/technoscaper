// Radio towers and antennas to scale. Three drawings: the tallest towers, the widest dishes, and the size of an antenna beside the length of its wave.
import { tools, list, frame } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
import { TALL, WIDE, STEP, along } from '../core/towers.js';
const VIEWS = { '': 'The tallest towers', dishes: 'The widest dishes', waves: 'Antenna and wave' }, P = Math.PI;

export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('signals/towers'), library(app.data).catch(() => new Map())]), [a, b = ''] = first.split('-'), view = VIEWS[a] ? a : '', item = view ? b : a, { side, open } = app, link = v => (v ? `towers-${v}` : 'towers');
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: link(pick.value), swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  const t = tools(app, lib, file), items = file.items.filter(d => d.view === view), more = Object.entries(VIEWS).filter(([v]) => v !== view).map(([v, name]) => t.door(name, 'links', link(v)));
  const ways = d => { if (!d.door) return []; const [scene, arg] = d.door.split(':'); return scene === 'tech' ? t.about(arg) : [t.door({ radiotower: 'Take a radio tower apart', earthstation: 'Take a dish apart', voyager: 'Take Voyager apart' }[arg], scene, arg)]; };
  const out = (view === 'waves' ? waves : view ? dishes : tall)(app, file, items, { ...t, ways, more }); const at0 = items.findIndex(d => d.id === item); if (at0 >= 0) out.li.rows[at0].open = true;
  return { title: view ? `${file.title}: ${VIEWS[view].toLowerCase()}` : file.title, credits: credits(file.refs), callouts: () => [], radius: 24, ...out, ...out.li.ways };
}
const era = y => (y < 1906 ? 1 : y < 1955 ? 2 : y < 1971 ? 3 : y < 1989 ? 4 : y < 2006 ? 5 : y < 2020 ? 6 : 7);
const enter = d => { if (!d.door) return {}; const [scene, arg] = d.door.split(':'); return { enter: { scene, arg } }; };
const upward = (T, x, z, text, w, big) => ({ ...floor(T, x, z, text, w, big, true), right: new T.Vector3(0, 0, -1), down: new T.Vector3(1, 0, 0) }); // a name that lies on the ground and leads to the foot of its thing

const named = (T, x, foot, text, big, w) => ({ ...upward(T, x, foot, text, w, big), align: 'end', one: true }); // it ends at the foot

function tall(app, file, items, { line, ways, more }) {
  const { kit, eng } = app, { T, box, at, group } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], phone = eng.w <= 620, D = 2.45, NAME = phone ? 7.6 : 7, big = phone ? .66 : .56, W = items.length * D + .4, BACK = -1.7, X = i => (i - (items.length - 1) / 2) * D;
  root.add(at(box(W, .16, NAME + 1.6 - BACK, { tone: .9, cast: false }), 0, -.16, (NAME + 1.6 + BACK) / 2));
  const nodes = items.map((d, i) => { const g = at(d.form === 'mast' ? mast(kit, d.size / TALL, d.id === 'cutler' ? 3 : 5, d.gone ? 0 : 1) : TOWERS[d.id](kit, m => m / TALL), X(i), 0, 0); g.userData = { era: era(d.since), part: { n: i + 1, name: d.name, note: d.what }, ...enter(d) }; root.add(g); signs.push(named(T, X(i) - .3, d.id === 'eiffel' || d.id === 'burj' ? 1.55 : 1.2, `${i + 1} ${d.name}, ${d.size} m`, big, NAME)); return g; });
  let figures; const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), list('facts', line('li', ['Height', `${d.size} m`]), line('li', d.gone ? ['Stood', `${d.since} to ${d.gone}`] : ['Since', d.since])), line('p', d.fact.text, d.fact.ref), ...ways(d)] })), [
    section('As high as possible', el('p', file.what), el('p', file.tall.what), el('p', file.tall.how), figures = table('All heights as a table', ['Name', 'Height', 'Since'], items.map(d => [d.name, `${d.size} m`, d.gone ? `${d.since}, fell ${d.gone}` : String(d.since)]))), ...more], k => figures?.pick(k == null ? -1 : k - 1));
  const top = items.at(-1).size / TALL; return { root, li, caption: 'Nine radio towers and one house at one scale. The colored masts are held by ropes. The mast without color fell in 1991.', signs: () => signs, ...frame(kit, [new T.Box3(V(-W / 2, -.16, BACK), V(W / 2, .1, NAME + 1.6)), new T.Box3(V(X(items.length - 2), 0, -.6), V(W / 2, top, .6)), new T.Box3(V(X(3) - .4, 0, -.4), V(X(4), items[4].size / TALL + .3, .4))], [.4, .4, .4]) };
}

/** A thin mast with ropes in three directions. */
function mast(kit, h, levels, accent) {
  const { group, lattice, bar, weld, at, cyl, box } = kit, ropes = [], R = .95; for (let i = 1; i <= levels; i++) for (const a of [-P / 2, P / 6, 5 * P / 6]) { const r = i > levels / 2 ? R : R * .62; ropes.push(bar([0, h * i / (levels + .35), 0], [Math.cos(a) * r, 0, Math.sin(a) * r], .013)); }
  return group(lattice(.2, .2, h, Math.round(h * 2.6), .026, { tone: accent ? .5 : .75, accent }), weld(group(...ropes), { tone: .55, cast: false }), at(box(.42, .06, .42, { tone: .6 }), 0, 0, 0), at(cyl(.02, .012, .3, { tone: .3 }, 8), 0, h - .02, 0));
}
const TOWERS = {
  grimeton: (k, u) => k.group(k.lattice(.42, .16, u(127), 6, .025, { tone: .45 }), k.at(k.box(.09, .07, 1.3, { tone: .4 }), 0, u(127), 0), ...[-.6, -.3, .3, .6].map(z => k.at(k.cyl(.02, .02, .16, { tone: .8 }, 8), 0, u(127) - .16, z))),
  eiffel: (k, u) => { const { group, at, lattice, box, cyl, bar, weld } = k, legs = [], S = [[0, 62.5, 13], [57, 34, 8], [115, 17, 5]].map(a => a.map(u)); // a leg: height, distance from the middle, half of its width
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 2; i++) { const [y, c, w] = S[i], [y2, c2, w2] = S[i + 1]; for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { legs.push(bar([sx * (c - w) + a * w, y, sz * (c - w) + b * w], [sx * (c2 - w2) + a * w2, y2, sz * (c2 - w2) + b * w2], .03)); legs.push(bar([sx * (c - w) + a * w, y, sz * (c - w) + b * w], [sx * (c2 - w2) + (a === b ? -a : a) * w2, y2, sz * (c2 - w2) + (a === b ? b : -b) * w2], .018)); } }
    return group(weld(group(...legs), { tone: .45 }), at(lattice(u(34), u(9), u(161), 9, .024, { tone: .45 }), 0, u(115), 0), at(box(u(74), .12, u(74), { tone: .9 }), 0, u(55), 0), at(box(u(40), .1, u(40), { tone: .9 }), 0, u(113), 0), at(box(.3, .16, .3, { tone: .7 }), 0, u(276), 0), at(cyl(.045, .02, u(330) - u(279), { tone: .3 }, 10), 0, u(279), 0)); },
  ostankino: (k, u) => k.group(k.cyl(u(30), u(9), u(63), { tone: .8 }, 32), k.at(k.cyl(u(9), u(5), u(322), { tone: .85 }, 28), 0, u(63), 0), k.at(k.cyl(.17, .2, .55, { tone: .45 }, 28), 0, u(325), 0), ...[[385, .07, 60], [445, .05, 50], [495, .025, 45]].map(([y, r, h]) => k.at(k.cyl(r, r * .85, u(h), { tone: .35 }, 14), 0, u(y), 0))),
  cn: (k, u) => k.group(...[0, 1, 2].map(i => k.turn(k.weld(k.group(k.extrude([[0, 0], [.62, 0], [.2, u(330)], [0, u(330)]], .16))), 0, i * 2 * P / 3 + .3, 0)).map(o => k.weld(o, { tone: .85 })), k.at(k.cyl(.12, .1, u(447) - u(330), { tone: .85 }, 20), 0, u(330), 0), k.at(k.cyl(.28, .42, .16, { tone: .5 }, 36), 0, u(335), 0), k.at(k.cyl(.42, .3, .22, { tone: .7 }, 36), 0, u(335) + .16, 0), k.at(k.cyl(.17, .15, .16, { tone: .5 }, 24), 0, u(447), 0), k.at(k.cyl(.05, .02, u(96), { tone: .35 }, 12), 0, u(457), 0)),
  canton: (k, u) => { const n = 22, H = u(450), at2 = (a, t) => { const w = 1.75; return [Math.cos(a + (t ? w : 0)) * (t ? .5 : .68), t ? H : 0, Math.sin(a + (t ? w : 0)) * (t ? .4 : .5)]; }, tubes = Array.from({ length: n }, (_, i) => k.bar(at2(i / n * 2 * P, 0), at2(i / n * 2 * P, 1), .024)); const rings = Array.from({ length: 13 }, (_, i) => { const t = (i + 1) / 14, a = Array.from({ length: 25 }, (_, j) => { const p = at2(j / 24 * 2 * P, 0), q = at2(j / 24 * 2 * P, 1); return p.map((v, m) => v + (q[m] - v) * t); }); return k.tube(a, .013, {}, 48, 6); }); return k.group(k.weld(k.group(...tubes, ...rings), { tone: .5 }), k.cyl(.14, .14, H, { tone: .8 }, 20), k.at(k.cyl(.09, .06, u(80), { tone: .4 }, 14), 0, H, 0), k.at(k.cyl(.035, .015, u(74), { tone: .3 }, 10), 0, u(530), 0)); },
  skytree: (k, u) => k.group(k.lattice(u(60), u(24), u(345), 11, .032, { tone: .5 }), k.cyl(.13, .13, u(490), { tone: .85 }, 20), k.at(k.cyl(.26, .46, .3, { tone: .75 }, 36), 0, u(340), 0), k.at(k.lattice(.3, .24, u(95), 5, .022, { tone: .5 }), 0, u(355), 0), k.at(k.cyl(.2, .32, .24, { tone: .75 }, 32), 0, u(445), 0), k.at(k.cyl(.075, .07, u(100), { tone: .4 }, 14), 0, u(495), 0), k.at(k.cyl(.04, .015, u(42), { tone: .3 }, 10), 0, u(592), 0)),
  burj: (k, u) => { const g = [], wing = [[.98, 180], [.82, 270], [.66, 360], [.5, 440], [.34, 520]]; for (let i = 0; i < 3; i++) for (const [j, [r, h]] of wing.entries()) { const a = i * 2 * P / 3 + .52; g.push(k.at(k.turn(k.box(.2, u(h + i * 28), .36), 0, -a, 0), Math.cos(a) * (r - .1), 0, Math.sin(a) * (r - .1))); } return k.group(k.weld(k.group(...g), { tone: .93 }), k.cyl(.27, .25, u(585), { tone: .93 }, 6), k.at(k.cyl(.14, .1, u(100), { tone: .85 }, 12), 0, u(585), 0), k.at(k.cyl(.06, .015, u(145), { tone: .6 }, 10), 0, u(685), 0)); },
};

function dishes(app, file, items, { line, ways, more }) {
  const { kit, eng } = app, { T, box, at, group, turn, extrude, many, cyl } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], phone = eng.w <= 620, u = m => m / WIDE, big = phone ? .66 : .56, hole = (x, z, r) => Array.from({ length: 65 }, (_, i) => { const a = i / 64 * 2 * P; return [x + Math.cos(a) * r, -z + Math.sin(a) * r]; });
  const X0 = -11.8, X1 = 12.8, Z0 = -10, Z1 = phone ? 17.2 : 16, at0 = { duga: [-.6, -9], fast: [-6.2, -1.6], ratan: [6.5, -1.4], arecibo: [-8, 7.2], greenbank: [-2.5, 9], effelsberg: [.8, 9], canberra: [3.8, 9], parkes: [6.5, 9], vla: [9.9, 8.6] };
  root.add(at(turn(extrude([[X0, -Z0], [X1, -Z0], [X1, -Z1], [X0, -Z1]], .2, { tone: .9, cast: false }, [hole(...at0.fast, u(250)), hole(...at0.arecibo, u(152.5))]), -P / 2), 0, -.1, 0));
  const field = at(group(box(u(105), .03, u(68), { tone: .6, accent: 2, cast: false }), ...[[0, 0, .03, u(68)], [-u(52), 0, .03, u(68)], [u(52), 0, .03, u(68)]].map(([x, z, w, d]) => at(box(w, .012, d, { tone: 1, cast: false }), x, .03, z)), at(kit.washer(.2, .17, .012, { tone: 1, cast: false }, 32), 0, .03, 0)), at0.ratan[0] - 2.6, 0, at0.ratan[1] + 1.4); root.add(field);
  const made = { duga: () => duga(kit, u), fast: () => bowl(kit, u(250), u(300), u(140), 6, 1), arecibo: () => bowl(kit, u(152.5), u(265), u(150), 3, 0), ratan: () => { const n = 150, R = u(288); return group(many(box(.17, .3, .035, {}), Array.from({ length: n }, (_, i) => { const a = i / n * 2 * P; return [Math.sin(a) * R, 0, Math.cos(a) * R, a]; }), { tone: .55, accent: 1, eachId: false }), cyl(.42, .05, .5, { tone: .85 }, 32), at(box(.8, .1, .5, { tone: .5 }), 0, 0, .55)); },
    greenbank: () => steer(kit, u(105), u(148)), effelsberg: () => steer(kit, u(100)), canberra: () => steer(kit, u(70)), parkes: () => steer(kit, u(64)), vla: () => group(...[[-.75, .5], [0, -.5], [.75, .5]].map(([x, z]) => at(steer(kit, u(25)), x, 0, z))) };
  const nodes = items.map((d, i) => {
    const [x, z] = at0[d.id], g = at(made[d.id](), x, 0, z); g.userData = { era: era(d.since), part: { n: i + 1, name: d.name, note: d.what }, ...enter(d) }; root.add(g); const text = `${i + 1} ${d.name}, ${d.size} m`;
    signs.push({ duga: () => floor(T, X0 + .3, -7.75, text, 7, big, true), fast: () => floor(T, x + .9, z + 5.05, text, 5, big, true), ratan: () => floor(T, x - 1.2, z + 5.95, text, 6, big, true) }[d.id]?.() ?? named(T, x - .3, z + (d.id === 'arecibo' ? 3.4 : 1.4), d.id === 'vla' ? `${i + 1} VLA, 27 × ${d.size} m` : text, big, phone ? 6.6 : 5.4)); return g;
  });
  signs.push(floor(T, at0.ratan[0] - 3.7, at0.ratan[1] + 2.35, 'Soccer field', 3.4, big * .85, true));
  let figures; const li = beside(app, [...items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), list('facts', line('li', [d.id === 'duga' ? 'Length' : 'Width', d.id === 'vla' ? '27 dishes of 25 m' : `${d.size} m`]), line('li', d.gone ? ['Worked', `${d.since} to ${d.gone}`] : d.id === 'duga' ? ['Worked', '1976 to 1989'] : ['Since', d.since])), line('p', d.fact.text, d.fact.ref), ...ways(d)] })), { name: 'Soccer field', nodes: () => [field], body: [line('p', file.wide.how, file.wide.ref)] }], [
    section('A bucket for weak signals', el('p', file.wide.what), line('p', file.wide.how, file.wide.ref), figures = table('All sizes as a table', ['Name', 'Size', 'Since'], items.map(d => [d.name, d.id === 'vla' ? '27 × 25 m' : `${d.size} m`, String(d.since)]))), ...more], k => figures?.pick(k == null || k > items.length ? -1 : k - 1));
  return { root, li, caption: 'Nine large antennas at one scale, from above and in front. Arecibo, without color, fell in 2020.', signs: () => signs, ...frame(kit, [new T.Box3(V(X0, -.2, Z0), V(X1, .1, Z1)), new T.Box3(V(-8, 0, -9.4), V(6, 3, -8.6))], [.4, .4, .4]) };
}
/** A dish in the ground, with towers around it that carry the receiver on cables. */
function bowl(kit, r, curve, high, n, accent) {
  const { T, group, at, cyl, box, bar, weld, revolve, Links } = kit, deep = curve - Math.sqrt(curve ** 2 - r ** 2), N = 18, pts = []; for (let i = 0; i <= N; i++) { const x = r * i / N; pts.push([x, curve - Math.sqrt(curve ** 2 - x ** 2) - deep]); } for (let i = N; i >= 0; i--) { const x = r * i / N; pts.push([x, curve - Math.sqrt(curve ** 2 - x ** 2) - deep - .05]); }
  const lines = []; for (const f of [.25, .5, .75]) { const x = r * f; lines.push(kit.circle(x, curve - Math.sqrt(curve ** 2 - x ** 2) - deep + .02)); } for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * P; lines.push(pts.slice(2, N + 1).map(([x, y]) => [Math.cos(a) * x, y + .02, Math.sin(a) * x])); }
  const y = high - deep, ropes = [], posts = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * P + P / 6, c = Math.cos(a) * (r + .35), s = Math.sin(a) * (r + .35), top = y + .55; posts.push(at(cyl(.09, .06, top, {}, 10), c, 0, s)); ropes.push(bar([c, top, s], [Math.cos(a) * .3, y + .1, Math.sin(a) * .3], .016)); }
  return group(revolve(pts, { crease: .3 }, { tone: .8, accent, cast: false }, 72), new Links(lines, 'guide'), weld(group(...posts), { tone: .45 }), weld(group(...ropes), { tone: .3, cast: false }), at(n === 3 ? group(kit.turn(kit.extrude([[-.5, -.3], [.5, -.3], [0, .56]], .12, { tone: .5 }), -P / 2), at(kit.ball(.2, { tone: .9 }, 18), 0, -.2, 0)) : cyl(.16, .2, .26, { tone: .35 }, 20), 0, y, 0));
}
/** A dish that turns: a round track, a frame, and the dish that looks at the sky. */
function steer(kit, D, high = D * 1.15) {
  const { group, at, turn, cyl, bar, weld, dish, ring, box, washer } = kit, R = D / 2, hub = high - R * .75, d = R * .3, legs = [-1, 1].flatMap(s => [bar([s * R * .5, .05, R * .45], [s * R * .28, hub, 0], R * .05), bar([s * R * .5, .05, -R * .45], [s * R * .28, hub, 0], R * .05), bar([s * R * .5, R * .4, R * .3], [s * R * .5, R * .4, -R * .3], R * .035)]);
  const arms = [0, 1, 2, 3].map(i => { const a = i * P / 2 + P / 4; return bar([Math.cos(a) * R * .75, d * .55, Math.sin(a) * R * .75], [0, R * .85, 0], R * .022); });
  return group(washer(R * .72, R * .6, .05, { tone: .5 }, 48), weld(group(...legs), { tone: .45 }), at(cyl(R * .3, R * .3, R * .3, { tone: .6 }, 20), 0, 0, 0), at(turn(group(dish(R, d, R * .05, { tone: .85, accent: 1 }, 48), at(ring(R, R * .025, { tone: .4 }, 48), 0, d, 0), weld(group(...arms), { tone: .35 }), at(cyl(R * .1, R * .1, R * .16, { tone: .5 }, 16), 0, R * .78, 0), at(cyl(R * .5, R * .2, R * .16, { tone: .5 }, 24), 0, -R * .2, 0)), .55, 0, -.4), 0, hub, 0));
}
/** The wall of the Duga radar: masts of two heights in a row, with a net of short thick antennas. */
function duga(kit, u) {
  const { group, at, box, many, cyl, bar, weld } = kit, L = u(700), H = u(150), n = 17, step = L / (n - 1), X = Array.from({ length: n }, (_, i) => -L / 2 + i * step), low = Array.from({ length: 9 }, (_, i) => (i + .5) * H / 9.4), beams = Array.from({ length: 6 }, (_, i) => (i + 1) * H / 6.2);
  return group(many(box(.07, H, .07, {}), X.map(x => [x, 0, 0]), { tone: .4, eachId: false }), many(box(.05, H * .8, .05, {}), X.map(x => [x, 0, -.5]), { tone: .5, eachId: false }), weld(group(...beams.map(y => bar([-L / 2, y, 0], [L / 2, y, 0], .018)), ...X.map(x => bar([x, H * .8, -.5], [x, H * .95, 0], .02))), { tone: .5 }), many(cyl(.035, .035, .26, {}, 8), X.slice(1).flatMap(x => low.map(y => [x - step / 2, y, .14])), { tone: .5, accent: 1, eachId: false }), at(box(L + .3, .04, 1, { tone: .75, cast: false }), 0, 0, -.2));
}

function waves(app, file, items, { line, ways, more }) {
  const { kit, eng } = app, { T, box, at, group, tube } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], phone = eng.w <= 620, L = 10 * STEP, D = 1.75, Z = i => (i - (items.length - 1) / 2) * D, deep = items.length * D, SIDE = 6.6, front = deep / 2, big = phone ? .62 : .54;
  root.add(at(box(L + .6 + SIDE, .16, deep + 1.7, { tone: .92, cast: false }), (L + SIDE) / 2, -.16, .7));
  for (let e = 0; e <= 10; e++) root.add(at(box(e % 3 ? .025 : .06, .015, deep, { tone: e % 3 ? .7 : .45, cast: false }), e * STEP, 0, 0));
  for (const [e, text] of [[0, '1 mm'], [3, '1 m'], [6, '1 km'], [9, '1,000 km']]) signs.push(floor(T, e * STEP - .1, front + .3, text, 3.2, big * .9, true));
  const nodes = items.map((d, i) => {
    const w = along(d.wave), a = along(d.size), n = Math.max(8, Math.round(w * 2)), pts = Array.from({ length: n * 6 + 1 }, (_, k) => [w * k / (n * 6), .34 + Math.sin(k / 6 * 2 * P) * .2, -.42]), g = at(group(tube(pts, .05, { tone: .55, accent: 2 }, n * 12, 8), at(box(a, .34, .42, { tone: .5, accent: 1 }), a / 2, 0, .2), at(box(.05, .6, .3, { tone: .3 }), w, 0, -.42)), 0, 0, Z(i));
    g.userData = { era: era(d.since), part: { n: i + 1, name: d.name, note: `Wave ${d.says[0]}, antenna ${d.says[1]}` }, ...enter(d) }; root.add(g); signs.push(floor(T, L + .5, Z(i) - .1, `${i + 1} ${d.name}`, SIDE - .4, big, true)); return g;
  });
  let figures; const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref, ...(d.also == null ? [] : [d.also])), list('facts', line('li', ['Wave', d.says[0]]), line('li', ['Antenna', d.says[1]]), line('li', ['Compared', d.how])), line('p', d.fact.text, d.fact.ref), ...ways(d)] })), [
    section('Half a wave is a good antenna', line('p', file.waves.what, file.waves.ref), el('p', file.waves.how), figures = table('All sizes as a table', ['Use', 'Wave', 'Antenna'], items.map(d => [d.name, ...d.says]))), ...more], k => figures?.pick(k == null ? -1 : k - 1));
  return { root, li, caption: 'Seven radio waves, drawn as wavy lines, with the block of their antenna in front. Each line on the floor stands for ten times the length of the one before.', signs: () => signs, ...frame(kit, [new T.Box3(V(-.3, -.16, -deep / 2 - .15), V(L + SIDE + .3, .6, front + 1.55))], [.4, .4, .4]) };
}
