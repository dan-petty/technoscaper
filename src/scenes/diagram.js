// Mermaid text in, isometric drawing out. Groups are cut slabs, nodes are models on plinths, edges are cables that
// lie on the slabs and climb their steps. "Take apart" lifts every group off the sheet along dashed lines.
import { pack, packed, unpack } from '../core/pako.js';
import { files, isSystem } from './kube.js';
import * as T from 'three';
import { names } from '../parts/icons.js';
import { all as icons } from '../parts/icons-tech.js';
import { parse } from '../graph/parse.js';
import { layout } from '../graph/layout.js';
import { cuts, heights, hidden, trace, beside } from '../graph/cables.js';
import { choose } from '../graph/choose.js';
import { turn, against } from '../graph/face.js';
import { letter, letterable, wrap } from '../graph/letters.js';
import { samples } from '../graph/samples.js';
import { box as doorOf, go, says, unstopped } from '../core/doors.js';
import { library } from '../core/tech.js';
import { watches } from '../live/health.js';
import { whatIf } from './whatif.js';
import { room } from '../core/room.js';
import { tag as label } from '../core/notes.js';
import { button as briefButton } from '../brief.js';

const TILE = 1.16, FOOT = .07, SLAB = .2, SKIN = .035, EPS = .014, NAME = .23, NOTE = .19, TAG = .03, RIM = .085, START = .7;
const UP_XZ = 1 / Math.sqrt(3), UP_Y = Math.sqrt(2 / 3), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const role = e => ({ dotted: 'radio', thick: 'signal' })[e.line] || 'fibre';
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '\u2026' : s);

const MANY = new Set(['st-rect', 'docs']), PLATE = .125; // shapes that stand for many equal things: they stand on a pile of plates
const baked = new Map();
/** A model as one mesh per kind of surface. Its parts keep their id and tone as vertex data, so that 40 models stay fast. a: each part of the model turns by this angle in its place. */
function bake(k, kind, a = 0) {
  const name = kind + a; if (!baked.has(name)) {
    const o = icons[kind](k), sets = new Map(), m4 = new T.Matrix4(); for (const c of o.children) c.rotation.y += a; o.updateMatrixWorld(true);
    o.traverse(m => {
      if (!m.isMesh) return; const d = m.userData, key = `${d.kind ?? 0}/${d.accent ?? 0}`, set = sets.get(key) || sets.set(key, { list: [], ids: 0, d: { kind: d.kind ?? 0, accent: d.accent ?? 0, tone: 0 } }).get(key), n = m.isInstancedMesh ? m.count : 1;
      for (let i = 0; i < n; i++) {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), c = g.attributes.position.count; if (m.isInstancedMesh) { m.getMatrixAt(i, m4); g.applyMatrix4(m4); } g.applyMatrix4(m.matrixWorld);
        for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); if (!i || d.eachId) set.ids++;
        g.setAttribute('aId', new T.BufferAttribute(new Float32Array(c).fill(set.ids - 1), 1)); g.setAttribute('aTone', new T.BufferAttribute(new Float32Array(c).fill(d.tone ?? .5), 1)); set.list.push(g);
      }
    });
    baked.set(name, [...sets.values()].map(s => [k.mergeGeometries(s.list), { ...s.d, idSpan: s.ids }]));
  }
  return k.group(baked.get(name).map(([g, d]) => k.mesh(g, d)));
}

