// How we play: from Pong to GTA VI. Twelve rooms on three steps, like the levels of a game: the oldest in front, the newest at the top. A second view shows the data of seven games as cubes at one scale.
import { tools, list, frame } from './protocols.js';
import { beside, section, floor } from './life.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
import { rooms, ROOM } from '../parts/rooms.js';
import { edge, fits, place } from '../core/play.js';
import { el, tag, credits, eraOf } from '../core/notes.js';
const VIEWS = { '': 'The story', size: 'How big is a game?' }, PER = 4, GAP = .5, PLATE = .95, RISE = 1.35, BASE = .62;
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('signals/play'), library(app.data).catch(() => new Map())]), [a, b] = first.split('-'), view = a === 'size' ? a : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `play-${pick.value}` : 'play', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return { title: view ? `${file.title}: ${VIEWS[view].toLowerCase()}` : file.title, credits: credits(file.refs), callouts: () => [], radius: 34, ...(view ? sizes(app, file, lib, b) : story(app, file, lib, a)) };
}

function story(app, file, lib, first) {
  const { kit, eng, setArg } = app, { T, box, at, group } = kit, V = (x, y, z) => new T.Vector3(x, y, z), phone = eng.w <= 620, { line, door } = tools(app, lib, file), items = file.items, W = ROOM.w + GAP, D = ROOM.d + PLATE + .25, wide = PER * W + .1, END = 1.05 /* room for the name of a level */, root = new T.Group(), signs = [], make = rooms, levels = file.levels;
  // The steps. Each one reaches down to the ground, and its name lies at its right end.
  levels.forEach((l, k) => { const top = BASE + k * RISE; root.add(at(box(wide + END, top, D, { tone: k % 2 ? .74 : .86, cast: false }), END / 2, -BASE, -k * D)); signs.push({ text: l.name, align: 'start', at: () => V(wide / 2 + .04, k * RISE + .01, -k * D + D / 2 - .15), right: V(0, 0, -1), down: V(1, 0, 0), w: D - .3, h: .98, big: phone ? .44 : .4 }); });
  const grounds = [] /* only the floor of a room lights up, so that the room stays clear */, nodes = items.map((d, i) => {
    const [x, y, z] = place(i, PER, W, D, RISE), mid = z - PLATE / 2 + .02; let m; try { m = make[d.id](kit); } catch (e) { console.warn(d.id, e); m = box(2, 1, 2, { tone: .6 }); }
    const ground = box(ROOM.w, .06, ROOM.d, { tone: .95, cast: false }), g = at(group(ground, at(kit.pack(m), 0, .06, 0)), x, y, mid); grounds.push(ground); g.userData = { era: eraOf(d.since), part: { n: i + 1, name: `${d.full}, ${d.when}`, note: d.texts[0].text }, enter: go(d.doors[0][0]) }; root.add(g);
    signs.push({ ...floor(T, 0, 0, `${i + 1} ${d.name}, ${d.when}`, ROOM.w - .1, phone ? .56 : .48, true, .8), one: true, at: () => V(x - ROOM.w / 2 + .05, y + .01, mid + ROOM.d / 2 + .08) }); return g;
  });
  const doors = d => d.doors.map(([to, name]) => { const { scene, arg } = go(to); return door(name, scene, arg); }), said = d => d.texts.map(t => line('p', t.text, t.ref));
  const how = table('How you paid, and where the game was', ['Year', 'You pay', 'It is in'], items.map(d => [d.when, d.short[0], d.short[1]]));
  const li = beside(app, items.map((d, i) => ({ name: `${d.full}, ${d.when}`, nodes: () => [grounds[i]], aim: () => [nodes[i]], body: [...said(d), list('facts', ...[['Where', d.where], ['Who', d.who], ['You pay', d.pay], ['The game is', d.kept]].map(f => line('li', f))), ...(items[i + 1] ? [el('button', `Next: ${items[i + 1].full}`, { type: 'button', className: 'line', onclick: () => { li.rows[i + 1].open = true; } })] : []), ...doors(d)] })), [
    section('From the bar to the open city', el('p', file.what), line('p', `“${file.quote.text}.” ${file.quote.by}`, file.quote.ref), el('p', 'Start with number 1, and follow the steps up.')), how], n => how.pick(n ? n - 1 : -1));
  li.rows.at(-1).after(...file.notes.map(n => section(n.name, ...said(n), ...doors(n))), section('More about games', door(VIEWS.size, 'links', 'play-size'), door('Games and 3D graphics', 'links', 'games'))); // the story first
  li.rows.forEach((r, i) => r.addEventListener('toggle', () => { if (r.open) setArg(`play-${items[i].id}`); else if (!li.rows.some(x => x.open)) setArg('play'); })); const k = items.findIndex(d => d.id === first); if (k >= 0) li.rows[k].open = true;
  const sight = frame(kit, [new T.Box3(V(-wide / 2, -BASE, -D / 2), V(wide / 2 + END, .1, D / 2)), new T.Box3(V(-wide / 2, 0, -2 * D - D / 2), V(wide / 2 + END, 2 * RISE + ROOM.wall, -2 * D + D / 2))], [.3, .3, .3]);
  return { root, caption: 'Twelve places where people play. Time runs along each step, and then up to the next one. The people with the bright shirts play.', signs: () => signs, ...sight, ...li.ways };
}

