// How a phone feels the world. A phone lies in the middle. Its sensors stand around it on three sides, and a line leads from each one to the chip. A second view shows which sensors work together.
import { tools, frame } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { models } from '../parts/tech/index.js';
import { el, tag, credits } from '../core/notes.js';
import { paths, reading } from '../core/senses.js';
const VIEWS = { '': 'The sensors', jobs: 'What they do together' }, W = 2.35, D = 2.15, STEP = 3, WIDE = 3.4, LONG = 7, CHIP = .95, PHONE = [2.55, 5.7], H = Math.PI / 2, SIDE = { you: 3, world: 1, move: 2 }; // SIDE: the accent of the lines

/** Sensors that have no page of their own, and the old form of the sensor for turns. */
const own = k => {
  const { group, at, turn, box, cyl, ring, extrude, washer, slab, bar, many, KIND } = k, t = (tone, accent) => (accent ? { tone, accent } : { tone }), sig = { kind: KIND.signal, tone: .6 };
  const needle = (a, b, w, hint) => extrude([[-w, 0], [0, -b], [w, 0], [0, a]], .035, hint), stand = o => at(turn(o, -.55, 0, 0), 0, .62, -.05), foot = () => group(slab(1.1, .07, .9, .05, t(.7)), at(box(.5, .4, .1, t(.45)), 0, .07, -.2));
  return {
    // A lamp and an eye behind one small window: light goes out and comes back from a hand.
    near: () => group(slab(1.25, .2, .62, .08, t(.35)), ...[-.3, .3].map((x, i) => group(at(cyl(.2, .2, .06, t(.9), 32), x, .2, 0), at(cyl(.13, .13, .03, i ? t(.12) : sig, 32), x, .26, 0))), at(box(1, .08, .5, t(.7)), 0, .84, 0), ...[[[-.3, .32, 0], [-.04, .84, 0]], [[.04, .84, 0], [.3, .32, 0]]].map(([a, b]) => bar(a, b, .035, sig, 8))),
    air: () => group(foot(), stand(group(turn(cyl(.52, .52, .16, t(.5), 48), H, 0, 0), at(turn(cyl(.45, .45, .02, t(.97), 48), H, 0, 0), 0, 0, .15), many(box(.035, .11, .02), Array.from({ length: 9 }, (_, i) => { const a = -2.2 + i * .55; return [Math.sin(a) * .36, Math.cos(a) * .36 - .055, .17]; }), t(.2)), at(turn(needle(.32, .1, .045, sig), 0, 0, -.7), 0, 0, .19), at(turn(cyl(.05, .05, .05, t(.2), 20), H, 0, 0), 0, 0, .18)))),
    north: () => group(cyl(.62, .62, .14, t(.4), 56), at(cyl(.54, .54, .02, t(.97), 56), 0, .14, 0), many(box(.05, .02, .13), Array.from({ length: 8 }, (_, i) => [Math.sin(i * H / 2) * .44, .16, Math.cos(i * H / 2) * .44, i * H / 2]), t(.25)), at(turn(group(at(turn(extrude([[-.1, 0], [.1, 0], [0, .42]], .05, sig), -H, 0, 0), 0, .24, 0), at(turn(extrude([[-.1, 0], [0, -.42], [.1, 0]], .05, t(.6)), -H, 0, 0), 0, .24, 0)), 0, .5, 0), 0, 0, 0), at(cyl(.05, .05, .14, t(.2), 20), 0, .16, 0)),
    turn: () => group(cyl(.36, .3, .1, t(.45), 40), at(cyl(.05, .05, .18, t(.5), 16), 0, .1, 0), at(turn(ring(.5, .035, t(.75, 0), 48), H, 0, 0), 0, .78, 0), at(ring(.43, .03, t(.4), 48), 0, .78, 0), at(turn(group(at(cyl(.32, .32, .1, sig, 40), 0, -.05, 0), at(cyl(.035, .035, .86, t(.25), 14), 0, -.43, 0)), 0, 0, .35), 0, .78, 0)),
  };
};