/** Build the 3D drawing of a placed graph. ref: the reference diagram, with its own words, doors and models for some boxes. */
function draw(k, g, eng, ref) {
  const { KIND, Links, group, at, box, slab, extrude, mesh, cyl } = k, root = new T.Group(), byId = new Map(), rise = []; // rise: things that move with a surface
  const inside = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1, areas = g.groups.map(a => ({ ...a, lift: 0, top: 0 })); areas.forEach(a => byId.set(a.id, a));
  for (const a of areas) a.up = byId.get(a.parent) || null;
  const flat = !areas.length, half = TILE / 2, nodes = g.nodes.map(n => { const kind = icons[ref?.draw?.[n.id]] ? ref.draw[n.id] : choose(n), ended = ref?.ended?.[n.id], planned = kind !== 'junction' && (n.dashed || !!ended || !!ref?.planned?.includes(n.id)), pile = MANY.has(n.shape) && !planned ? 2 : 0; return { ...n, on: byId.get(n.group) || null, kind, planned, ended, pile, foot: kind === 'junction' ? 0 : planned ? .02 : FOOT + pile * PLATE }; }); // foot: the height of the model above its layer
  // A node that is in no group is a small layer of its own, so nothing in front can hide it.
  if (!flat) for (const n of nodes) if (!n.on) { n.on = { id: n.id, x0: n.x - half, z0: n.z - half, x1: n.x + half, z1: n.z + half, up: null, loose: true, lift: 0, top: 0, level: 1 }; areas.push(n.on); }
  // Lift: the front layer rises least and the back layer most, so the layers open like a stair and never cover each other.
  const kids = new Map(); for (const a of areas) kids.set(a.up, [...(kids.get(a.up) || []), a]);
  for (const [up, list] of kids) { const far = a => -(a.x0 + a.x1 + a.z0 + a.z1), row = [...new Set(list.map(a => Math.round(far(a) * 2)))].sort((a, b) => a - b), step = Math.min(up ? .5 : .7, 3.2 / row.length); for (const a of list) a.lift = (up ? .75 : .8) + step * row.indexOf(Math.round(far(a) * 2)); }
  // A cable that runs past a layer hides behind it when it lies lower. So the node at its end stands as high as the top of the lowest layer.
  const front = Math.min(...areas.filter(a => !a.loose && !a.up).map(a => a.lift)); if (front < 9) for (const e of g.edges) for (const id of [e.from, e.to]) { const o = nodes.find(n => n.id === id)?.on; if (o?.loose) o.lift = Math.max(o.lift, front + .3); }
  const order = [...areas].sort((a, b) => a.level - b.level), area = (x, z) => order.findLast(a => !a.loose && inside(a, x, z)) || null, topOf = a => (a ? a.top : 0); // topOf: the height at which a cable arrives at a layer

  // The sheet: small crosses on the grid, as on a plan.
  const marks = [], mx = Math.ceil(g.w / 2 / 1.5) * 1.5, mz = Math.ceil(g.d / 2 / 1.5) * 1.5, c = .07; for (let x = -mx; x <= mx + .01; x += 1.5) for (let z = -mz; z <= mz + .01; z += 1.5) marks.push([[x - c, 0, z], [x + c, 0, z]], [[x, 0, z - c], [x, 0, z + c]]);
  root.add(new Links(marks, 'ghost', { hidden: 0, alpha: .22, dash: [0, 0] }));

  for (const a of areas) {
    if (a.loose) continue; const w = a.x1 - a.x0, d = a.z1 - a.z0, skin = at(box(w, SKIN, d, { tone: a.level % 2 ? .97 : .88 }), 0, SLAB - SKIN, 0), o = group(box(w, SLAB - SKIN, d, { kind: KIND.cut, tone: 0 }), skin); a.skin = skin;
    o.userData.label = { name: a.label || a.id, note: ref?.notes?.[a.id]?.text || 'Group.', from: ref?.notes?.[a.id]?.ref, enter: go(ref?.doors?.[a.id]) }; o.position.set((a.x0 + a.x1) / 2, 0, (a.z0 + a.z1) / 2); root.add(o); rise.push([o, () => a.top - SLAB]);
  }
  for (const n of nodes) {
    const model = n.kind === 'users' ? group(bake(k, n.kind), bake(k, n.kind, Math.PI / 2)) : bake(k, n.kind), o = group(...(n.kind === 'junction' || n.planned ? [] : Array.from({ length: n.pile + 1 }, (_, i) => at(slab(TILE, FOOT, TILE, .06, { tone: .8 }), 0, i * PLATE, 0))), at(model, 0, n.foot, 0));
    if (n.planned) { const r = half - .02, y = EPS * 2; o.add(new Links([[[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r], [-r, y, -r]]], 'assembly')); } // a dashed frame: it is not there yet, or not any more
    o.userData.label = { name: n.label || 'Junction', note: ref?.notes?.[n.id]?.text || (ref ? '' : `Drawn as: ${names[n.kind]}.`), from: ref?.notes?.[n.id]?.ref, enter: go(ref?.doors?.[n.id]) || (d => (d?.scene === 'diagram' && d.arg === ref?.id ? undefined : d))(doorOf(n.label, n.kind, n.on?.label)) /* not to the page that is open */ }; o.position.set(n.x, 0, n.z); root.add(o); n.o = o; n.model = model; rise.push([o, () => topOf(n.on)]);
    const b = new T.Box3().setFromObject(model); n.aim = new T.Vector3((b.min.x + b.max.x) / 2, n.foot + (b.max.y - b.min.y) * .72, (b.min.z + b.max.z) / 2);
  }

  // A model looks along the first cable that leaves its box towards the viewer, or to where a cable comes from, or along the flow of the drawing.
  const flow = { RL: [-1, 0], TB: [0, 1], TD: [0, 1], BT: [0, -1] }[g.direction] || [1, 0], toward = (p, q) => [0, 1].map(i => Math.sign(Math.round((q[i] - p[i]) * 100))), drawn = g.edges.filter(e => e.line !== 'invisible');
  for (const n of nodes) { const out = drawn.filter(e => e.from === n.id).map(e => toward(...e.path)), from = drawn.filter(e => e.to === n.id).map(e => toward(e.path.at(-1), e.path.at(-2))); n.out = out[0] || flow; n.turn = (kind, view) => turn(kind, n.out, [...out, ...from, flow], view); }
  const stand = view => { for (const n of nodes) { k.lie(n.model, false); const q = n.turn(n.kind, view); n.model.rotation.y = q * Math.PI / 2; if (n.kind === 'queue') n.model.scale.x = against(q, n.out) ? -1 : 1; if (n.kind === 'users') n.model.children.forEach((o, i) => { o.visible = i === Math.abs((n.turn('user', view) - q) % 2); }); } }; stand([1, 1]);

  for (const a of order) a.top = topOf(a.up) + (a.loose ? 0 : SLAB) + a.lift * START; // the heights when the drawing opens: a raised box hides more
  const rims = areas.filter(a => !a.loose).flatMap(a => { const w = a.x1 - a.x0, h = a.z1 - a.z0, t = a.title ? letter(a.title, NAME) : { width: 0, height: 0 }; return [[a.x0, a.z0, w, 0], [a.x0, a.z1, w, 0], [a.x0, a.z0, 0, h], [a.x1, a.z0, 0, h], [a.word, a.z1 - .22 - t.height, t.width, t.height]].map(([x, z, w, h]) => ({ x, z, w, h })); }); // the edges and the names of the slabs: no tag moves onto them
  const under = ({ x, z, w, h }, e) => topOf(area(x + w / 2, z + h / 2) || byId.get(e.to) || nodes.find(n => n.id === e.to)?.on);
  for (const e of g.edges) if (e.spot && e.text) e.spot = beside(e.spot, nodes.filter(n => n.kind !== 'junction').map(n => ({ x: n.x, z: n.z, top: topOf(n.on) - under(e.spot, e) })), TILE, e.path, [...rims, ...nodes.map(n => ({ x: n.x - half, z: n.z - half, w: TILE, h: TILE })), ...g.edges.filter(o => o !== e).flatMap(o => [...(o.spot && o.text ? [o.spot] : []), ...o.path.slice(1).map((b, i) => { const a = o.path[i]; return { x: Math.min(a[0], b[0]) - .05, z: Math.min(a[1], b[1]) - .05, w: Math.abs(a[0] - b[0]) + .1, h: Math.abs(a[1] - b[1]) + .1 }; })])]);
  /** How far along a line the place next to a point is. */
  const way = (pts, x, z) => { let n = 0, best = 0, near = Infinity; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = l ? Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)) : 0, d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); if (d < near - 1e-9) { near = d; best = n + l * t; } n += l; } return best; };
  // Cables. Each path is cut where it crosses the border of a slab (see cuts); a crossing of two cables gets a small bridge.
  const runs = drawn.map(e => {
    const list = cuts(e.path, areas.filter(a => !a.loose), area, e.joint >= 0 ? drawn.filter(o => o !== e && o.joint === e.joint).map(o => o.path) : []);
    // Between two layers there is only air: the cable leaves its layer, goes straight to the level of the next one and arrives flat.
    const own = id => byId.get(id) || nodes.find(n => n.id === id)?.on; list.forEach((s, i) => { const to = list.slice(i + 1).find(o => o.on)?.on || own(e.to); s.floor = () => topOf(s.on || to); s.level = s.low = s.wait = 0; s.y = (x, z) => (s.wait && way(s.pts, x, z) < s.wait ? s.low : s.level); });
    return { e, list, from: own(e.from) };
  });
  const bars = runs.flatMap((r, i) => r.list.flatMap(s => s.pts.slice(1).map((q, j) => ({ i, s, on: s.on, a: s.pts[j], b: q })))).filter(s => Math.abs(s.a[0] - s.b[0]) < 1e-4);
  const HOP = .1, bridge = (i, s) => { // bars run along z; a cable along x steps over them
    const out = [[...s.pts[0], 0]]; for (let j = 1; j < s.pts.length; j++) { const a = s.pts[j - 1], b = s.pts[j]; if (Math.abs(a[1] - b[1]) < 1e-4) { const dir = Math.sign(b[0] - a[0]), hit = bars.filter(q => q.i !== i && q.on === s.on && Math.abs(q.s.y(q.a[0], a[1]) - s.y(q.a[0], a[1])) < .01 && (q.a[0] - a[0]) * dir > HOP * 1.3 && (b[0] - q.a[0]) * dir > HOP * 1.3 && a[1] > Math.min(q.a[1], q.b[1]) + .02 && a[1] < Math.max(q.a[1], q.b[1]) - .02).map(q => q.a[0]).sort((p, q) => (p - q) * dir); for (const x of hit) for (let m = 0; m <= 6; m++) { const t = Math.PI * m / 6; out.push([x - Math.cos(t) * HOP * dir, a[1], Math.sin(t) * HOP]); } } out.push([...b, 0]); } return out; };
  const wires = Object.fromEntries(['fibre', 'signal', 'radio'].map(q => [q, new Links([], q, { hidden: .4 }) /* faint where a layer hides it, so that a reader can follow it */])), lit = new Links([], 'signal', { hidden: .6, get color() { return eng.style.scheme === 'dark' ? eng.style.css.signal : eng.style.roles.signal?.color || eng.style.css.signal; }, get width() { return Math.max(3.6, (eng.style.roles.signal?.width || 0) * 1.8); }, get pulseColor() { return eng.style.scheme === 'dark' ? eng.style.roles.signal?.pulseColor : eng.style.css.ink; /* a white dash is lost on a white slab */ } }), broken = new Links([], 'ghost', { hidden: .2, alpha: .8, dash: [3, 7] }) /* cables that carry nothing now */, drops = new Links([], 'guide'), foot = new Links([], 'guide', { alpha: .3 }); root.add(...Object.values(wires), broken, drops, foot, lit); let dead = new Set();

  // Ends: a flat arrowhead that touches the plinth, a disc or a cross.
  const head = extrude([[-.1, 0], [-.42, .14], [-.42, -.14]], .06).geometry.rotateX(-Math.PI / 2).translate(0, .03, 0), hint = { kind: KIND.signal, accent: 1, tone: .5, cast: false, plain: true };
  const put = (p, q, run, type, up) => { if (!type || type === 'none') return; const o = type === 'point' ? mesh(head, hint) : type === 'circle' ? at(cyl(.09, .09, .05, hint, 24), -.09, 0, 0) : group([1, -1].map(s => k.turn(at(box(.24, .05, .05, hint), 0, 0, 0), 0, s * Math.PI / 4, 0))) , w = group(o); if (type === 'cross') o.position.x = -.12; w.position.set(q[0], 0, q[1]); w.rotation.y = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); root.add(w); rise.push([w, up || run.floor]); };
  for (const { e, list } of runs) { if (!list.length) continue; const a = list[0], b = list.at(-1); put(b.pts.at(-2), b.pts.at(-1), b, e.toEnd ?? 'point'); put(a.pts[1], a.pts[0], a, e.fromEnd, () => a.y(...a.pts[0])); }

  // Lettering lies on the slabs. It turns over when the view comes from the other side, so that it stays readable.
  const plates = new T.Group(), texts = [], tint = new Map(); root.add(plates);
  /** Ink or paper colour of the style: the one that stands out on the parts under the letters. Read once for each style, as the
   *  middle value of many pixels: most of a slab is empty, so the lines and models on it do not count, also on a small screen. */
  const stands = () => {
    const c = eng.style.css, lum = q => q.r * .3 + q.g * .59 + q.b * .11, ink = lum(new T.Color(c.ink)), paper = lum(new T.Color(c.paper)), px = new Uint8Array(4), f = eng.dpr * eng.ss, seen = [];
    for (const { o, on: [x0, z0, x1, z1] } of texts.slice(0, 8)) for (let i = 0; i < 25; i++) {
      const p = eng.project(new T.Vector3(x0 + (x1 - x0) * (i % 5 + .5) / 5, o.position.y, z0 + (z1 - z0) * ((i / 5 | 0) + .5) / 5)), X = Math.round(p.x * f), Y = eng.H - 1 - Math.round(p.y * f);
      if (X < 0 || Y < 0 || X >= eng.W || Y >= eng.H) continue; px.fill(0); eng.r.readRenderTargetPixels(eng.ink, X, Y, 1, 1, px); if (px[3]) seen.push(lum({ r: px[0], g: px[1], b: px[2] }) / 255);
    }
    if (!seen.length) return null; const l = seen.sort((a, b) => a - b)[seen.length >> 1]; return Math.abs(ink - l) >= Math.abs(paper - l) ? c.ink : c.paper;
  };
  const say = (text, size, x, z, y, flip, on) => /* on: the surface under the letters */ { const t = letter(text, size), o = new Links([], 'letter', { hidden: 0 }); plates.add(o); o.onBeforeRender = () => { const c = tint.get(eng.style) || stands(), u = o.material.uniforms; if (c) { tint.set(eng.style, c); u.uColor.value.set(c); } u.uAlpha.value = 1; o.material.uniformsNeedUpdate = true; }; rise.push([o, () => y() + EPS]); texts.push({ o, t, x, z, flip, on, tag: size === NOTE }); };
  for (const a of areas) if (!a.loose && a.label && letterable(a.label)) say(a.title, NAME, a.word, a.z1 - .22, () => a.top, [a.turned, a.z0 + .24], [a.x0, a.z0, a.x1, a.z1]);
  for (const { e, list } of runs) if (e.spot && e.text) { // on the same level as the nearest piece of its cable
    const s = e.spot, x = s.x + s.w / 2, z = s.z + s.h / 2, off = r => Math.min(...r.pts.slice(1).map((q, i) => { const p = r.pts[i]; return Math.hypot(x - Math.min(Math.max(x, Math.min(p[0], q[0])), Math.max(p[0], q[0])), z - Math.min(Math.max(z, Math.min(p[1], q[1])), Math.max(p[1], q[1]))); }));
    const run = list.reduce((a, b) => (off(b) < off(a) ? b : a)), ends = [[s.x, s.z], [s.x + s.w, s.z + s.h]].map(([u, v]) => way(run.pts, u, v)), tag = box(s.w, TAG, s.h, { tone: .6, cast: false, plain: true }); tag.position.set(x, 0, z); plates.add(tag); run.tag = { ...s, at: Math.min(...ends) - .25 }; /* a tag that a model would hide goes up with its cable */ rise.push([tag, () => run.y(x, z) + .02]);
    say(e.text, NOTE, s.x + RIM, s.z + s.h - RIM, () => run.y(x, z) + .02 + TAG, [s.x + s.w - RIM, s.z + RIM], [s.x, s.z, s.x + s.w, s.z + s.h]);
  }
  const words = () => texts.map(({ o, t, x, z, tag, on: [x0, z0, x1, z1] }) => (tag ? [[x0 - .1, z0 - .1], [x1 + .1, z0 - .1], [x1 + .1, z1 + .1], [x0 - .1, z1 + .1]] : [[x, z], [x + t.width, z], [x + t.width, z - t.height], [x, z - t.height]]).map(([u, v]) => new T.Vector3(u, o.position.y, v)));
  let side = 0; const face = s => { if (s === side) return; side = s; for (const { o, t, x, z, flip } of texts) o.set(t.strokes.map(p => p.map(([u, v]) => (s > 0 ? [x + u, 0, z - v] : [flip[0] - u, 0, flip[1] + v])))); };
  face(1);

  let bright = [], framed = [], view = [1, 1], plan = null; /* from above: the side where the viewer stands */ /** The corner that the viewer looks from. Cables take the heights that are in view from there. */ const look = az => { const side = eng.flat ? Math.round(az / (Math.PI / 2)) * Math.PI / 2 : null, v = [Math.sin(az), Math.cos(az)].map((q, i) => (Math.abs(q) < 1e-3 ? view[i] : Math.sign(q))); if (v.every((q, i) => q === view[i]) && plan === side) return false; view = v; plan = side; stand(v); return true; };
  const begin = ({ list, from }) => (from?.loose || !list.length ? from?.top ?? 0 : list[0].floor());
  const lay = t => {
    for (const n of nodes) k.lie(n.model, false);
    const steep = Math.tan(eng.style?.pol ?? Math.acos(UP_XZ)) / Math.SQRT2, corner = view.map(q => q * steep); // some styles look from a little lower, and then a height moves a point farther on the screen
    for (const a of order) a.top = topOf(a.up) + (a.loose ? 0 : SLAB) + a.lift * t; const tall = nodes.filter(n => n.kind !== 'junction').map(n => ({ x: n.x, z: n.z, top: topOf(n.on) })); heights(runs.map(r => ({ start: begin(r), pieces: r.list.map(s => ({ pts: s.pts, on: s.on, soon: s.soon, floor: s.floor(), by: s.tag && ((low, y) => (hidden(s.tag, low, tall, TILE, corner) && !hidden(s.tag, y, tall, TILE, corner) ? s.tag.at : null)) })) })), areas, SLAB, corner).forEach((row, i) => row.forEach((h, k) => Object.assign(runs[i].list[k], { level: h.y, low: h.low, wait: h.wait }))); for (const [i, r] of runs.entries()) for (const s of r.list) s.line = bridge(i, s); for (const [o, y] of rise) o.position.y = y();
    const paths = { fibre: [], signal: [], radio: [] }, still = [], falls = [], prints = [];
    for (const r of runs) {
      const { e, list } = r; if (!list.length) continue; (dead.has(e) ? still : paths[role(e)]).push(r.path = trace(list.map(s => ({ line: s.line, y: s.level + EPS, low: s.low + EPS, wait: s.wait })), begin(r) + EPS, list.at(-1).floor() + EPS));
      if (e.joint >= 0) r.path.from = -r.path.reduce((n, q, i, p) => n + (i && Math.hypot(...q.map((v, k) => v - p[i - 1][k]))), 0); // the dashes of joined cables count from their common end, so that they lie on each other
    }
    for (const [q, w] of Object.entries(wires)) w.set(paths[q]); broken.set(still);
    if (t > .02) for (const a of areas) { const y0 = topOf(a.up) + EPS, q = [[a.x0, a.z0], [a.x1, a.z0], [a.x1, a.z1], [a.x0, a.z1]]; for (const [x, z] of q) falls.push([[x, a.top - (a.loose ? 0 : SLAB), z], [x, y0, z]]); prints.push([...q, q[0]].map(([x, z]) => [x, y0, z])); }
    if (flat) for (const n of nodes) { const y = t * .55; n.model.position.y = n.foot + y; if (t > .02 && n.kind !== 'junction') for (const [x, z] of [[-.42, -.42], [.42, -.42], [.42, .42], [-.42, .42]]) falls.push([[n.x + x, n.foot + y, n.z + z], [n.x + x, n.foot, n.z + z]]); }
    if (plan != null) for (const n of nodes) if (n.kind !== 'junction') k.lie(n.model, true, TILE * .92, plan); drops.set(falls); foot.set(prints); light(bright, framed);
  };
  /** Draw these cables as lit, on top of all others, and a frame around these slabs: a slab in the lit color would hide its own name and the lit cables on it. */ const light = (list, slabs = []) => { bright = list; framed = slabs; lit.set([...list.map(r => r.path).filter(Boolean), ...slabs.map(a => [[a.x0, a.z0], [a.x1, a.z0], [a.x1, a.z1], [a.x0, a.z1], [a.x0, a.z0]].map(([x, z]) => [x, a.top + EPS, z]))]); for (const w of Object.values(wires)) w.opt = list.length || slabs.length ? { hidden: .2, alpha: .45 } : { hidden: .4 }; };
  return { root, nodes, areas, runs, plates, lay, look, light, face, flat, words, cut: edges => { dead = new Set(edges); } };
}

