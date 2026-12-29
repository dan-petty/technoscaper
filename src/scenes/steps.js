// A thing that is made step by step: numbered stations on some grounds, with an arrow from each one to the next.
import { tools, list, frame } from './protocols.js';
import { rowsOf } from '../core/rows.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
import { el, credits } from '../core/notes.js';
const FOOT = .72, NAME = .82, H = Math.PI / 2;

/** `o`: `arg` name of the page, `file`, `spots` place of each step, `stations(kit)` a model for each one, `grounds` [width, depth, x, z, tone], `loop` kind whose steps go round, `intro` text for a kind, `notes(file)` [{ name, text, ref, door }], `caption(n)`, `box` [least, greatest corner of the drawing], `kinds` where the names of the grounds stand: { x, z[], w }, `signs(phone, V)`, `w` width of a name. A step may name the step before it in `after`: so the way can part. The steps of a kind that is `free` have no order: only the last one has an arrow, to the next ground. */
export async function steps(app, first, o) {
  const [file, lib] = await Promise.all([app.data(o.file), library(app.data).catch(() => new Map())]), { kit, eng, calls, side, setArg } = app, { T, group, at, box, extrude, KIND } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), { line, door, about } = tools(app, lib, file), items = file.items, phone = eng.w <= 620, make = o.stations(kit), order = items.map(d => d.id), free = d => file.kinds.find(k => k.id === d.kind).free;
  // The grounds, and an arrow between each station and the next one. In a loop, one more arrow goes back to the start.
  for (const [w, d, x, z, tone] of o.grounds) root.add(at(box(w, .1, d, { tone, cast: false }), x, -.1, z));
  const arrow = ([ax, az], [bx, bz], hint) => { const l = Math.hypot(bx - ax, bz - az), g = extrude([[0, -.07], [l - .3, -.07], [l - .3, -.2], [l, 0], [l - .3, .2], [l - .3, .07], [0, .07]], .025, hint); g.userData.cast = false; return at(kit.turn(at(kit.turn(g, -H, 0, 0), 0, .015, 0), 0, -Math.atan2(bz - az, bx - ax), 0), ax, 0, az); };
  const way = (a, b, hint) => { const [p, q] = [o.spots[a], o.spots[b]], flat = p[1] === q[1], s = flat ? Math.sign(q[0] - p[0]) : Math.sign(q[1] - p[1]); return flat ? arrow([p[0] + s * .92, p[1]], [q[0] - s * .85, q[1]], hint) : s > 0 ? arrow([p[0], p[1] + NAME + .62], [q[0], q[1] - 1.4], hint) : arrow([p[0], p[1] - 1.2], [q[0], q[1] + NAME + .6], hint); };
  const loop = items.filter(d => d.kind === o.loop).map(d => d.id), before = (d, i) => d.after || (free(d) ? undefined : order[i - 1]), onward = (d, i) => { const k = free(d) ? items.findIndex((q, n) => n > i && !free(q)) : -1; return k < 0 ? items.map((_, k) => k).filter(k => before(items[k], k) === d.id) : [k]; }, lit = { kind: KIND.signal, tone: .6 }; items.forEach((d, i) => { const a = before(d, i); if (a) root.add(way(a, d.id, loop.includes(d.id) && loop.includes(a) ? lit : { tone: .35 })); }); if (loop.length) root.add(way(loop.at(-1), loop[0], lit));
  const node = new Map(items.map((d, i) => { const [x, z] = o.spots[d.id], g = at(kit.pack(group(kit.slab(2 * FOOT, .05, 2 * FOOT * .86, .08, { tone: .97 }), make[d.id]())), x, 0, z); g.userData = { era: 6, part: { n: i + 1, name: d.name, note: d.what }, enter: d.part ? go(d.part[0]) : d.tech ? { scene: 'tech', arg: d.tech } : undefined }; root.add(g); return [d, g]; }));
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? o.arg : `${o.arg}-${items[n - 1].id}`) }, items.map((d, i) => ({ n: i + 1, name: d.name, nodes: () => [node.get(d)], body: [line('p', d.what, d.ref), ...(d.facts.length ? [list('facts', ...d.facts.map(f => line('li', [f.name, f.text], f.ref)))] : []), list('quirks', line('li', d.more.text, d.more.ref)), ...(d.part ? [door(d.part[1], go(d.part[0]).scene, go(d.part[0]).arg)] : []), ...about(d.tech), ...onward(d, i).map((k, _, all) => next(k, all.length > 1))] })));
  function next(i, parts) { return el('button', `Next step${parts ? ` (${file.kinds.find(k => k.id === items[i].kind).name.toLowerCase()})` : ''}: ${items[i].name}`, { type: 'button', className: 'line', onclick: () => { li.rows[i].open = true; } }); }
  const head = text => { const s = el('section', null, { className: 'trend' }); s.append(el('h3', text, { ariaLevel: 2 })); return s; }; panel.append(...file.kinds.flatMap(k => { const h = head(k.name); if (o.intro?.[k.id]) h.append(el('p', o.intro[k.id])); return [h, ...li.rows.filter((_, i) => items[i].kind === k.id)]; }));
  for (const n of o.notes(file)) { const h = head(n.name); h.append(line('p', n.text, n.ref), ...(n.door ? [door(...n.door)] : [])); panel.append(h); } side.append(panel); const one = items.findIndex(d => d.id === first); if (one >= 0) li.rows[one].open = true;
  const right = V(1, 0, 0), down = V(0, 0, 1), sight = frame(kit, [new T.Box3(V(...o.box[0]), V(...o.box[1])), new T.Box3(V(o.box[1][0], -.1, Math.min(...o.kinds.z) + .9), V(phone ? o.box[1][0] : o.kinds.x + 2.15, .1, Math.max(...o.kinds.z) + .1))], [.3, .3, .3]);
  return {
    root, title: file.title, caption: o.caption(items.length), radius: 24, ...sight, ...li.ways, credits: credits(file.refs),
    callouts: () => [],
    signs: () => [...items.map((d, i) => { const [x, z] = o.spots[d.id]; return { text: phone ? String(i + 1) : `${i + 1} ${d.name}`, at: () => V(x, .01, z + NAME - .1), right, down, w: o.w || 2.7, h: phone ? .62 : .5, big: phone ? .6 : .4 }; }),
      ...(o.signs ? o.signs(phone, V).map(s => ({ right, down, ...s })) : []),
      ...(phone ? [] : file.kinds.map((k, i) => ({ text: k.name, bare: true, align: 'start', at: () => V(o.kinds.x, -.09, o.kinds.z[i]), right, down, w: o.kinds.w || 2.3, h: 1, big: .46 })))],
  };
}
