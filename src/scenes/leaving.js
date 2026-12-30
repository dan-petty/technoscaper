// The five spacecraft that leave the solar system, each in its own lane. The distance from the Sun is to scale; the spacecraft are not.
import { tools, list, frame } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { credits } from '../core/notes.js';
import { AU, hours } from '../core/leaving.js';
import probes from '../parts/tech/probes.js';
const LANE = 2.3, NAMES = 7.3, X = au => au * AU, H = Math.PI / 2;

export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('signals/leaving'), library(app.data).catch(() => new Map())]), { kit, eng } = app, { T, box, at, group, ball, many, bar } = kit, items = file.items, V = (x, y, z) => new T.Vector3(x, y, z), phone = eng.w <= 620, root = new T.Group(), nodes = [], signs = [], { line, door, about } = tools(app, lib, file);
  const Z = i => (i - (items.length - 1) / 2) * LANE, deep = items.length * LANE, end = X(file.day.au) + 1.5, edge = X(file.edge.au), front = deep / 2, sun = { kind: kit.KIND.signal, tone: .6 };
  // Two grounds: the bubble of the Sun, and the space between the stars, one step lower.
  const inside = group(at(box(edge + 1.6, .22, deep, { tone: .9, cast: false }), edge / 2 - .8, -.22, 0)), outside = group(at(box(end - edge, .06, deep, { tone: .6, cast: false }), (edge + end) / 2, -.22, 0)), names = at(box(end + 1.6, .06, 1.5, { tone: .97, cast: false }), end / 2 - .8, -.22, front + .75); root.add(inside, outside, names);
  const star = group(at(ball(.62, sun, 36), 0, .25, 0)), orbits = file.planets.map(([, au], i) => group(at(box(.03, .012, deep, { tone: .45, cast: false }), X(au), 0, 0), at(ball([.17, .15, .11, .11][i], { tone: .7, accent: i % 2 + 1 }, 20), X(au), .14, front - .3))), day = group(at(box(.07, .03, deep, { tone: .1, cast: false }), X(file.day.au), -.16, 0)); root.add(star, ...orbits, day);
  items.forEach((d, i) => {
    const x = X(d.au), z = Z(i), y = d.au > file.edge.au ? -.16 : 0, on = !d.lost, from = .8, craft = { voyager1: probes.voyager, voyager2: probes.voyager, pioneer10: pioneer, pioneer11: pioneer, horizons }[d.id](kit); craft.scale.setScalar(1.35);
    const way = on ? group(at(box(Math.min(x, edge) - from, .05, .09, { tone: .55, accent: 1, cast: false }), (Math.min(x, edge) + from) / 2, 0, z), ...(x > edge ? [at(box(x - edge, .05, .09, { tone: .55, accent: 1, cast: false }), (x + edge) / 2, -.16, z)] : []))
      : many(box(.16, .03, .07, {}), Array.from({ length: Math.floor((x - from) / .34) }, (_, k) => from + .1 + k * .34).map(a => [a, a > edge ? -.16 : 0, z]), { tone: .5, cast: false, eachId: false });
    const g = group(way, at(craft, x, y, z)); g.userData = { era: { 1977: 4, 1972: 4, 1973: 4, 2006: 6 }[d.since], part: { n: i + 1, name: d.name, note: d.what }, enter: { scene: d.door.split(':')[0], arg: d.door.split(':')[1] } }; root.add(g); nodes.push(g);
signs.push(floor(T, d.id === 'horizons' ? 8 : NAMES, z + .18, `${i + 1} ${d.name}`, 4.4, phone ? .62 : .54, true)); // one column, where no spacecraft of the next lane hides them
  });
  const say = (x, text, w) => signs.push({ ...floor(T, x, front + .3, text, w, phone ? .56 : .44, true), at: () => V(x, -.15, front + .3) }); say(-.9, 'Sun', 1.4); say(X(30.1) - .25, 'Neptune', 2.4); say(edge - 2.6, file.edge.name, 5); say(X(file.day.au) - 2.6, file.day.name, 4.2);
  const n = (v, d = 1) => v.toFixed(d), extra = [{ name: file.edge.name, nodes: () => [inside], body: [line('p', file.edge.text, file.edge.ref)] }, { name: file.day.name, nodes: () => [day], body: [line('p', file.day.text, file.day.ref)] }];
  const li = beside(app, [...items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), list('facts', line('li', ['Now', d.now.text], d.now.ref), line('li', ['On board', d.aboard.text], d.aboard.ref), line('li', ['Distance from the Sun', `${n(d.au * .1496)} billion km`]), line('li', ['Time of a signal', `about ${n(hours(d.au), 0)} hours, one way`])), line('p', d.fact.text, d.fact.ref), ...(d.door.startsWith('assembly') ? [door('Take Voyager apart', 'assembly', 'voyager'), door('Read about: Voyager 1 and 2', 'tech', 'voyager')] : about(d.door.split(':')[1]))] })), ...extra], [
    section('Out of the Sun\u2019s reach', line('p', file.what, file.ref), line('p', file.how), line('p', file.far.text, file.far.ref)),
    table('The five in numbers', ['Spacecraft', 'Start', 'Billion km', 'Signal', 'km/s', 'Last heard'], items.map(d => [d.name, String(d.since), n(d.au * .1496), `${n(hours(d.au), 0)} h`, n(d.speed), d.lost ? String(d.lost) : 'today'])), line('p', `Distances of 19 October 2026. ${file.light}`)]);
  const at0 = [...items.map(d => d.id), 'edge', 'day'].indexOf(first); if (at0 >= 0) li.rows[at0].open = true;
  return { root, title: file.title, credits: credits(file.refs), callouts: () => [], caption: 'Five spacecraft on their way out, with the distances to scale. A full line: it still talks to us. A broken line: silent.', signs: () => signs, radius: 24, ...frame(kit, [new T.Box3(V(-1.6, -.22, -front), V(end, .2, front + 1.5)), new T.Box3(V(X(142) - .8, 0, -front), V(X(172) + .8, 1.8, front))], [.4, .4, .4]), ...li.ways };
}

