// Famous failures of technology: all of them on terraces, by kind and time, and each one as a chain of dominoes. A domino is one cause. Take one out, and the rest stay standing.
import { terraces, tools, list, frame, bed } from './protocols.js';
import { rowsOf } from '../core/rows.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
import { chain, angles, lasts } from '../core/domino.js';
const P = 2.5, H = 2.9, W = 2.7, T0 = .34, FRONT = 1.7 /* the ground for the names */, day = d => new Date(`${d}T00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
export async function page(app, id, first) {
  const file = await app.data('failures'), one = file.items.find(x => x.id === first), lib = await library(app.data).catch(() => new Map()); return one ? story(app, file, lib, one) : overview(app, file, lib);
}
/** All failures by kind and decade. */
function overview(app, file, lib) {
  const door = d => ({ scene: 'links', arg: `failures-${d.id}` }), all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, since: d.year, layer: d.kind })) };
  return terraces(app, all, lib, null, {
    id: 'failures', plain: true, title: 'Famous failures', caption: `${file.items.length} failures of technology, by kind. Time runs to the right. A second click opens one as a chain of dominoes: one for each cause.`, early: 1960, over: 3.4, trend: 'Failures on this page, by decade', bright: () => true, enter: door,
    body: (d, { line, door: link }) => [line('p', d.what, d.ref), list('facts', line('li', ['Date', day(d.date)]), line('li', ['Harm', d.cost])), link('See how it happened', 'links', `failures-${d.id}`)],
  });
}
/** One failure. A push on the first domino makes the others fall, up to a gap. */
function story(app, file, lib, x) {
  const { kit, eng, calls, side, open, still, refresh } = app, { T, box, at, Links } = kit, root = new T.Group(), n = x.chain.length, X = i => (i - (n - 1) / 2) * P, V = (a, b, c) => new T.Vector3(a, b, c), { line, door } = tools(app, lib, file), out = new Set();
  let time = null, end = false, near = true; /* time: seconds since the push; end: all lies still; near: the view comes from the front */
  const ground = bed(kit, eng, n * P + 3.4, W + 2 * FRONT); ground.position.x = 1; root.add(ground);
  const stones = x.chain.map((c, i) => {
    const g = new T.Group(), last = i === n - 1; g.position.set(X(i) + T0 / 2, 0, 0); g.add(at(box(T0, H, W, last ? { accent: 1, tone: .55 } : { tone: .97 }), -T0 / 2, 0, 0)); g.userData = { part: { n: i + 1, name: `${i + 1}. ${c.name}`, note: c.text } }; root.add(g);
    const a = -T0 / 2 + X(i), b = T0 / 2 + X(i), z = W / 2, up = [[a, z], [b, z], [b, -z], [a, -z]], ring = y => [...up, up[0]].map(([p, q]) => [p, y, q]), ghost = new Links([ring(.02), ring(H), ...up.map(([p, q]) => [[p, 0, q], [p, H, q]])], 'guide'); ghost.visible = false; root.add(ghost); return { g, ghost, c, last };
  });
  const plan = () => chain(n, out), pose = () => { const a = angles(n, plan().fall, time ?? 0); stones.forEach((s, i) => { s.g.rotation.z = -a[i] * Math.PI / 180; s.g.visible = !out.has(i); s.ghost.visible = out.has(i); }); };
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), says = el('p', null, { role: 'status' }), push = el('button', null, { type: 'button', className: 'line push', onclick: () => (time == null ? start() : stand()) }), swaps = [];
  const tell = () => {
    const { fall, stop } = plan(); push.textContent = time == null ? 'Push the first domino' : 'Set them up again'; push.disabled = time != null && !end; swaps.forEach((b, i) => { if (b) b.textContent = out.has(i) ? 'Put it back' : 'Take this domino out'; });
    says.textContent = time == null ? (out.size ? 'One is missing. Push the first one and see how far it gets.' : 'Each domino is one cause. Push the first one, or open a cause and take it out.') : !end ? 'They fall.' : stop == null ? `Nothing stopped it. ${x.cost}` : fall === 0 ? `It never starts. ${x.chain[0].stop}` : `It stops here. ${x.chain[stop].stop}`;
  };
  const show = () => { pose(); tell(); eng.index?.(); refresh(); eng.touch(); };
  const start = () => { time = still ? lasts(plan().fall) : 0; end = !!still || plan().fall === 0; show(); }, stand = () => { time = null; end = false; show(); }, swap = i => { if (out.has(i)) out.delete(i); else out.add(i); stand(); if (out.size) start(); };
  const li = rowsOf({ eng, calls, panel, changed: () => {} }, x.chain.map((c, i) => {
    const b = swaps[i] = c.stop ? el('button', null, { type: 'button', className: 'line', onclick: () => swap(i) }) : null; return { n: i + 1, name: c.name, nodes: () => [out.has(i) ? stones[i].ghost : stones[i].g], body: [line('p', c.text, c.ref), ...(c.stop ? [list('facts', line('li', ['What would stop it', c.stop])), b] : [])] };
  }));
  const pick = el('select', null, { id: 'failure', onchange: () => open({ scene: 'links', arg: `failures-${pick.value}`, swap: true }) }); pick.append(...[...file.items].sort((a, b) => (a.date < b.date ? -1 : 1)).map(f => new Option(`${f.name}, ${f.year}`, f.id, f === x, f === x))); side.append(tag('failure', 'Failure'), pick);
  const top = el('section', null, { className: 'trend' }); top.append(line('p', x.what, x.ref), list('facts', line('li', ['Date', day(x.date)]), line('li', ['Harm', x.cost]))); const run = el('section', null, { className: 'trend' }); run.append(says, push);
  const more = el('section', null, { className: 'trend' }), note = [x.after, x.quirk].filter(Boolean); more.append(...(note.length ? [list('quirks', ...note.map(q => line('li', q.text, q.ref)))] : []), ...x.doors.map(([to, name]) => { const i = to.indexOf(':'); return door(name, to.slice(0, i), to.slice(i + 1)); }), door('See all failures', 'links', 'failures'), el('p', '"What would stop it" is a conclusion of this page from the sources.'));
  panel.append(top, run, ...li.rows, more); side.append(panel); pose(); tell();
  const f = frame(kit, [new T.Box3(V(.9 - n * P / 2 - 1.8, -.1, -W / 2 - FRONT), V(1 + n * P / 2 + 1.8, H, W / 2 + FRONT))], [.3, 1.1, .4]);
  /** The name of a domino lies on the ground at the side of the viewer, so it can be read before and after the fall. */
  const name = ({ c }, i) => { const s = near ? 1 : -1; return { text: `${i + 1}. ${c.name}`, bare: true, at: () => V(X(i) + (near ? .35 : -.35), .01, s * (W / 2 + .3)), right: V(s, 0, 0), down: V(0, 0, s), w: P - .25, h: FRONT - .4, big: .46 }; };
  return {
    root, title: x.name, caption: `${x.name}, ${x.year}. ${n} causes in a row, one for each domino. The colored one is the harm.`, radius: 28, ...f, ...li.ways, credits: credits(file.refs.filter((_, i) => [x.ref, x.after?.ref, x.quirk?.ref, ...x.chain.map(c => c.ref)].includes(i))),
    tick(dt) {
      const e = Math.cos(eng.ctl.getAzimuthalAngle()) > -1e-3; if (e !== near) { near = e; refresh(); } if (time == null || end) return; time += Math.min(dt || 0, .05); if (time >= lasts(plan().fall)) { end = true; show(); return; } pose(); eng.touch();
    },
    callouts: () => (time != null && !end ? [] : [{ text: time == null ? 'Push it' : 'Set them up again', sub: time == null ? 'Click to let them fall' : plan().stop == null ? 'Then take one out' : 'The rest is safe', act: () => (time == null ? start() : stand()), at: () => V(X(0) - T0 / 2, time == null ? H : .1, time == null ? 0 : W / 2) }]),
    signs: () => stones.map(name),
  };
}