const NAMES = 130; // css pixels beside a drawing for the names of its boxes
/** The view that shows the whole drawing in the part of the stage that the panel leaves free. aim(az): the view target for an azimuth. ref: there is a page beside the drawing, and the engine keeps its place free. */
function frame({ nodes, areas, runs, lay, flat }, g, paged) { // paged: a page of its own stands beside the drawing, and the app keeps its room free
  const S = document.getElementById('stage').getBoundingClientRect(), P = document.getElementById('side'), wide = S.width > 620, m = wide ? { l: 70, r: 70, t: 84, b: 50 } : { l: 26, r: 26, t: 120, b: 26 };
  // On a wide screen the text has its own room. A drawing that needs less width at full height leaves more of it.
  if (wide) Object.assign(m, paged ? { t: 64, b: 64 } : {}); else if (paged) m.t = 26; else if (P.style.display !== 'none') m.b = 190;
  const pts = [], add = (x, y, z) => pts.push([x, y, z]);
  for (const t of [0, 1]) { lay(t); for (const a of areas) for (const x of [a.x0, a.x1]) for (const z of [a.z0, a.z1]) add(x, a.top, z), add(x, a.top - SLAB, z); for (const { list } of runs) for (const s of list) for (const [x, z] of s.pts) add(x, s.y(x, z), z);
    for (const n of nodes) for (const s of [-1, 1]) for (const r of [-1, 1]) add(n.x + s * .6, n.o.position.y, n.z + r * .6), add(n.x + s * .4, n.o.position.y + 1.2 + (flat ? .55 * t : 0), n.z + r * .4); }
  const span = az => { const c = Math.cos(az), n = Math.sin(az), axes = [[c, 0, -n], [-n * UP_XZ, UP_Y, -c * UP_XZ]]; return { axes, box: axes.map(a => { const v = pts.map(p => dot(a, p)); return [Math.min(...v), Math.max(...v)]; }) }; };
  const { box: [[l, r], [b, t]] } = span(Math.PI / 4), high = Math.min(150, Math.max(40, S.height - m.t - m.b) / (t - b)), W = wide && P.style.display !== 'none' ? S.width - room(S.width, (r - l) * high + 2 * NAMES) : S.width, px = Math.min(high, Math.max(40, W - m.l - m.r) / (r - l));
  const aim = az => { const { axes: [right, up], box: [h, v] } = span(az), R = (h[0] + h[1]) / 2 + (m.r - m.l) / 2 / px, U = (v[0] + v[1]) / 2 + (m.t - m.b) / 2 / px; return new T.Vector3(...[0, 1, 2].map(i => right[i] * R + up[i] * U)); }, target = aim(Math.PI / 4);
  return { aim, view: { target: target.toArray(), ...(paged && !wide ? { height: t - b + 1.4, aspect: (r - l + 1.4) / (t - b + 1.4) } : { height: S.height / px, aspect: W / S.height }) }, radius: Math.hypot(g.w, g.d) / 2 + 3 + target.length() };
}

