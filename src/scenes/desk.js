// The operations room, live: the network wall (NOC), the security wall (SOC) and a map table between them. The numbers come from public feeds, read by the browser.
import { all } from '../parts/icons-tech.js';
import { rowsOf } from '../core/rows.js';
import { el } from '../core/notes.js';
import { LOOKS } from './lamps.js';
import { kinds, LEVELS, load, providers, unread } from '../live/status.js';
import { feeds, stream, STREAM, watch, worst } from '../live/desk.js';
const R = 7, HIGH = 7.2, ISO = Math.acos(1 / Math.sqrt(3)), WORD = { ok: 'Normal', maintenance: 'Maintenance', major: 'Major', down: 'Down', unknown: 'No reading' }, TICKS = 40, TABLE = [8.4, 4.1], ago = (t, now = Date.now()) => { const m = Math.round((now - t) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
/** The screens: the wall, the place on it (from the left, from the floor, wide, high) and the bars that it can show. */
const SCREENS = [
  { id: 'providers', wall: 'noc', name: 'Network providers', at: [.4, 3.5, 7.6, 3.1], tiles: true },
  { id: 'routes', wall: 'noc', name: 'Route changes, live', at: [8.3, 3.5, 5.3, 3.1], bars: TICKS },
  { id: 'countries', wall: 'noc', name: 'Countries', at: [.4, .7, 4.2, 2.5] },
  { id: 'space', wall: 'noc', name: 'Space weather', at: [4.9, .7, 4.2, 2.5] },
  { id: 'quakes', wall: 'noc', name: 'Earthquakes and cables', at: [9.4, .7, 4.2, 2.5], bars: 7 },
  { id: 'exploited', wall: 'soc', name: 'Flaws under attack', at: [6, 3.5, 7.6, 3.1], bars: 26 },
  { id: 'scans', wall: 'soc', name: 'Doors that strangers try', at: [.4, 3.5, 5.3, 3.1], bars: 8 },
  { id: 'breaches', wall: 'soc', name: 'Data breaches', at: [9.4, .7, 4.2, 2.5], bars: 12 },
  { id: 'packages', wall: 'soc', name: 'Critical package flaws', at: [4.9, .7, 4.2, 2.5] },
  { id: 'flaws', wall: 'soc', name: 'New flaws', at: [.4, .7, 4.2, 2.5] },
];
/** The words under the number of a screen. */
const SHORT = { providers: 'with a problem', countries: 'weak connection', space: 'Kp index, of 9', quakes: 'in 24 hours', exploited: 'added in 30 days', scans: 'Infocon', breaches: 'in 30 days', packages: 'in 7 days', flaws: 'in 24 hours' };
const WALLS = { noc: 'NOC: the networks', soc: 'SOC: the security' }, SPAN = { quakes: 'Each bar: one day', exploited: 'Each bar: one week', breaches: 'Each bar: 30 days', routes: 'Each bar: one second', scans: 'Each bar: one port' };

export async function page(app, id, first) {
  const { kit, eng, calls, side, refresh, setArg, open } = app, { T, box, at, turn, group, mesh, many } = kit, V = (a, b, c) => new T.Vector3(a, b, c), root = new T.Group(), stop = new AbortController(), looks = LOOKS(kit.KIND);
  const [world, firms] = await Promise.all([app.data('world'), app.data('companies/index').then(d => d.companies, () => [])]), readings = {}, phone = eng.w <= 620;

  // The room. A point of a wall: u from its left end, v from the floor, w in front of it.
  const on = { noc: (u, v, w = 0) => V(-R + u, v, -R + w), soc: (u, v, w = 0) => V(-R + w, v, R - u) }, face = { noc: 0, soc: Math.PI / 2 }, along = { noc: V(1, 0, 0), soc: V(0, 0, -1) }, down = V(0, -1, 0);
  const put = (wall, o, u, v, w) => { const g = turn(o, 0, face[wall], 0); g.position.copy(on[wall](u, v, w)); return g; };
  root.add(at(turn(kit.extrude([[-R - .3, -R], [R, -R], [R, -1.2], [1.2, R], [-R - .3, R]].map(([x, z]) => [x, -z]), .2, { tone: .9, cast: false }), -Math.PI / 2, 0, 0), 0, -.2, 0), at(box(2 * R + .3, HIGH, .3, { tone: .8, plain: true, cast: false }), -.15, 0, -R - .15), at(box(.3, HIGH, 2 * R, { tone: .8, plain: true, cast: false }), -R - .15, 0, 0));
  for (const [x, z, ry] of [[2.2, -4.2, 0], [5.2, -4.2, 0], [-5.4, 2.6, Math.PI / 2], [-5.4, 5.4, Math.PI / 2]]) { const desk = group(box(2.5, .1, .95, { tone: .95 }).translateY(.72), ...[-1.1, 1.1].map(k => at(box(.1, .72, .8, { tone: .5 }), k, 0, 0)), ...[-.6, .6].map(k => { const m = all.computer(kit); m.scale.setScalar(.8); return at(turn(m, 0, Math.PI, 0), k, .82, 0); })); root.add(at(turn(desk, 0, ry, 0), x, 0, z)); }

  const list = SCREENS.map((s, i) => {
    const [u, v, w, h] = s.at, g = new T.Group(), n = i + 1; g.userData.part = { n, name: s.name, note: 'Click for the list, its source and its rule.' }; root.add(g);
    g.add(put(s.wall, box(w, h, .14, { tone: .35 }), u + w / 2, v, .08), put(s.wall, box(w - .2, h - .2, .02, { tone: .97, plain: true, cast: false }), u + w / 2, v + .1, .16));
    const strips = looks.map((d, k) => { const m = put(s.wall, box(w - .5, k === 2 ? .2 : .09, k === 2 ? .16 : .05, { ...d, cast: false }), u + w / 2, v + .16, .17); g.add(m); return m; }), unit = new T.BoxGeometry(1, 1, .06).translate(0, .5, 0), cells = [];
    if (s.bars) for (let k = 0; k < s.bars; k++) cells.push(k);
    const across = w * (s.id === 'routes' || s.id === 'exploited' ? .92 : .46), left = u + w - across - .25, tall = h * (s.id === 'routes' || s.id === 'exploited' ? .34 : .48), step = across / (s.bars || 1), bars = s.bars && many(unit, cells.map(() => [0, 0, 0]), { ...looks[0], accent: 1, tone: .75, cast: false, label: () => ({ ...g.userData.part, note: `${SPAN[s.id]}, the newest at the right.` }) }); if (bars) { bars.frustumCulled = false; root.add(bars); }
    return { ...s, n, g, strips, u, v, w, h, chart(values) { if (!bars) return; const max = Math.max(1, ...values), o = new T.Object3D(); o.rotation.y = face[s.wall]; cells.forEach(k => { const y = Math.max(.012, (values[k] || 0) / max) * tall; o.position.copy(on[s.wall](left + (k + .5) * step, v + .44, .2)); o.scale.set(step * .72, y, 1); o.updateMatrix(); bars.setMatrixAt(k, o.matrix); }); bars.instanceMatrix.needsUpdate = true; }, span: bars && { u: left + across / 2, w: across } };
  }), screen = id => list.find(s => s.id === id);
  // A tile for each provider on the first screen. The tile of a problem stands out of the wall.
  const nets = providers.filter(p => p.kind !== 'signal'), COLS = 12, wide = screen('providers'), tile = i => on.noc(wide.u + .55 + (i % COLS) * .57, wide.v + .5 + (Math.ceil(nets.length / COLS) - 1 - Math.floor(i / COLS)) * .38, .2);
  let records = []; const of = p => records.find(r => r.id === p.id), tiles = looks.map(d => { const m = many(new T.BoxGeometry(.48, .28, 1).translate(0, 0, .5), nets.map(() => [0, 0, 0]), { ...d, cast: false, label: i => { const r = of(nets[i]); return { name: nets[i].name, note: `${kinds[nets[i].kind]}. ${r ? r.text : 'No reading yet.'}` }; } }); m.frustumCulled = false; root.add(m); return m; });
  const paint = () => { const o = new T.Object3D(); tiles.forEach((m, k) => { nets.forEach((p, i) => { const l = of(p)?.level || 'unknown', mine = (l === 'ok' ? 0 : l === 'unknown' ? 1 : 2) === k; o.position.copy(tile(i)); o.scale.set(mine ? 1 : 0, mine ? 1 : 0, k === 2 ? .2 : .06); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }); };

  // The map table: the land, the sea cables, and a pin for each earthquake of the week and each provider with a problem.
  const C = [.3, 1, 1.1], spot = (lon, lat, y = 0) => V(C[0] + ((((lon + 180) % 360 + 360) % 360) - 180) / 360 * TABLE[0], C[1] + y, C[2] - (Math.max(-60, Math.min(80, lat)) - 10) / 140 * TABLE[1]), pins = new T.Group(), land = [];
  for (const r of world.land.slice(0, 160)) { const p = []; for (let i = 0; i < r.length; i += 2) if (r[i + 1] > -60) p.push(new T.Vector2((r[i]) / 360 * TABLE[0], (Math.min(80, r[i + 1]) - 10) / 140 * TABLE[1])); if (p.length > 3) land.push(new T.Shape(p)); }
  const ground = mesh(new T.ExtrudeGeometry(land, { depth: .06, bevelEnabled: false }).rotateX(-Math.PI / 2), { tone: .95, cast: false, label: { name: 'Map table', note: 'Pins: earthquakes of the last seven days, and providers with a problem.' } }); root.add(at(ground, ...C), at(box(TABLE[0] + .5, .12, TABLE[1] + .5, { kind: kit.KIND.screen, tone: .3 }), C[0], C[1] - .12, C[2]), at(box(TABLE[0] - 1.6, C[1] - .12, TABLE[1] - 1.6, { tone: .5 }), C[0], 0, C[2]), pins);
  const working = world.cables.filter(c => !c.end), lines = []; for (const c of working) for (const p of [c.p, ...(c.branches || [])]) { let run = []; for (let i = 0; i < p.length; i += 2) { const q = spot(p[i], p[i + 1], .075).toArray(); if (run.length && Math.abs(run.at(-1)[0] - q[0]) > TABLE[0] / 2) { lines.push(run); run = []; } run.push(q); } lines.push(run); } root.add(new kit.Links(lines.filter(l => l.length > 1), 'guide'));
  const plant = () => {
    pins.clear(); for (const q of readings.quakes?.lines || []) { const h = .12 + Math.max(0, q.size - 4.5) * .22, m = group(kit.cyl(.12, .015, h * 1.4, { ...looks[q.level === 'ok' ? 0 : 2], cast: false }, 12)); m.userData.part = { name: q.text, note: `${ago(q.when)}. ${feeds.quakes.credit}.` }; m.position.copy(spot(q.lon, q.lat, .02)); pins.add(m); }
    for (const p of nets) { const r = of(p); if (p.lat == null || !r || ['ok', 'unknown'].includes(r.level)) continue; const m = box(.2, .3, .2, { ...looks[2], cast: false }); m.userData.part = { name: p.name, note: r.text }; m.position.copy(spot(p.lon, p.lat, .06)); pins.add(m); }
  };

  // The panel: first what needs attention, then a row for each screen.
  const link = (text, url) => (url ? el('a', text, { href: url, target: '_blank', rel: 'noopener' }) : el('span', text)), door = (name, to) => el('button', name, { type: 'button', className: 'line', onclick: () => open(to) }), queue = el('ul', null, { className: 'alerts-live' }), title = el('h3', 'Needs attention'), when = el('p', 'Reading the feeds\u2026', { className: 'note' }), head = el('section', null, { className: 'trend live' }); head.append(title, queue, when);
  const signal = id => records.find(r => r.id === id), level = l => (WORD[l] && l !== 'ok' ? el('b', `${WORD[l]}: `) : null), item = l => { const li = el('li'); li.append(...[l.level && level(l.level), link(l.text, l.url), l.when ? el('small', ` ${ago(l.when)}`) : null, l.door ? ' ' : null, l.door ? el('button', `Open ${l.door.name}`, { type: 'button', onclick: () => open(l.door) }) : null].filter(Boolean)); return li; };
  const fromStatus = rs => { const known = rs.filter(r => r && !unread(r)), bad = known.filter(r => !['ok', 'unknown'].includes(r.level)); return { bad, known, lines: [...bad].sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level)).map(r => ({ short: r.name, text: `${r.name}. ${r.text}`, url: r.url, level: r.level, when: +new Date(r.at) })) }; };
  const NOTE = { providers: 'The words are those of each provider. A provider that gives no reading is "not known", never "normal".', countries: 'Measured from outside by GeoCables. A small problem in a country is common.', space: 'The scales of NOAA for radio blackout, radiation and geomagnetic storm, and the index Kp from 0 to 9. Storms disturb satellites, radio and positions from GPS.', routes: `Networks tell each other all day which addresses they can reach. This counts the changes that one collector in Milan hears. The stream needs about 3 MB a minute, so it starts only when you press the button. Source: ` };
  const bodies = new Map(list.map(s => { const f = feeds[s.id], box_ = el('div', null, { className: 'live' }), out = el('ul'), foot = el('p', null, { className: 'when' }); box_.append(out, el('p', f ? f.rule : NOTE[s.id]), foot); if (s.id === 'routes') { box_.children[1].append(link(STREAM.credit, STREAM.page), '.'); } if (s.id === 'providers' || s.id === 'countries' || s.id === 'space') box_.append(door('See it on the globe', { scene: 'world', arg: '' })); if (s.id === 'exploited') box_.append(door('Famous security events', { scene: 'links', arg: 'security' })); if (s.id === 'routes') box_.append(door('How BGP works', { scene: 'diagram', arg: 'how-bgp' }), door('Game: a stolen block of addresses', { scene: 'links', arg: 'oncall-prefix' })); return [s.id, { box: box_, out, foot }]; }));
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? 'live' : `live-${SCREENS[n - 1].id}`) }, list.map(s => ({ n: s.n, name: s.name, nodes: () => [s.g], body: [bodies.get(s.id).box] }))); panel.append(head, ...li.rows); side.append(panel);

  // The stream of route changes.
  let end = null, ticks = Array(TICKS).fill(0), state = 'off'; const play = el('button', 'Start the live stream', { type: 'button', className: 'line' }); bodies.get('routes').box.prepend(play);
  const second = t => { ticks = [...ticks.slice(1), t.up + t.down]; const seen = ticks.filter(Boolean); readings.routes = { level: null, big: t.up + t.down, unit: 'route changes in this second', lines: [{ text: `${t.up.toLocaleString('en')} routes announced, ${t.down.toLocaleString('en')} withdrawn in the last second.` }, { text: `Mean of the last ${seen.length} seconds: ${Math.round(seen.reduce((a, b) => a + b, 0) / Math.max(1, seen.length)).toLocaleString('en')} changes.` }], at: Date.now(), bars: ticks }; show('routes'); };
  play.onclick = () => { if (end) return end(); state = 'wait'; play.textContent = 'Stop the live stream'; end = stream({ onSecond: second, onState: s => { state = s; if (s !== 'open') { end = null; play.textContent = 'Start the live stream'; } if (s === 'failed') readings.routes = { level: 'unknown', big: '?', unit: 'The stream did not open', lines: [], at: Date.now() }; show('routes'); } }); show('routes'); };
  readings.routes = { level: null, big: '\u25b6', unit: 'Open this screen to start the stream', lines: [] };

  const fill = s => { const r = readings[s.id], b = bodies.get(s.id), f = feeds[s.id]; b.out.replaceChildren(...(r?.lines || []).slice(0, 12).map(item)); const time = r?.at ? `${r.failed ? 'Asked' : r.old ? 'Stored since' : 'Read'} ${ago(r.old || r.at)}. ` : ''; b.foot.replaceChildren(time, ...(f ? [link(f.credit, f.page), `, ${f.licence}${f.licence.endsWith('.') ? '' : '.'}`] : [])); };
  let late = 0; const show = id => { if (stop.signal.aborted) return; const s = screen(id), r = readings[id]; if (s) { fill(s); if (r.bars) s.chart(r.bars); const k = !r.level || r.level === 'ok' ? 0 : r.level === 'unknown' ? 1 : 2; s.strips.forEach((m, j) => { m.visible = j === k; }); } if (id === 'routes') { if (eng.root === root) refresh(); return; } clearTimeout(late); late = setTimeout(all_, 60); };
  const all_ = () => { // several feeds answer at the same time: one drawing for all of them
    if (stop.signal.aborted) return; const got = SCREENS.map(s => readings[s.id]).filter(r => r?.at), bad = SCREENS.flatMap(s => (readings[s.id]?.lines || []).filter(l => ['minor', 'major', 'down'].includes(l.level)).map(l => ({ ...l, from: s }))).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || (b.when || 0) - (a.when || 0)), dark = SCREENS.filter(s => readings[s.id]?.level === 'unknown').length;
    title.textContent = bad.length ? `Needs attention: ${bad.length}` : got.length ? 'Nothing needs attention now' : 'Needs attention'; const shown = [], perScreen = {}; for (const l of bad) if ((perScreen[l.from.id] = (perScreen[l.from.id] || 0) + 1) <= 2 && shown.length < 7) shown.push(l);
    queue.replaceChildren(...shown.map(l => { const x = item({ ...l, door: null }); x.append(' ', el('button', l.from.name, { type: 'button', onclick: () => { li.rows[SCREENS.indexOf(l.from)].open = true; } })); return x; })); when.textContent = got.length ? `${got.length} of ${SCREENS.length - 1} feeds have a reading${dark ? `, ${dark} failed` : ''}. The page reads them again by itself. It is a view of public data and no replacement for your own alerts.` : 'Reading the feeds\u2026';
    paint(); plant(); if (eng.root !== root) return; /* the page is not on the screen yet */ eng.index(); refresh(); eng.touch();
  };
  const status = rs => {
    records = rs; const p = fromStatus(nets.map(of)), c = signal('countries'), sp = signal('space-weather'), kp = signal('kp'), n = /problem: (\d+)/i.exec(c?.text || '')?.[1], [out, less] = [/outage: (\d+)/i, /degraded: (\d+)/i].map(x => +(x.exec(c?.text || '')?.[1] || 0)), k = /Kp ([\d.]+)/.exec(kp?.text || '')?.[1], one = r => ({ short: r.text, text: r.text, url: r.url, level: r.level === 'unknown' ? null : r.level, when: +new Date(r.at) });
    readings.providers = { level: p.known.length ? worst(p.bad.map(r => r.level)) : 'unknown', big: p.bad.length, unit: `of ${p.known.length} providers report a problem`, lines: p.lines, at: Math.max(0, ...p.known.map(r => +new Date(r.at))) };
    readings.countries = c && !unread(c) ? { level: out ? 'major' : less ? 'minor' : 'ok', big: out + less, unit: `with an outage or a weak connection${n ? `, ${n} with a small problem` : ''}`, lines: [{ ...one(c), level: out ? 'major' : less ? 'minor' : 'ok' }], at: +new Date(c.at) } : { level: 'unknown', big: '?', unit: 'No reading', lines: [] };
    const both = [sp, kp].filter(r => r && !unread(r)); readings.space = both.length ? { level: worst(both.map(r => r.level)), big: k || '?', unit: 'Kp index, of 9. A storm starts at 5', lines: both.map(one), at: Math.max(...both.map(r => +new Date(r.at))) } : { level: 'unknown', big: '?', unit: 'No reading', lines: [] };
    for (const id of ['providers', 'countries', 'space']) show(id);
  };
  for (const s of list) { s.strips.forEach((m, j) => { m.visible = j === 1; }); if (s.bars) s.chart([]); fill(s); } paint();
  load('data/', { signal: stop.signal, onUpdate: status }).then(status); watch({ cables: working, firms }, { signal: stop.signal, onUpdate(id, r) { readings[id] = r; if (r.lines[0]?.size && id === 'scans') r.bars = r.lines.map(l => l.size); show(id); } });
  const clock = setInterval(() => { for (const s of list) if (li.rows[s.n - 1].open) fill(s); }, 60000), one = SCREENS.findIndex(s => s.id === first); if (one >= 0) li.rows[one].open = true;

  // The words on the walls.
  const signs = () => [
    ...Object.entries(WALLS).map(([w, text]) => ({ text, at: () => on[w](w === 'noc' ? 11 : 3, HIGH + .9, -.3), right: along[w], down, w: 6, h: .7, big: .62, bare: true })),
    ...list.flatMap(s => {
      const r = readings[s.id], put_ = (text, u, v, w, h, big) => ({ text, at: () => on[s.wall](u, v, .24), right: along[s.wall], down, w, h, big, lined: false, enter: undefined }), out = [], half = s.tiles || s.bars === TICKS || s.bars === 26 ? s.w - .4 : s.bars ? s.w * .5 : s.w - .4, mid = s.u + .2 + half / 2, top = s.v + s.h;
      out.push(put_(s.name, s.u + s.w / 2, top - .36, s.w - .4, .42, .36)); if (!r) return [...out, put_('Reading\u2026', mid, top - 1.1, half, .5, .3)];
      const big = typeof r.big === 'number' ? r.big.toLocaleString('en') : String(r.big);
      if (s.tiles || s.bars === TICKS || s.bars === 26) out.push(put_(big, s.u + 1.05, top - 1.02, 1.6, .85, .8), put_(r.level === 'unknown' ? 'No reading' : s.bars === TICKS ? (end ? 'changes a second' : 'Click to start') : SHORT[s.id], s.u + 1.9 + (s.w - 2.1) / 2, top - 1.02, s.w - 2.3, .5, .42)); else out.push(put_(big, mid, top - .98, half, .68, .64), put_(r.level === 'unknown' ? 'No reading' : SHORT[s.id], mid, top - 1.58, half, .42, .36));
      return out;
    }),
  ];
  const boxes = [new T.Box3(V(-R - .3, 0, -R - .3), V(R, .3, -1.2)), new T.Box3(V(-R - .3, 0, -R - .3), V(1.2, .3, R)), new T.Box3(V(3, 0, 2), V(4.2, .3, 3)), new T.Box3(V(-R - .3, 0, -R - .3), V(R, HIGH + .7, -R)), new T.Box3(V(-R - .3, 0, -R - .3), V(-R, HIGH + .7, R))], sight = az => kit.framing(boxes, az, ISO, phone ? [.2, .2, .2] : [.3, .3, 1.3]), v = sight(Math.PI / 4);
  const lamp = V(.66, .5, .56).normalize(); // light from the open corner, so that both walls can be read
  return { root, sun: () => lamp, title: 'Operations room, live', caption: 'Public feeds of the world\u2019s networks and of computer security, read now. Click a screen for its list.', radius: 30, view: { target: v.target, height: v.height * (phone ? .8 : 1), aspect: v.aspect }, ...li.ways, signs, callouts: () => [], credits: [...Object.values(feeds).map(f => ({ text: f.credit, url: f.page, licence: f.licence })), { text: STREAM.credit, url: STREAM.page }, { text: 'Map: Made with Natural Earth', url: 'https://www.naturalearthdata.com/', licence: 'Public domain' }], end() { stop.abort(); end?.(); clearInterval(clock); clearTimeout(late); } };
}
