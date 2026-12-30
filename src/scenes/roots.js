// What a device is built on. Its parts stand in lanes. Each lane goes back in time, from a part to the older idea inside it.
import { tools, list, frame } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { models } from '../parts/tech/index.js';
import { el, tag, credits } from '../core/notes.js';
import { AGES } from '../styles/ages.js';
import { layout, shared } from '../core/roots.js';
const TILE = 1.5, CELL = 2.5, LANE = 3.1, WAY = 3, SEAT = 3.6;

export async function page(app, id, first = '') {
  const [file, lib, make] = await Promise.all([app.data('signals/roots'), library(app.data), models()]), { kit, eng, side, open } = app, { T, group, at, box, turn, extrude } = kit, V = (x, y, z) => new T.Vector3(x, y, z), phone = eng.w <= 620;
  const [a, b] = first.split('-'), device = file.devices.find(d => d.id && d.id === a) || file.devices[0], item = device.id ? b : a, items = file.items.filter(d => d.view === device.id), tech = i => lib.get(i), own = tech(device.tech), link = d => (d.id ? `roots-${d.id}` : 'roots');
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: link(file.devices.find(d => d.id === pick.value)), swap: true }) }); pick.append(...file.devices.map(d => new Option(d.name, d.id, d === device, d === device))); side.append(tag('floor', 'Device'), pick);
  const { line, door, about } = tools(app, lib, file), root = new T.Group(), signs = [], plan = layout(items.map(d => d.steps.map(s => tech(s.tech).generation)), CELL, .5), wide = plan.wide + WAY + SEAT, long = items.length * LANE, X = -wide / 2, Z = i => -long / 2 + i * LANE + TILE / 2 + .15, DEV = X + plan.wide + WAY + SEAT / 2;
  // The ground: one field for each age, a way with the names of the lanes, and the seat of the device.
  plan.ages.forEach((g, i) => { root.add(at(box(g.w - .08, .12, long, { tone: i % 2 ? .82 : .93, cast: false }), X + g.x + g.w / 2, -.12, 0)); signs.push(floor(T, X + g.x + .1, long / 2 + .4, AGES[g.age - 1].name, g.w - .1, phone ? .5 : .44)); });
  root.add(at(box(WAY + SEAT, .12, long, { tone: .97, cast: false }), X + plan.wide + (WAY + SEAT) / 2, -.12, 0)); const far = X + plan.wide + WAY, back = -long / 2 + SEAT / 2, near = Z(items.length - 1) + .09; // the device stands at the back, where it hides no name; a line leads from it to all lanes
  root.add(at(box(.18, .03, near - back, { tone: .55, accent: 1, cast: false }), far, .02, (near + back) / 2));
  const model = (i, k) => { let m; try { m = make[i](kit); } catch { m = box(.8, .8, .8, { tone: .7 }); } const g = group(m); g.scale.setScalar(k); return g; };
  const lead = (from, to, z) => { const l = from - to, h = .3; return at(turn(extrude([[0, 0], [h, .24], [h, .09], [l, .09], [l, -.09], [h, -.09], [h, -.24]], .03, { tone: .55, accent: 1, cast: false }), -Math.PI / 2), to, .02, z); }; // an arrow on the ground, back in time
  const lanes = items.map((d, i) => {
    const z = Z(i), g = new T.Group(), xs = plan.spots[i].map(x => X + x), years = d.steps.map(s => tech(s.tech).from); signs.push(floor(T, X + plan.wide + .2, z + .45, `${i + 1} ${d.name}`, WAY - .2, phone ? .6 : .5, true));
    d.steps.forEach((s, k) => {
      const t = tech(s.tech), h = .14, n = group(box(TILE, h, TILE, { tone: .97 }), at(model(s.tech, 1.2), 0, h, 0)); at(n, xs[k], 0, z); n.userData = { era: t.generation, part: { n: i + 1, name: `${s.name}, ${years[k]}`, note: s.why }, enter: { scene: 'tech', arg: s.tech } }; g.add(n);
      g.add(lead((k ? xs[k - 1] - TILE / 2 - .06 : far), xs[k] + TILE / 2 + .06, z)); signs.push({ ...floor(T, xs[k] - TILE / 2, z + TILE / 2 + .08, `${s.name}, ${years[k]}`, CELL - .05, phone ? .42 : .36, true, .95) });
    }); root.add(g); return g;
  });
  const big = Math.min(3, long / 2.6), seat = group(box(SEAT - .5, .2, SEAT - .5, { tone: .85 }), at(model(device.tech, big), 0, .2, 0)); at(seat, DEV + .2, 0, back); seat.userData = { era: own.generation, part: { name: `${device.name}, ${own.from}`, note: device.what }, enter: { scene: 'tech', arg: device.tech } }; root.add(seat); signs.push(floor(T, DEV - SEAT / 2 + .45, back + SEAT / 2 + .1, `${device.name}, ${own.from}`, SEAT - .3, phone ? .52 : .46, true, 1.2));
  const steps = items.flatMap(d => d.steps), oldest = steps.map(s => ({ s, from: tech(s.tech).from })).sort((p, q) => p.from - q.from)[0], same = shared(file.items, i => tech(i).from), named = i => { const s = file.items.flatMap(d => d.steps).find(s => s.tech === i); return s.name; };
  const li = beside(app, items.map((d, i) => ({ name: d.name, nodes: () => [lanes[i]], body: [el('p', d.what), ...d.steps.flatMap(s => { return [line('p', [`${s.name}, ${tech(s.tech).from}`, s.why], s.ref), ...about(s.tech)]; })] })), [
    section(device.name, line('p', device.what, device.ref), el('p', `Its oldest idea here: ${oldest.s.name.toLowerCase()}, from ${oldest.from}. That was ${own.from - oldest.from} years before the ${device.short}.`)),
    section('The same ideas again', el('p', file.again), table('Ideas in more than one device', ['Idea', 'Since', 'Devices'], same.map(s => [door(named(s.tech), 'tech', s.tech), String(s.since), `${s.in} of ${file.devices.length}`]))), ...about(device.tech)]);
  const at0 = items.findIndex(d => d.id === item); if (at0 >= 0) li.rows[at0].open = true;
  const sight = frame(kit, [new T.Box3(V(X, -.12, -long / 2), V(-X, .1, long / 2 + .8)), new T.Box3(V(X, 0, -long / 2), V(-X, 1.7, -long / 2 + 1.5)), new T.Box3(V(DEV - 1.4, 0, back - 1.4), V(DEV + 1.4, .2 + big * 1.2, back + 1.4))], [.4, .4, .4]);
  return { root, title: `${file.title}: ${device.name}`, caption: `Each arrow goes back in time, from a part of the ${device.short} to an older idea. The things are not drawn to one scale.`, credits: credits(file.refs), callouts: () => [], signs: () => signs, radius: 34, ...sight, ...li.ways };
}