/** Mermaid's message in plain words. */
function plain(err, text) {
  const m = String(err?.message || err), lines = text.split('\n');
  if (/fetch|import|network|load/i.test(m) && !/line/i.test(m)) return 'The Mermaid reader did not load. Check the connection.';
  if (/No diagram type|UnknownDiagram|not detected/i.test(m)) return 'The first line must name the diagram, for example: flowchart LR';
  if (/^Cannot draw/.test(m)) return m;
  const n = Math.min(+m.match(/line (\d+)/i)?.[1], lines.length); if (!n) return 'This text is not complete yet: ' + clip(m.split('\n')[0], 90);
  // Mermaid reads on after an open bracket and names a later line, so look for the open one first.
  const count = (s, c) => s.split(c).length, open = lines.slice(0, n).findIndex(s => !/^\s*%%/.test(s) && (['[]', '()', '{}'].some(([a, b]) => count(s, a) !== count(s, b)) || count(s, '"') % 2 === 0));
  if (open >= 0) return `Line ${open + 1} has a bracket or a quote that is not closed: ${clip(lines[open].trim(), 60)}`;
  if (lines.filter(s => /^\s*subgraph\b/.test(s)).length > lines.filter(s => /^\s*end\s*;?\s*$/.test(s)).length) return 'A subgraph needs a line with the word: end';
  let k = n - 1; while (k > 0 && !lines[k].trim()) k--; return `Line ${k + 1} does not read as Mermaid: ${clip(lines[k].trim(), 60)}`;
}

