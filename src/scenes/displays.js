// Displays over time: well-known screens stand on one ground at one scale. One point of the picture has the same size on each of them, so a screen is as large as its number of points, and not as large as its glass.
import { tools, list, frame } from './protocols.js';
import { rowsOf } from '../core/rows.js';
import { dots, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
import { el, eraOf, credits } from '../core/notes.js';
const K = 1000, GAP = .42, ROWS = { wall: -3.2, tv: -1, hand: 1.75, desk: 4.6 }, CLOSE = { wall: -3.2, tv: -1, hand: 1.55, desk: 2.75 }; // K: points in one unit of the drawing; ROWS: where each row stands, with room for the names on the ground; CLOSE: on a phone, where numbers stand there
export const points = d => d.w * d.h;
/** Where each screen stands: the middle of its foot. A row starts at the left, and time runs to the right. */
export function places(file, Z = ROWS) {
  const wide = file.items.find(d => d.kind === 'wall').w / K, out = new Map();
  for (const r of file.rows) { const own = file.items.filter(d => d.kind === r.id).sort((a, b) => a.since - b.since), sum = own.reduce((s, d) => s + d.w / K, 0), gap = own.length > 1 ? Math.min(GAP, (wide - sum) / (own.length - 1)) : 0; let x = -wide / 2; for (const d of own) { out.set(d.id, [x + d.w / K / 2, Z[r.id]]); x += d.w / K + gap; } }
  return { at: out, wide };
}
export async function page(app, id, first) {
  const [file, lib] = await Promise.all([app.data('signals/displays'), library(app.data).catch(() => new Map())]), { kit, eng, calls, side, open, setArg } = app, { T, group, at, box, extrude, KIND } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), { line, door, about } = tools(app, lib, file);
  const phone = eng.w <= 620, Z = phone ? CLOSE : ROWS, { at: spot, wide } = places(file, Z), order = file.rows.flatMap(r => file.items.filter(d => d.kind === r.id).sort((a, b) => a.since - b.since)), node = new Map(), big = v => v.toLocaleString('en-US'), size = d => `${big(d.w)} x ${big(d.h)}`, FRONT = Z.desk + (phone ? 1.2 : 2.35), BACK = Z.wall - .35;
  root.add(at(box(wide + .7, .12, FRONT - BACK, { tone: .84, cast: false }), 0, -.12, (FRONT + BACK) / 2));
  // The same picture on each screen: a sun above two hills.
  const show = d => {
    const w = d.w / K, h = d.h / K, deep = Math.min(.09, .03 + w * .02), s = Math.min(w, h), f = deep / 2 + .002, thin = .008, hill = (a, b, top) => { const n = 14, up = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [w * (a + (b - a) * t), h * top * Math.sin(Math.PI * t)]; }); return extrude(up, thin, { tone: .6, accent: 2 }); };
    return group(box(w, h, deep, { kind: KIND.screen, tone: .2 }), at(hill(-.46, .16, .42), 0, h * .06, f), at(hill(-.06, .46, .3), 0, h * .06, f + thin), at(extrude(Array.from({ length: 24 }, (_, i) => [s * .12 * Math.cos(i * Math.PI / 12), s * .12 * Math.sin(i * Math.PI / 12)]), thin, { kind: KIND.signal, tone: .7 }), w * .2, h * .72, f));
  };
  order.forEach((d, i) => { const [x, z] = spot.get(d.id), g = at(show(d), x, 0, z); g.userData = { era: eraOf(d.since), part: { n: i + 1, name: `${d.name}, ${d.since}`, note: `${size(d)} points.` }, enter: d.part ? go(d.part[0]) : { scene: 'tech', arg: d.tech } }; root.add(g); node.set(d, g); });
  // A large screen has its name on the glass, on a light plate: fewer lines cross the drawing.
  const tagged = d => d.w / K > 3, tags = order.filter(tagged).flatMap(d => { const [x, z] = spot.get(d.id), w = d.w / K, h = d.h / K, k = Math.max(w * .5, 2.3), H = k * .3; const m = at(box(k, H, .012, { tone: .97, cast: false }), x - w / 2 + k / 2 + .1, h - H - .1, z + .075); m.userData = node.get(d).userData; root.add(m); return [`${d.name}, ${d.since}`, `${d.w} x ${d.h}`].map((text, i) => ({ text, align: 'start', at: () => V(x - w / 2 + .1 + k * .05, h - .1 - H * (.05 + i * .46), z + .085), right: V(1, 0, 0), down: V(0, -1, 0), w: k * .9, h: H * .44, big: H * (i ? .46 : .38) })); });
  // The name and the year of each other screen lie on the ground before its foot. So no line has to lead to it.
  const foot = (d, i) => {
    const [x, z] = spot.get(d.id), w = d.w / K; if (tagged(d)) return []; if (phone) return [{ text: String(i + 1), at: () => V(x, .01, z + .1), right: V(1, 0, 0), down: V(0, 0, 1), w: .6, h: .36, big: .36 }];
    const mid = d.kind === 'tv' ? x - w / 2 + .35 : x, name = d.short || d.name; // the foot of the television is half hidden: its name lies at the left end
    return [[name, Math.min(2.1, name.length * .155 + .08), -.12, .34], [`${d.since}, ${d.w} x ${d.h}`, 1.75, .17, .24]].map(([text, l, side, big]) => ({ text, align: 'end', at: () => V(mid + side - big * .5, .01, z + .14), right: V(0, 0, -1), down: V(1, 0, 0), w: l, h: big, big: big * .95 }));
  };
  // A bar of 1,000 points on the ground, to read the scale.
  root.add(at(box(1, .03, .06, { tone: .2 }), wide / 2 - .5, 0, FRONT - .42));
  const vga = file.items.find(d => d.id === 'vga'), times = d => { const v = points(d) / points(vga); return v >= 1.5 ? `${v < 10 ? +v.toFixed(1) : Math.round(v)} times as many as VGA` : v > .95 ? 'about as many as VGA' : `${Math.round(v * 100)}% of VGA`; };
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? 'displays' : `displays-${order[n - 1].id}`), lit: n => mark(order[n - 1]) }, order.map((d, i) => ({
    n: i + 1, name: d.name, nodes: () => [node.get(d)], body: [line('p', d.what, d.ref), list('facts', line('li', ['Since', d.since]), line('li', ['Picture', `${size(d)} points`]), line('li', ['All points', `${big(points(d))}${d === vga ? '' : `, ${times(d)}`}`])), list('quirks', line('li', d.more.text, d.more.ref)), ...(d.part ? [door(d.part[1], go(d.part[0]).scene, go(d.part[0]).arg)] : []), ...about(d.tech)],
  })));
  const choose = i => { li.rows[i].open = true; }, one = order.findIndex(d => d.id === first), G = file.giant, all = [...file.items, { ...G, id: 'giant' }].sort((a, b) => a.since - b.since), short = v => (v >= 1e6 ? `${+(v / 1e6).toFixed(v < 1e7 ? 1 : 0)} million` : big(v)), head = name => { const s = el('section', null, { className: 'trend' }); s.append(el('h3', name, { ariaLevel: 2 })); return s; };
  const chart = head('How many points?'), plot = dots({ what: 'screens', clear: 64, items: all.map(d => ({ id: d.id, name: d.name, year: d.since, value: points(d) })), one: order[one]?.id, go: id => { const i = order.findIndex(d => d.id === id); if (i >= 0) choose(i); }, short, marks: [1e5, 1e6, 1e7, 1e8] }),
    figures = table('The same numbers as a table', ['Screen', 'Since', 'Wide', 'High', 'All points'], all.map(d => { const i = order.indexOf(d); return [i < 0 ? d.name : el('button', d.name, { type: 'button', onclick: () => choose(i) }), d.since, big(d.w), big(d.h), short(points(d))]; })), mark = d => { plot[0].pick(d?.id); figures.pick(all.indexOf(d)); };
  chart.append(...plot, figures, line('p', G.text, G.ref), line('p', file.first.text, file.first.ref));
  const kinds = head('All kinds of displays'); kinds.append(...file.kinds.map(k => table(k.name, ['Display', 'Years', 'What it is'], k.tech.map(t => lib.get(t)).filter(Boolean).sort((a, b) => a.from - b.from).map(t => [el('button', t.name, { type: 'button', onclick: () => open({ scene: 'tech', arg: t.id }) }), t.to ? `${t.from} to ${t.to}` : `since ${t.from}`, t.what]))));
  panel.append(chart, ...file.rows.flatMap(r => [head(r.name), ...li.rows.filter((_, i) => order[i].kind === r.id)]), kinds); side.append(panel); if (one >= 0) choose(one);
  const high = Math.max(...file.items.filter(d => d.kind === 'wall').map(d => d.h)) / K, sight = frame(kit, [new T.Box3(V(-wide / 2 - .35, -.1, BACK), V(wide / 2 + .35, .1, FRONT)), new T.Box3(V(-wide / 2, 0, Z.wall), V(wide / 2, high, Z.wall)), new T.Box3(V(wide / 2, 0, BACK), V(wide / 2 + 2.3, 0, FRONT))], [.5, 1, .5]);
  return {
    root, title: file.title, caption: `${file.items.length} well-known screens at one scale: one point of the picture has the same size on all of them. So you see how many points a screen has, and not how large its glass is.`, radius: 24, ...sight, ...li.ways, credits: credits(file.refs),
    callouts: () => [],
    signs: () => [...tags, ...order.flatMap(foot), ...file.rows.map(r => ({ text: r.name, bare: true, align: 'start', at: () => V(wide / 2 + .65, -.11, Z[r.id] - .3), right: V(1, 0, 0), down: V(0, 0, 1), w: 1.9, h: .6, big: .3 })), { text: '1,000 points', align: 'end', at: () => V(wide / 2, .01, FRONT - .36), right: V(1, 0, 0), down: V(0, 0, 1), w: 1.6, h: .34, big: .28 }],
  };
}