export async function page(app, id, first = '') {
  const [file, lib, make] = await Promise.all([app.data('signals/senses'), library(app.data), models()]), { kit, eng, side, open } = app, { T, group, at, box, slab, cyl, many, KIND } = kit, V = (x, y, z) => new T.Vector3(x, y, z), phone = eng.w <= 620;
  const [a, b] = first.split('-'), view = a === 'jobs' ? 'jobs' : '', item = view ? b : a, { line, door, about } = tools(app, lib, file), mine = own(kit), root = new T.Group(), signs = [];
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `senses-${pick.value}` : 'senses', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  // The phone: a dark rim, a light screen, the front camera and the chip.
  const [pw, pl] = PHONE; root.add(slab(pw * 2, .22, pl * 2, .6, { tone: .25 }), at(slab(pw * 2 - .3, .03, pl * 2 - .3, .48, { tone: .95, cast: false }), 0, .22, 0), at(slab(.9, .02, .24, .12, { tone: .15, cast: false }), .0, .25, pl - .5));
  const top = .25, chip = group(box(CHIP * 2, .2, CHIP * 2, { tone: .3 }), at(box(CHIP * 1.5, .05, CHIP * 1.5, { tone: .9 }), 0, .2, 0)); at(chip, 0, top, 0); chip.userData = { part: { name: 'Main chip', note: 'It reads the numbers of all sensors.' }, enter: { scene: 'links', arg: 'chip' } }; root.add(chip);
  signs.push({ ...floor(T, 0, 0, 'Main chip', CHIP * 1.45, .3, true, .45), one: true, at: () => V(-CHIP * .68, top + .26, -.2) });
  // Each sensor on its tile, and its line to the chip.
  const of = g => file.items.filter(x => x.side === g), row = [0, 1, 2, 3].map(i => (i - 1.5) * STEP), ways = paths({ you: row, world: row, move: row }, { wide: WIDE, long: LONG, chip: CHIP, gap: .4 }), middle = { you: v => [-WIDE - W / 2, v], move: v => [WIDE + W / 2, v], world: v => [v, -LONG - D / 2] }, nodes = {};
  file.groups.forEach(g => of(g.id).forEach((x, i) => {
    const [cx, cz] = middle[g.id](row[i]), n = file.items.indexOf(x) + 1, h = .14, accent = SIDE[g.id], t = lib.get(x.tech); let m; try { m = mine[x.id] ? mine[x.id]() : make[x.tech](kit); } catch { m = box(.7, .7, .7, { tone: .6 }); } const big = group(m); big.scale.setScalar(.98);
    const PLATE = .55, lit = group(at(box(W, h, D - PLATE, { tone: .97 }), 0, 0, -PLATE / 2), at(big, 0, h, -.32)), tile = at(group(lit, at(box(W, h, PLATE, { tone: .97 }), 0, 0, (D - PLATE) / 2)), cx, 0, cz), flow = new T.Group(), way = ways[g.id][i];
    way.slice(1).forEach((q, k) => { const p = way[k], inside = ([u, v]) => Math.abs(u) <= pw && Math.abs(v) <= pl, w = .13; // the line climbs onto the phone at its edge
      const lay = (p, q, y) => { const lx = Math.abs(q[0] - p[0]) + w, lz = Math.abs(q[1] - p[1]) + w; flow.add(at(box(lx, .05, lz, { tone: .5, accent, cast: false }), (p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2)); };
      if (inside(p) === inside(q)) lay(p, q, inside(p) ? top : 0); else { const edge = p[0] === q[0] ? [p[0], Math.sign(p[1]) * pl] : [Math.sign(p[0]) * pw, p[1]]; lay(p, edge, 0); flow.add(at(box(p[0] === q[0] ? w : .06, top + .05, p[0] === q[0] ? .06 : w, { tone: .5, accent, cast: false }), edge[0] + (p[0] === q[0] ? 0 : Math.sign(p[0]) * .03), 0, edge[1] + (p[0] === q[0] ? Math.sign(p[1]) * .03 : 0))); lay(edge, q, top); } });
    tile.userData = { ...(t && { era: t.generation }), part: { ...(view ? {} : { n }), name: x.full, note: x.what }, ...(view ? { enter: { scene: 'links', arg: `senses-${x.id}` } } : t ? { enter: { scene: 'tech', arg: x.tech } } : {}) };
    root.add(tile, flow); nodes[x.id] = [lit, flow] /* the plate with the name stays plain, so that the name can be read */; signs.push({ ...floor(T, cx - W / 2 + .1, cz + D / 2 - .5, view ? x.name : `${n} ${x.name}`, W - .15, phone ? .36 : .33, true, .46), one: true, at: () => V(cx - W / 2 + .1, h + .01, cz + D / 2 - .5) });
  }));
  const end = row[3] + D / 2, name = g => file.groups.find(x => x.id === g).name; signs.push(floor(T, -WIDE - W, end + .15, name('you'), W + 1, .56), floor(T, WIDE, end + .15, name('move'), 4.4, .56), floor(T, row[3] + W / 2 + .25, -LONG - .75, name('world'), 5, .56));
  const more = x => (x.more ? [line('p', x.more.text, x.more.ref)] : []), whole = i => file.items.find(x => x.id === i), jobsOf = i => file.jobs.filter(j => j.with.includes(i));
  const units = view ? null : table('What each one measures', ['Sensor', 'Measures', 'Unit'], file.items.map(x => [x.name, x.reads, x.unit])), list = view ? file.jobs : file.items;
  const li = beside(app, view ? file.jobs.map(j => ({ name: j.name, nodes: () => [chip, ...j.with.flatMap(i => nodes[i])], body: [line('p', j.what, j.ref), ...more(j), ...j.with.map(i => door(`Sensor: ${whole(i).full}`, 'links', `senses-${i}`))] }))
    : file.items.map(x => ({ name: x.full, nodes: () => nodes[x.id], aim: () => [nodes[x.id][0]], body: [line('p', x.what, x.ref), ...more(x), ...jobsOf(x.id).map(j => door(`Used to: ${j.name[0].toLowerCase()}${j.name.slice(1)}`, 'links', `senses-jobs-${j.id}`)), ...about(x.tech)] })), [
    section(VIEWS[view], el('p', view ? 'One sensor alone often says little. Open a row to see which ones the phone reads together.' : file.what)), ...(view ? [] : [units, feel(file.live)]), ...about('smartphone')], n => units?.pick(n ? n - 1 : -1));
  const at0 = list.findIndex(x => x.id === item); if (at0 >= 0) li.rows[at0].open = true;
  const sight = frame(kit, [new T.Box3(V(-WIDE - W, 0, row[0] - D / 2), V(WIDE + W, .3, end + .8)), new T.Box3(V(row[0] - W / 2, 0, -LONG - D), V(row[3] + W / 2, 1.5, -LONG)), new T.Box3(V(row[3], 0, -LONG - .8), V(row[3] + W / 2 + 2.8, .1, -LONG))], [.3, .3, .3]);
  return { root, title: `${file.title}${view ? ': what the sensors do together' : ''}`, caption: 'Each line carries the numbers of one sensor to the main chip. The sensors are drawn much larger than they are, and their places in a real phone differ.', credits: credits(file.refs), callouts: () => [], signs: () => signs, radius: 34, ...sight, ...li.ways };
}

/** The sensors of the visitor's own device, after a press on the button. Nothing is stored or sent. */
function feel(words) {
  const start = el('button', 'Show my sensors', { type: 'button', className: 'line push' }), says = el('p', null, { role: 'status' }), rows = { push: 'Push, with gravity', turn: 'Turn', lean: 'Lean' }, out = el('table', null, { className: 'numbers', hidden: true, style: 'margin-left:14px' }), cell = {}, now = {}, box = section('Try it on this device', el('p', words), start, says, out);
  for (const [k, n] of Object.entries(rows)) { const tr = el('tr'); cell[k] = el('td', '\u2013'); tr.append(el('th', n, { scope: 'row' }), cell[k]); out.append(tr); }
  let due = 0; const draw = () => { due = 0; const r = reading(now); for (const k in rows) cell[k].textContent = r[k] ?? '\u2013'; if (Object.values(r).some(Boolean)) { out.hidden = false; if (says.textContent !== still) says.textContent = still; } }, still = 'Put it on a table: the push stays near 9.8 m/s². That is gravity.';
  const later = () => { if (!box.isConnected) return stop(); due ||= setTimeout(draw, 150); }, moved = e => { const g = e.accelerationIncludingGravity, r = e.rotationRate; now.push = g && { x: g.x, y: g.y, z: g.z }; now.turn = r && { alpha: r.alpha, beta: r.beta, gamma: r.gamma }; later(); }, leaned = e => { now.lean = { beta: e.beta, gamma: e.gamma }; later(); };
  const stop = () => { removeEventListener('devicemotion', moved); removeEventListener('deviceorientation', leaned); clearTimeout(due); };
  start.onclick = async () => {
    const none = 'No sensor answers. Many computers have none, and some browsers do not share them.';
    try { for (const E of [globalThis.DeviceMotionEvent, globalThis.DeviceOrientationEvent]) if (E?.requestPermission && await E.requestPermission() === 'denied') { says.textContent = 'The browser did not get your permission, so nothing is shown.'; return; } } catch { says.textContent = none; return; }
    start.hidden = true; says.textContent = 'Move the device a little.'; addEventListener('devicemotion', moved); addEventListener('deviceorientation', leaned); setTimeout(() => { if (out.hidden && box.isConnected) { stop(); start.hidden = false; says.textContent = none; } }, 3000);
  }; return box;
}