// The six pillars of the AWS Well-Architected Framework, in its order. A diagram says for each one which parts serve it.
const PILLARS = { operations: 'Operational excellence', security: 'Security', reliability: 'Reliability', performance: 'Performance efficiency', cost: 'Cost optimization', sustainability: 'Sustainability' };

// The text that was typed last, so that it is still there after a visit to another drawing.
let mine = '';
/** An address with more letters than this does not survive in many programs. */
const LONG = 8000;
const credits = [{ what: 'Diagram text', text: 'Mermaid', url: 'https://mermaid.js.org/', licence: 'MIT' }, { what: 'Layout', text: 'Eclipse Layout Kernel (elkjs)', url: 'https://eclipse.dev/elk/', licence: 'EPL 2.0' }, { what: 'Reads Kubernetes files', text: 'js-yaml', url: 'https://github.com/nodeca/js-yaml', licence: 'MIT' }, { what: 'Lettering', text: 'Hershey Fonts, by Dr. A. V. Hershey at the U.S. National Bureau of Standards; data format by James Hurt, Cognition, Inc.' }];

/** Mermaid text as a drawing of its own, for each scene that needs one. app: { kit, eng, refresh }; ref: words, doors and models for the boxes; paged: a page stands beside it. amount: how far it is taken apart.
 *  Returns { d: the drawing, groups, amount, lay(), spare(every): names for the letters of the page, view: { aim, view, radius }, tick() }. */