const stand = k => [k.cyl(.3, .34, .05, { tone: .7 }, 40), k.cyl(.035, .05, .5, { tone: .4 }, 14)];
/** Pioneer: a dish over a flat body with six sides, two arms with nuclear batteries and one long arm with a sensor. */
function pioneer(k) {
  const { group, at, turn, box, cyl, dish, ring, bar, weld } = k, arm = a => { const c = Math.cos(a), s = Math.sin(a); return group(bar([c * .2, .06, s * .2], [c * .62, .03, s * .62], .014, { tone: .4 }), at(cyl(.06, .06, .17, { tone: .45 }, 14), c * .66, -.05, s * .66), at(cyl(.075, .075, .02, { kind: k.KIND.heat, tone: .7 }, 14), c * .66, .12, s * .66)); };
  return group(...stand(k), at(group(at(dish(.45, .1, .02, { tone: .97 }, 44), 0, .2, 0), at(ring(.45, .013, { tone: .5 }, 44), 0, .295, 0), at(cyl(.05, .05, .1, { tone: .7, accent: 3 }, 16), 0, .42, 0), weld(group(...[.5, 2.6, 4.7].map(a => bar([Math.sin(a) * .3, .26, Math.cos(a) * .3], [Math.sin(a) * .05, .43, Math.cos(a) * .05], .011))), { tone: .35 }), cyl(.24, .24, .16, { tone: .75 }, 6), at(turn(box(.14, .1, .012, { kind: k.KIND.signal, tone: .6 }), 0, H / 2, 0), .16, .03, .16), arm(2.5), arm(-.6), bar([0, .05, .2], [0, .02, .85], .012, { tone: .4 }), at(box(.06, .06, .06, { tone: .6, accent: 2 }), 0, -.01, .87)), 0, .55, 0));
}
/** New Horizons: a body with three corners, a dish on top and one nuclear battery at a corner. */
function horizons(k) {
  const { group, at, turn, cyl, dish, ring, bar, weld, extrude, box } = k, body = extrude([[-.42, -.3], [.38, -.34], [.38, .34], [-.42, .1]].map(([a, b]) => [a, b]), .2, { tone: .62, accent: 2 });
  return group(...stand(k), at(group(at(turn(body, -H, 0, 0), 0, .1, 0), at(dish(.36, .1, .02, { tone: .97 }, 44), .03, .26, 0), at(ring(.36, .012, { tone: .5 }, 44), .03, .355, 0), at(cyl(.045, .045, .03, { tone: .4 }, 16), .03, .5, 0), weld(group(...[.5, 2.6, 4.7].map(a => bar([.03 + Math.sin(a) * .24, .3, Math.cos(a) * .24], [.03 + Math.sin(a) * .04, .5, Math.cos(a) * .04], .01))), { tone: .35 }), at(turn(cyl(.075, .075, .4, { tone: .35 }, 16), 0, 0, H), -.42, .1, .1), at(turn(cyl(.08, .08, .02, { kind: k.KIND.heat, tone: .7 }, 16), 0, 0, H), -.82, .1, .1), at(box(.12, .1, .1, { tone: .9 }), .3, .02, .36)), 0, .55, 0));
}
