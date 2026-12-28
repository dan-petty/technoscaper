// Two machines side by side, at the same scale or equally large. The models are in meters, so nothing needs a factor for the true sizes.
import { catalogue, machineOf } from '../parts/index.js';
import { into } from '../core/doors.js';
import { FAR, PAIRS, PIECE, ageOf, metres, read, round, times } from '../core/pair.js';
import { table } from '../core/plot.js';
const PERSON = 1.7, /* the one length that says most about a machine */ tall = o => (PIECE.includes(o.id) ? `${metres(o.long)} thick` : o.size.y > .6 * o.long ? `${metres(o.size.y)} high` : `${metres(o.long)} long`), el = (tag, text, o, ...kids) => { const e = Object.assign(document.createElement(tag), text != null && { textContent: text }, o); e.append(...kids); return e; };
export default {
  ahead: arg => { for (const id of Object.values(read(arg, catalogue)).slice(0, 2)) import(`../parts/${id}.js`).catch(() => {}); },
  async build({ eng, kit, data, side, rebuild, arg = '', setArg, open }) {
    const { T, Links } = kit, now = read(arg, catalogue), panel = el('div', null, { id: 'part-panel', className: 'pair' });
    /** A closed machine that stands on the ground with its middle at 0. */
    const stand = async id => {
      const [mod, notes] = await Promise.all([import(`../parts/${id}.js`), data(`parts/${id}`).catch(() => ({ parts: {}, refs: [] }))]), m = mod.default(kit).explode(0), g = new T.Group(), b = new T.Box3(); for (const p of m.parts) p.enter = into(id, p.name, notes.parts[p.name]); m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh && !o.isLinks) b.expandByObject(o, true); });
      const s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); m.position.set(-c.x, -b.min.y, -c.z); g.add(m); g.userData = { era: ageOf(id, mod.meta.tier), enter: { scene: 'assembly', arg: id } };
      return { id, name: machineOf(id).name, meta: mod.meta, refs: notes.refs, g, size: s, k: 1, long: PIECE.includes(id) ? [s.x, s.y, s.z].sort((p, q) => p - q)[1] : Math.max(s.x, s.y, s.z) };
    };
    /** A plain figure of usual proportions, in meters. */
    const person = () => {
      const { at, turn, group, slab, cyl, ball, pack } = kit, head = ball(1, { tone: .9 }, 32), light = { tone: .9 }, dark = { tone: .35 }; head.geometry.scale(.085, .115, .1);
      const g = group(pack(group(...[-.09, .09].flatMap(x => [at(slab(.13, .8, .15, .05, dark), x, .04, 0), at(slab(.11, .06, .26, .04, { tone: .15 }), x, 0, .04)]), at(slab(.36, .58, .2, .08, { tone: .6 }), 0, .84, 0), ...[-1, 1].map(q => at(turn(at(slab(.09, .62, .11, .04, light), 0, -.62, 0), 0, 0, q * .07), q * .225, 1.4, 0)), at(cyl(.05, .05, .1, light, 20), 0, 1.41, 0), at(head, 0, 1.585, 0))));
      const size = new T.Box3().setFromObject(g).getSize(new T.Vector3()); g.userData = { part: { name: 'A person', note: `${PERSON} m high, to show the scale.` } }; return { g, size, k: 1 };
    };
    const make = async () => {
      const mine = `${now.a}-${now.b}-${now.how}`, two = await Promise.all([stand(now.a), stand(now.b)]); if (mine !== `${now.a}-${now.b}-${now.how}`) return null; const [a, b] = two, far = Math.max(a.size.length() / b.size.length(), b.size.length() / a.size.length()), same = now.how ? now.how === 'scale' : far <= FAR, big = Math.max(a.size.length(), b.size.length());
      /** Half of what an object takes on the screen from left to right, and half its depth on the ground, seen from an azimuth. */
      const wide = (o, az) => (o.size.x * Math.abs(Math.cos(az)) + o.size.z * Math.abs(Math.sin(az))) / 2 * o.k, deep = (o, az) => (o.size.x * Math.abs(Math.sin(az)) + o.size.z * Math.abs(Math.cos(az))) / 2 * o.k, ISO = Math.PI / 4;
      if (!same) { const seen = o => Math.max(2 * wide(o, ISO), o.size.y * .82 + deep(o, ISO)); b.k = seen(a) / seen(b); }
      const all = same && big > 1 && big < 60 ? [a, person(), b] : two, root = new T.Group(), ruler = [];
      /** A ruler on the ground in front of the machines. */
      const bar = (of, most) => { const w = round(most / of[0].k), W = w * of[0].k, t = W * .05, g = new T.Group(); g.add(new Links([[[-W / 2, 0, 0], [W / 2, 0, 0]], [[-W / 2, 0, -t], [-W / 2, 0, t]], [[W / 2, 0, -t], [W / 2, 0, t]]], 'ink', { hidden: 0 })); root.add(g); ruler.push({ g, of, W, text: metres(w), right: new T.Vector3(), down: new T.Vector3() }); };
      for (const o of all) { o.g.scale.setScalar(o.k); root.add(o.g); } if (same) bar(two, big * .45); else for (const o of two) bar([o], 2 * wide(o, ISO) * .7);
      let at = null; const total = az => all.reduce((s, o) => s + 2 * wide(o, az), 0);
      /** The machines stay side by side on the screen: when the view turns, each one turns in its own place. */
      const lay = az => { if (at === az) return false; at = az; const r = [Math.cos(az), -Math.sin(az)], f = [Math.sin(az), Math.cos(az)], gap = total(az) * .09; let x = -(total(az) + gap * (all.length - 1)) / 2; for (const o of all) { const w = wide(o, az); o.x = x + w; o.g.position.set(r[0] * o.x, 0, r[1] * o.x); x += 2 * w + gap; }
        for (const q of ruler) { const m = q.of.reduce((s, o) => s + o.x, 0) / q.of.length, d = Math.max(...q.of.map(o => deep(o, az))) + total(az) * .05; q.at = [r[0] * m + f[0] * d, r[1] * m + f[1] * d]; q.g.position.set(q.at[0], 0, q.at[1]); q.g.rotation.y = az; q.right.set(r[0], 0, r[1]); q.down.set(f[0], 0, f[1]); } root.updateMatrixWorld(true); return true; };
      lay(ISO + Math.PI / 2); const other = total(ISO + Math.PI / 2); lay(ISO); const W = total(ISO), pol = Math.acos(1 / Math.sqrt(3)), view = kit.framing([...all.map(o => new T.Box3().setFromObject(o.g)), ...ruler.map(q => new T.Box3(new T.Vector3(q.at[0], 0, q.at[1]), new T.Vector3(q.at[0], 0, q.at[1])))], ISO, pol, [W * .04, W * .08, W * .14]), mid = view.target.reduce((s, v, i) => s + v * [-Math.SQRT1_2 * Math.cos(pol), Math.sin(pol), -Math.SQRT1_2 * Math.cos(pol)][i], 0); view.target = [0, mid / Math.sin(pol), 0]; /* on the axis of the turn, so that the drawing stays in the middle */ view.aspect *= Math.max(1, other / W);
      words(two, same, far); const span = view.height * Math.max(1, view.aspect);
      return {
        root, title: `${a.name} and ${b.name}`, caption: same ? 'Side by side at the same scale.' : 'Side by side, both drawn equally large. Each has its own ruler.', view, radius: span * 1.5, clear: true,
        credits: two.flatMap(o => [...o.meta.source.map(url => ({ what: o.name, text: new URL(url).pathname.startsWith('/web/') ? new URL(url.replace(/^.*?\/web\/\d+\//, '')).host : new URL(url).host, url })), ...o.refs.map(r => ({ what: `${o.name}, ${r.publisher}`, text: r.title, url: r.url }))]),
        tick: () => { if (lay(eng.ctl.getAzimuthalAngle())) eng.touch(); },
        callouts: () => two.map((o, i) => ({ n: i + 1, text: o.name, sub: tall(o), node: o.g, enter: { scene: 'assembly', arg: o.id }, at: () => new T.Vector3(o.g.position.x, o.size.y * o.k * .6, o.g.position.z) })),
        signs: () => ruler.map(q => ({ text: q.text, bare: true, at: () => new T.Vector3(q.at[0], 0, q.at[1]).addScaledVector(q.down, q.W * .04), right: q.right, down: q.down /* they turn with the view */, w: q.W * .9, h: W * .06, big: W * .035 })),
      };
    };
    const go = async change => { Object.assign(now, change); const c = await make(); if (c) { rebuild(c); setArg([now.a, now.b, now.how].filter(Boolean).join('-')); } };
    const words = ([a, b], same, far) => {
      const x = a.long >= b.long ? a : b, how = times(a.long, b.long), size = (o, k) => (PIECE.includes(o.id) && o.size[k] === Math.max(o.size.x, o.size.y, o.size.z) ? 'a piece' : metres(o.size[k])), piece = [a, b].filter(o => PIECE.includes(o.id));
      const button = (text, on) => el('button', text, { type: 'button', className: 'line', onclick: on }), way = (text, id, on) => { const e = button(text, () => go({ how: id })); e.setAttribute('aria-pressed', on); return e; }, numbers = table('Sizes of the two', ['', '1', '2'], [['Width', size(a, 'x'), size(b, 'x')], ['Height', size(a, 'y'), size(b, 'y')], ['Depth', size(a, 'z'), size(b, 'z')]]); numbers.open = true;
      panel.replaceChildren(el('div', null, { className: 'ways-of-size', role: 'group', ariaLabel: 'Size' }, way('Same scale', 'scale', same), way('Equally large', 'size', !same)),
        el('p', `${piece.length ? '' : 'The longest sides: '}${metres(a.long)} for 1 and ${metres(b.long)} for 2. ${how === 'about equal' ? 'That is about equal.' : `Number ${x === a ? 1 : 2} is ${how} as ${piece.length ? 'large' : 'long'}.`}`), numbers,
        el('p', `These are the sizes of the drawings, with all parts that they show. Where a maker publishes no size, it is an estimate.${piece.length ? ` Of ${piece.map(o => o.name.toLowerCase()).join(' and ')}, only a piece is drawn.` : ''}`, { className: 'when' }),
        ...[a, b].flatMap(o => [el('h2', `${o === a ? 1 : 2}\u2002${o.name}`), el('p', o.meta.caption), button(`Take apart: ${o.name}`, () => open({ scene: 'assembly', arg: o.id }))]),
        el('h2', 'More pairs'), el('div', null, { className: 'pairs' }, ...PAIRS.filter(p => p.join() !== `${a.id},${b.id}`).map(p => button(p.map(id => machineOf(id).name).join(' and '), () => go({ a: p[0], b: p[1], how: '' })))));
      for (const s of picks) s.value = now[s.id === 'first' ? 'a' : 'b']; panel.scrollTop = 0;
    };
    const tiers = [...new Set(catalogue.map(c => c.tier))], picks = ['first', 'second'].map((id, i) => { const s = el('select', null, { id, onchange: () => { const k = i ? 'b' : 'a', o = i ? 'a' : 'b'; go({ [k]: s.value, ...(now[o] === s.value && { [o]: now[k] }), how: '' }); } }, ...tiers.map(t => el('optgroup', null, { label: t }, ...catalogue.filter(c => c.tier === t).map(c => el('option', c.name, { value: c.id }))))); s.setAttribute('aria-label', i ? 'Second machine' : 'First machine'); return s; });
    side.append(el('div', null, { className: 'two' }, ...picks), panel); return make();
  },
};