function sizes(app, file, lib, first) {
  const { kit, eng } = app, { T, box, at, group, KIND, slab } = kit, V = (x, y, z) => new T.Vector3(x, y, z), phone = eng.w <= 620, S = file.size, items = S.items, whole = items.at(-1).bytes, MOST = 5, MORE = 20, { line, door } = tools(app, lib, file), root = new T.Group(), signs = [], nodes = items.map(() => group()), of = d => edge(d.bytes, whole, MOST);
  const small = items.slice(0, 4), large = items.slice(4), hint = d => (d.id === 'six' ? { kind: KIND.signal, tone: .6 } : { tone: .6, accent: d.id === 'five' ? 1 : d.id === 'fantasy' ? 2 : 0 }), name = (x, z, d, w) => { signs.push(floor(T, x, z, d.name, w, phone ? .62 : .5, true), floor(T, x, z + .6, d.say, w, phone ? .54 : .42, true)); };
  const ground = (x0, x1, z0, z1, tone) => root.add(at(box(x1 - x0, .12, z1 - z0, { tone, cast: false }), (x0 + x1) / 2, -.12, (z0 + z1) / 2));
  // The large cubes at the back, all of them at one scale, and in front of them the small ones as they are: specks on a light plate.
  const Z0 = -6.1, Z1 = 1.35; let x = -7.1; const LEFT = x, put = [...large].reverse(); ground(LEFT, 7.6, Z0, Z1, .88); x += .45;
  for (const d of put) { const s = of(d), i = items.indexOf(d), w = Math.max(s, 2.6); nodes[i].add(at(box(s, s, s, hint(d)), x + s / 2, 0, -.35 - s / 2)); name(x, -.1, d, w + .4); x += w + .55; }
  // The same four with edges 20 times longer.
  const F0 = 2.3, F1 = 7.9; ground(LEFT, 5.7, F0, F1, .8); let u = LEFT + .45;
  for (const d of small) { const s = of(d) * MORE, i = items.indexOf(d), w = Math.max(s, [1.9, 3.2, 2.9, 2.2][i]), z = F1 - 1.6; if (d.bytes) nodes[i].add(at(box(s, s, s, { tone: .55, accent: 2 }), u + s / 2, 0, z - s / 2)); else for (const [w, d, x, y] of [[1, .05, .5, 0], [1, .05, .5, 1], [.05, 1, 0, .5], [.05, 1, 1, .5]]) nodes[i].add(at(box(w, .02, d, { tone: .4, cast: false }), u + x, 0, z - y)); /* an empty place */ name(u, z + .2, d, w + .2); u += w + .45; }
  // The true specks stand at the edge of the large ground, on one plate.
  const px = 3.15, pz = -3.9, plate = at(slab(4.2, .05, 2, .1, { tone: .99 }), px + 2.1, 0, pz); root.add(plate); small.filter(d => d.bytes).forEach((d, k) => { const s = of(d), at0 = px + .2 + k * 1.32; nodes[items.indexOf(d)].add(at(box(s, s, s, { tone: .55, accent: 2 }), at0 + .3, .05, pz - .55)); signs.push({ ...floor(T, at0, pz - .4, ['Mario', 'Pokémon', 'Doom'][k], 1.4, .3, true), at: () => V(at0, .06, pz - .4) }); });
  signs.push({ ...floor(T, px + .2, pz + .2, 'The small ones, to scale', 3.9, .36, true), at: () => V(px + .2, .06, pz + .2) }, { ...floor(T, LEFT, F1 + .2, `The first four, with edges ${MORE} times longer`, 12.6, phone ? .62 : .54), one: true });
  nodes.forEach((g, i) => { const d = items[i]; g.userData = { era: eraOf(d.year), part: { n: i + 1, name: `${d.name}, ${d.year}: ${d.say}`, note: d.what } }; root.add(g); });
  const figures = table('All sizes as a table', ['Game', 'Year', 'Size'], items.map(d => [d.name, d.year, d.say])), li = beside(app, items.map((d, i) => ({ name: `${d.name}: ${d.say}`, nodes: () => [nodes[i]], body: [line('p', d.what, d.ref), ...(d.bytes && d.bytes < whole ? [list('facts', line('li', ['In the space of GTA VI', `${fits(d.bytes, whole)} times this game`]))] : [])] })), [
    section('Game data as cubes', el('p', S.what), el('p', S.small), el('p', S.warn)), figures, door('The whole story, from Pong to GTA VI', 'links', 'play'), door('The best-sold games', 'links', 'games-sold')], n => figures.pick(n ? n - 1 : -1));
  const k = items.findIndex(d => d.id === first); if (k >= 0) li.rows[k].open = true;
  return { root, caption: 'The data of seven games as cubes at one scale. In front, the four small ones are drawn much larger.', signs: () => signs, ...frame(kit, [new T.Box3(V(LEFT, -.12, F0), V(5.7, .1, F1 + .9)), new T.Box3(V(LEFT, -.12, Z0), V(7.6, .1, Z1)), new T.Box3(V(LEFT + .4, 0, -5.4), V(LEFT + 5.5, MOST, -.35))], [.3, .3, .3]), ...li.ways };
}