export async function place({ kit, eng, refresh }, text, ref, paged, amount) {
  const g = await parse(text); if (!g.nodes.length && !g.groups.length) throw new Error('empty');
  for (const a of g.groups) a.title = letterable(a.label) ? wrap(a.label, 28) : ''; for (const e of g.edges) e.text = e.label && letterable(e.label) ? wrap(clip(e.label, 60), /[TB]/.test(g.direction) ? 10 : 18) : '';
  const placed = await layout(g, { tile: TILE, label: e => { const t = e.text && letter(e.text, NOTE); return t ? { width: t.width + 2 * RIM, height: t.height + 2 * RIM } : null; }, title: a => (a.title ? letter(a.title, NAME) : { width: 0, height: 0 }), ref });
  const own = { amount, lay: () => d.lay(own.amount) }, d = draw(kit, { ...placed, direction: g.direction }, eng, ref), { aim, ...f } = frame(d, placed, paged); own.lay();
  const V = (x, y, z) => new kit.T.Vector3(x, y, z);
  // Names that the plotter letters cannot show: other scripts, and every name when the style draws in big pixels.
  const spare = every => [...d.areas.filter(a => !a.loose && a.label && (every || !a.title)).map(a => ({ text: a.label, at: () => V(a.x0 + .4, a.top, a.z1 - .2) })), ...d.runs.filter(({ e, list }) => e.label && list.length && (every || !e.text)).map(({ e, list }) => { const [run, a, b] = list.flatMap(r => r.pts.slice(1).map((q, i) => [r, r.pts[i], q])).reduce((p, q) => (Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) > Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) ? q : p)); return { text: e.label, at: () => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; return V(x, run.y(x, z), z); } }; })]; // at the middle of the longest straight piece
  let seen = null, az = null; const tick = () => {
    const { x, z } = eng.cam.position.clone().sub(eng.ctl.target), now = Math.atan2(x, z); /* the controls learn of a new place of the camera one frame later */ d.face(Math.cos(now) > -1e-3 ? 1 : -1); if (d.look(now)) { own.lay(); eng.touch(); }
    if (seen !== eng.style) { const first = !seen; seen = eng.style; d.plates.visible = !(seen.pixel > 1); if (!first) { own.lay(); refresh(); } }
    if (eng.anim) requestAnimationFrame(() => eng.touch()); // one more frame after the last step of a turn
    // The view target sits beside the drawing to leave room for the panel. When the view turns, move it so that the drawing stays in its place.
    const home = Math.abs(now - eng.view.az) < 1e-4 && eng.ctl.target.distanceTo(eng.view.target) < 1e-4, was = az ?? eng.view.az; az = now; if (home || eng.flat || eng.hold || Math.abs(now - was) < 1e-6) return;
    // shift: how far the reader has moved the view
    const shift = eng.ctl.target.clone().sub(aim(was)).applyAxisAngle(V(0, 1, 0), now - was), move = aim(now).add(shift).sub(eng.ctl.target); eng.ctl.target.add(move); eng.cam.position.add(move); eng.touch();
  };
  return Object.assign(own, { d, groups: placed.groups, direction: g.direction, heading: g.title, spare, tick, view: { aim, ...f } });
}
export { credits as made };

export default {
  async build({ kit, eng, calls: marks, side, rebuild, refresh, arg, setArg, data, open, typed }) {
    const el = (t, text, o = {}) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o), cite = (i, full) => { const r = ref?.refs[i]; return r ? [' ', el('a', full ? r.title : r.publisher, { href: r.url, target: '_blank', rel: 'noopener', title: r.title })] : []; }, para = (t, text, i, o, full) => { const p = el(t, text, o); p.append(...cite(i, full)); return p; }; // cite: the link to a source of this diagram; full: with its title
    const book = await data('diagrams/index').catch(() => ({ groups: [], diagrams: [] })), lib = await library(data), known = id => book.diagrams.find(d => d.id === id), fetched = id => data(`diagrams/${id}`).then(d => ({ ...d, text: d.text.join('\n') })).then(async d => (d.live ? (await import(`../live/${d.live}.js`)).default(d, open) : d)) /* live: a module puts the values of this moment in */; let broken = false /* the diagram of a link that nobody can read */, ref = null, page = null, boxes = null, steps = [], pillars = [], ward = null, care = null; // ward: the panel of the health; care: what draws it. boxes: the place on the page for the list of all boxes; steps: the rows of 'How it works'; pillars: the rows of 'Is it well built?'
    const q = new URLSearchParams(location.search), pick = document.createElement('select'), area = document.createElement('textarea'), note = document.createElement('p');
    pick.id = 'example'; for (const [name, list] of [['Examples', samples], ...book.groups.map(g => [g.name, book.diagrams.filter(d => d.group === g.id)])]) { const g = Object.assign(document.createElement('optgroup'), { label: name }); g.append(...list.map(s => new Option(s.name, s.id))); pick.append(g); } pick.append(Object.assign(new Option('Your own text', 'own'), { hidden: true }));
    area.setAttribute('aria-label', 'Mermaid text'); area.spellcheck = false; area.wrap = 'off'; area.style.cssText = `margin:8px 0 0;${innerWidth > 620 ? 'height:min(38vh,340px)' : ''}`; note.setAttribute('role', 'status'); note.style.cssText = 'margin:8px 0 0;overflow-wrap:anywhere';
    const desk = document.createElement('div'), order = Object.assign(document.createElement('div'), { className: 'what-if order' }); const trial = document.createElement('div'), yours = files(text => { area.value = text; return typed(); }); desk.append(label('example', 'Diagram'), pick, area, note, order, yours.box, trial); side.append(desk);
    if (known(arg)) ref = await fetched(arg).catch(() => null); const start = ref || samples.find(s => s.id === arg) || samples[0], given = arg === 'own' ? mine : packed(arg) ? await unpack(arg).catch(e => { console.warn(e.message); broken = true; return ''; }) : q.get('mermaid'); pick.value = given ? 'own' : start.id; if (given) ref = null; area.value = given || start.text; tell(); // ?mermaid=... opens a drawing from a link
    let amount = START, stops = typed ? new URLSearchParams(location.search).getAll('stopped') : []; /* only a link and the Back button bring stopped boxes */
    const keep = list => { const rest = unstopped(location.search), add = list.map(x => `stopped=${encodeURIComponent(x)}`).join('&'), search = add ? `${rest ? `${rest}&` : '?'}${add}` : rest; if (search !== location.search) try { history.replaceState(history.state, '', location.pathname + search + location.hash); } catch { /* a sandbox can refuse it */ } };
    /** What the prompt for an AI agent needs to know about the diagram on the screen. */ function subject() { const s = ref || samples.find(s => s.id === pick.value); return { id: s?.id, group: ref?.group, name: s?.name || 'My own system', what: ref?.what, text: area.value, ref, link: ref ? `${document.querySelector('link[rel=canonical]')?.href || ''}#diagram-${ref.id}` : '' }; }
    /** The page about a reference diagram, under its text. */
    function tell() {
      page?.remove(); ward?.remove(); page = boxes = ward = null; order.replaceChildren(...[briefButton(subject)].filter(Boolean)); steps = []; pillars = []; area.hidden = !!ref && innerWidth <= 620; area.style.height = innerWidth > 620 ? (ref ? '132px' : 'min(38vh,340px)') : ''; if (!ref) return;
      const list = (title, rows, o) => { if (!rows.length) return; const ul = el('ul', null, o); ul.append(...rows); page.append(el('h3', title), ul); }, open2 = (name, to) => { const li = el('li'), b = el('button', name, { type: 'button' }); b.onclick = () => open(go(to)); li.append(b); return li; };
      page = el('section', null, { id: 'part-panel' }); page.append(el('h2', ref.name), el('p', ref.what)); if (ref.panel) page.append(ref.panel(() => open({ scene: 'diagram', arg: ref.id, swap: true }))); if (ref.pillars) { const jump = el('button', 'Is it well built?', { type: 'button' }); jump.onclick = () => { pillars[0].row.closest('.boxes').previousElementSibling.previousElementSibling.scrollIntoView({ block: 'start' }); pillars[0].head.focus({ preventScroll: true }); }; page.append(jump); } steps = (ref.how || []).map((s, i) => { const row = el('li'), l = el('label'), dot = el('input', null, { type: 'radio', name: 'step' }); l.append(dot, el('b', i + 1), s.text); row.append(l, ...cite(s.ref)); return { row, dot, on: s.on || [], minute: s.minute }; }); list(ref.group === 'trouble' ? 'What goes wrong, and the repair' : 'How it works', steps.map(s => s.row), { className: 'steps' });
      pillars = Object.keys(PILLARS).map(id => (ref.pillars || []).find(p => p.id === id)).filter(Boolean).map(p => { const row = el('details', null, { name: 'boxes' }), head = el('summary'); head.append(el('span', PILLARS[p.id])); row.append(head, para('p', p.text, p.ref, null, true), el('p', p.ask, { className: 'ask' })); return { row, head, on: p.on || [] }; });
      if (pillars.length) { const all = el('div', null, { className: 'boxes' }); all.append(...pillars.map(p => p.row)); page.append(el('h3', 'Is it well built?'), el('p', 'The six pillars of the AWS Well-Architected Framework. Choose one: the parts that it is about light up.'), all); }
      list('Good to know', (ref.quirks || []).map(q => para('li', q.text, q.ref)), { className: 'quirks' });
      boxes = el('div', null, { className: 'boxes' }); page.append(el('h3', 'What each box does'), boxes);
      list('Go deeper', (ref.see || []).filter(known).map(id => open2(known(id).name, `diagram:${id}`))); list('Technologies in it', (ref.tech || []).map(id => lib.get(id)).filter(Boolean).map(t => open2(t.name, `tech:${t.id}`))); list('Sources', ref.refs.map(r => { const li = el('li'); li.append(el('a', r.title, { href: r.url, target: '_blank', rel: 'noopener' }), `, ${r.publisher}`); return li; })); desk.append(page);
    }
    /** One row for each box and group that has a text, so that a finger and a keyboard reach them too. Point at a row, and the box shows. */
    const rows = (d, items) => {
      const own = new Map(); let bright = []; const show = (o, item, runs = []) => { const all = [o].flat().filter(Boolean), slabs = d.areas.filter(a => a.skin && all.includes(a.skin.parent)), next = [...runs, ...slabs]; eng.highlight(all.filter(x => !slabs.some(a => a.skin.parent === x))); marks.mark(item || null); if (next.length !== bright.length || next.some((r, i) => r !== bright[i])) { bright = next; d.light(runs, slabs); eng.touch(); } };
      /** Light the boxes, groups and arrows ('from>to') of a step. */ const path = on => { const ends = new Set(on.flatMap(x => x.split('>'))), its = d.nodes.filter(n => ends.has(n.id)); /* a lit cable lights the boxes at both ends */ show([...its.map(n => n.o), ...d.areas.filter(a => a.skin && on.includes(a.id)).map(a => a.skin.parent)], its.map(n => items.find(c => c.node === n.model)).filter(Boolean), d.runs.filter(({ e }) => on.includes(`${e.from}>${e.to}`))); };
      const now = () => { const s = steps.find(s => s.dot.checked) || pillars.find(p => p.row.open), r = [...own].find(([, r]) => r.row.open); if (s || r) { eng.wish = s ? d.nodes.filter(n => s.on.some(x => x.split('>').includes(n.id))).map(n => n.o) : r[0]; } if (s) path(s.on); else show(r?.[0] || null, r?.[1].item, r ? [] : own.rest); }; own.rest = []; // rest: the cables that are lit while nothing is chosen
      for (const s of steps) { let was = false; s.row.onpointerenter = () => path(s.on); s.row.onpointerleave = now; s.row.onpointerdown = () => { was = s.dot.checked; }; s.dot.onclick = () => { if (was) s.dot.checked = was = false; now(); }; s.dot.onchange = () => { care?.go(s.minute); for (const { row } of [...own.values(), ...pillars]) row.open = false; now(); }; } // a second click puts the light out
      for (const p of pillars) { p.head.onpointerenter = () => path(p.on); p.head.onpointerleave = now; p.row.ontoggle = () => { if (p.row.open) for (const s of steps) s.dot.checked = false; now(); }; }
      const add = (o, item, inside) => { const l = o.userData.label; if (!l.note) return; const row = el('details', null, { name: 'boxes' }), s = el('summary', null, { className: inside ? 'in' : '' }), door = l.enter; if (item?.n != null) s.append(el('b', item.n)); s.append(el('span', l.name)); row.append(s, para('p', l.note, l.from)); if (door) row.append(el('button', says(door).replace(/^Click to (.)/, (_, c) => c.toUpperCase()).replace(/\.$/, ''), { type: 'button', onclick: () => open(door) })); own.set(o, { row, item }); s.onpointerenter = () => show(o, item); s.onpointerleave = now; row.ontoggle = () => { if (row.open) for (const s of steps) s.dot.checked = false; now(); }; };
      const list = up => { for (const a of d.areas.filter(a => a.up === up)) { if (!a.loose) add(a.skin.parent, null, !!up); for (const n of d.nodes.filter(n => n.on === a)) add(n.o, items.find(c => c.node === n.model), !a.loose); list(a); } }; list(null); for (const n of d.nodes.filter(n => !n.on)) add(n.o, items.find(c => c.node === n.model)); own.show = show; own.now = now; return own;
    };
    const make = async text => {
      const shelf = ref && boxes, { list: watched, wrong } = watches(text), nurse = watched.length || wrong.length;
      const sheet = await place({ kit, eng, refresh }, text, ref, ref || nurse, amount), { d, spare } = sheet;
      const calls = d.nodes.filter(n => n.label).map(n => { const [text, ...more] = wrap(n.label, 26).split('\n'); return { text, sub: clip([...more, ...(n.planned && ref ? [n.ended ? `ended ${n.ended}` : 'planned'] : [])].join(' '), 40), node: n.model, at: () => n.model.localToWorld(n.aim.clone().setY(n.aim.y - n.foot)) }; });
      const own = shelf || nurse ? rows(d, calls) : new Map(); shelf?.replaceChildren(...[...own.values()].map(r => r.row)); /** A finger opens the row of a box first; the next tap goes through its door. */ const choose = (x, touch) => { const r = own.get(x.node)?.row; if (!r || (x.enter && (!touch || r.open))) return false; r.open = !r.open; if (r.open) r.scrollIntoView({ block: 'nearest' }); return true; };
      const test = nurse ? null : whatIf({ kit, eng }, { d, groups: sheet.groups, calls, box: trial, relay: () => sheet.lay(), relabel: () => refresh(), own: pick.value === 'own', from: stops, keep }); stops = []; trial.hidden = !!nurse; // the frames of the health have the same place
      let mind = null; if (nurse) {
        mind = await (await import('./health.js')).monitor({ kit, eng, data }, { d, calls, watched, wrong, file: ref?.health, light: runs => { own.rest = runs; own.now(); }, pick: n => { const r = own.get(n.o)?.row; if (r) { r.open = true; r.scrollIntoView({ block: 'nearest' }); } else own.show(n.o, calls.find(c => c.node === n.model)); }, relabel: () => refresh() });
        ward?.remove(); if (page) { ward = mind.box; page.querySelector('h2 + p').after(ward); } else { ward = el('section', null, { id: 'part-panel' }); ward.append(mind.box); desk.append(ward); }
      } else if (!page) { ward?.remove(); ward = null; } care = mind;
      return { root: d.root, end: () => mind?.end(), ...(own.now ? { point: x => (x?.node ? own.show(x.node, x.item) : own.now()), click: () => { const s = steps.find(s => s.dot.checked), r = [...own.values(), ...pillars].find(r => r.row.open); if (s) s.dot.checked = false; if (r) r.row.open = false; own.now(); return !!(s || r); } } : {}), title: ref?.name || samples.find(s => s.id === pick.value)?.name || 'Diagram', choose: (x, touch) => test?.choose(x) || choose(x, touch), hint: x => test?.hint(x) ?? (own.has(x.node) && !x.enter && !own.get(x.node).row.open ? 'Click to open it in the list.' : null), caption: sheet.heading || (pick.value === 'own' ? 'Mermaid text as an isometric drawing' : [...samples, ...book.diagrams].find(s => s.id === pick.value)?.name) || '', ...sheet.view, slides: true, beside: true, start: amount, explode: t => { amount = sheet.amount = t; sheet.lay(); }, callouts: () => [...(small => calls.map((c, i) => Object.assign(c, { n: small ? i + 1 : undefined })))(document.getElementById('stage').clientWidth <= 620), ...spare(eng.style.pixel > 1)], calm: d.areas.filter(a => a.skin).map(a => a.skin), words: () => (eng.style.pixel > 1 ? [] : d.words()), tick: sheet.tick, credits: [...(ref?.refs || []).map(r => ({ what: r.publisher, text: r.title, url: r.url, licence: r.licence })), ...credits] };
    };
    let turn = 0, timer; const update = async () => {
      const at = ++turn, text = area.value; if (!text.trim()) { note.textContent = 'Write a diagram, for example: flowchart LR, and then a --> b on the next line.'; return null; }
      try { const c = await make(text); if (at !== turn) { c.end(); return null; } note.textContent = ''; return c; }
      catch (err) { if (at === turn) note.textContent = err.message === 'empty' ? 'There is nothing to draw yet. Add a line such as a --> b.' : plain(err, text); return null; }
    };
    const redraw = async () => { const c = await update(); if (!c) return; keep([]); rebuild(c); if (pick.value === 'own') { const text = area.value, code = await pack(text).catch(() => 'own'); if (area.value === text && pick.value === 'own') setArg(code.length > LONG ? 'own' : code); } }; // the address keeps the text
    /** The text is the visitor's own now. */ function typed(wait = 0) { pick.value = 'own'; if (ref) { ref = null; tell(); } mine = area.value; setArg('own'); clearTimeout(timer); if (!wait) return redraw(); timer = setTimeout(async () => { if (!isSystem(area.value)) return redraw(); note.textContent = ''; await yours.take(area.value); }, wait); }
    area.oninput = () => typed(450);
    pick.onchange = async () => { const id = pick.value, s = known(id) ? await fetched(id).catch(() => null) : samples.find(x => x.id === id); if (pick.value !== id) return; if (!s) { note.textContent = 'This diagram did not load. Check the connection.'; return; } ref = known(id) ? s : null; tell(); area.value = s.text; setArg(s.id); redraw(); };
    const first = (await update()) || await make(start.text); if (broken) note.textContent = 'The diagram in this link is damaged, so this is an example. Ask for the link again.'; return first;
  },
};
