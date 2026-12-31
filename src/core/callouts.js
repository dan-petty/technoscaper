// Numbered callouts: leader lines and text on top of the canvas. labels.js finds the places, this file draws them and moves them.
import { Vector3 } from 'three';
import { solve, faults, fit, cross } from './labels.js';
import { wrap } from '../graph/letters.js';
const NS = 'http://www.w3.org/2000/svg', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
export class Callouts {
  constructor(host, engine) { this.host = host; this.eng = engine; this.svg = el('svg', { class: 'callouts', 'aria-hidden': 'true' }, host); this.items = []; this.marked = []; this.level = 'full'; this.busy = false; document.fonts?.addEventListener('loadingdone', () => { this.face = null; this.plan = true; engine.touch(); }); /* the words have a new width */ }
  /** calm: objects with an even surface that a label may stand on. words: () => [[Vector3 x 4]], the corners of names in the drawing: no line may cross them.
   *  items: [{ n, text, sub, at: () => Vector3, also: () => [Vector3], node, inline, row, ring, dir }]. also: other points that name the same thing, such as points along a cable. inline: sub on the line of the text. row: see labels.js. over: for a line that lies on an object: only its points where that object is in view count, rim: with so many pixels around them. keep: the main name of the picture; when there is no room, others go first. ring: an open ring around a very small object instead of a dot on it. node: the object that the label names; the line then ends on a part of it that is in view.
   *  own: () => ({ ids: [[a, z]], top, all: [a, z], r }), for one part of a mesh with many parts, such as a country: its numbers, the number of its even upper side, and the numbers of all parts of its kind. The line ends on a part of it that is in view, and no text of a line stands on a part; where there is room, the text stands on the part itself without a line. r: the parts lie on a globe, at this distance from its middle. spare: only when there is room for it on the part itself, and up to ten labels in all.
   *  dir: the side of the text in radians, clockwise from the right; without it the text goes away from the middle. */
  set(items, signs = [], calm = [], words) {
    const was = this.signs || []; this.calm = calm; this.words = words;
    this.svg.replaceChildren(); this.svg.style.display = ''; const ground = el('g', { class: 'signs' }, this.svg); this.signs = signs.map((s, i) => { const look = [s.bare ? 'bare' : s.deep && 'deep', s.lined && 'lined', s.era && `era-${s.era}`].filter(Boolean).join(' '), old = was[i]?.text === s.text && was[i].t.getAttribute('class') === look ? was[i].t : null; if (old) ground.append(old); /* the same words stay in view until the next drawing: a live page sets them again and again */ return { ...s, t: old || el('text', { 'text-anchor': 'middle', class: look }, ground) }; }); this.face = null; /* bare: beside the models, on the ground of the page; era: its age, because a thing of a dark technique needs light letters when each thing has the technique of its time; deep: on a surface of accent 2, which is dark in some styles; lined: on accent 2 or 3, which are patterns in some styles */ const under = el('g', {}, this.svg); // all halos lie below all lines
    this.items = items.map(it => { const halo = el('polyline', { class: 'halo' }, under), g = el('g', { class: 'call' }, this.svg), rim = it.ring ? el('circle', { class: 'case', r: 8 }, g) : null, line = el('polyline', { class: 'lead' }, g), end = el('circle', { class: it.ring ? 'end ring' : 'end', r: it.ring ? 8 : 3 }, g), t = el('text', {}, g), n = el('tspan', { class: 'num' }, t); n.textContent = it.n ?? ''; let sub; if (it.text) { const s = el('tspan', { class: 'txt', dx: it.n != null ? 7 : 0 }, t); s.textContent = it.text; } if (it.sub) { sub = it.inline ? el('tspan', { class: 'sub txt', dx: 9 }, t) : el('text', { class: 'sub' }, g); sub.textContent = it.sub; if (it.inline) sub = null; } return { ...it, from: it, note: it.note ?? it.sub, g, halo, casing: rim, line, end, t, sub, off: null }; });
    const hot = this.marked.map(m => m.from); this.marked = []; this.mark(hot); this.plan = true; // a label that was lit stays lit when the labels are made again
  }
  /** The label at a point of the stage: its words, or with dot the end of its line. A name on the ground counts when it has a door of its own (enter). */
  hit(x, y, dot) {
    if (this.level === 'off') return null; const short = this.svg.classList.contains('short'), m = short ? 8 : 4, live = this.items.filter(i => i.off && i.g.style.display !== 'none');
    if (dot) return live.find(i => Math.hypot(x - i.end.getAttribute('cx'), y - i.end.getAttribute('cy')) < 9) || null;
    const on = e => { const b = e.getBBox(); return x > b.x - m && x < b.x + b.width + m && y > b.y - m && y < b.y + b.height + m; };
    return live.find(i => on(i.t) || (!short && i.sub && on(i.sub))) || this.signs.find(s => s.enter && s.t.style.display !== 'none' && inside(this.eng, corners(s), x, y)) || null;
  }
  /** Show that the pointer is on a label that leads somewhere. */
  /** Light up labels: one, a list, or null. Each is a label on the stage, or the one that a scene gave to set(). */
  mark(items) { const on = [items || []].flat().map(m => (m.g ? m : this.items.find(i => i.from === m))).filter(Boolean); if (on.length === this.marked.length && on.every((m, i) => m === this.marked[i])) return; for (const m of this.marked) m.g.classList.remove('hot'); this.marked = on; for (const m of on) m.g.classList.add('hot'); }
  /** New words for a label that stays where it is. */
  reword(i, { n, text, sub }) { const [num, txt] = i.t.children; Object.assign(i, { n, text, note: sub }); num.textContent = n ?? ''; txt.textContent = text; txt.setAttribute('dx', n != null ? 7 : 0); if (i.sub) i.sub.textContent = sub; }
  /** Find label places again on the next draw (after a zoom, a style change or an explode step). */
  replan() { this.plan = true; }
  draw(area, still) {
    const E = this.eng, W = this.host.clientWidth, H = this.host.clientHeight, now = performance.now(); this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const on = this.level !== 'off', full = this.level === 'full' && W > 620 && (H > 260 || !this.items?.some(i => i.listed)); /* a row of names needs height; numbers do where a list beside the picture has the names */ this.svg.classList.toggle('short', !full); this.svg.classList.toggle('low', H <= 260); /* one line for each label */ this.svg.style.display = on ? '' : 'none'; if (!on) return;
    if (this.face !== E.style) { this.face = E.style; for (const s of this.signs || []) measure(s); } // each style has its own type
    for (const s of this.signs || []) lay(s, E);
    const P = []; for (const i of this.items) { const v = i.at(), p = v && (full || i.n != null) ? E.project(i.lead && !this.plan ? v.clone().add(i.lead) : v) : null; if (p && p.x > 0 && p.y > 0 && p.x < W && p.y < H) P.push({ i, p, v }); else i.g.style.display = i.halo.style.display = 'none'; }
    if (this.plan) { this.plan = false; this.since = now; this.place(P, area, W, H, full); } // the picture of this frame is on the canvas
    let moved = 0;
    for (const { i, p } of P) {
      const f = i.off; i.g.style.display = f ? '' : 'none'; i.halo.style.display = f && !f.flat ? '' : 'none'; if (!f) continue; const c = i.now, near = Math.hypot(f.dx - c.dx, f.dy - c.dy) < .5, s = f.right ? 1 : -1;
      if (still || near) { c.dx = f.dx; c.dy = f.dy; } else { c.dx += (f.dx - c.dx) * .2; c.dy += (f.dy - c.dy) * .2; } moved = Math.max(moved, Math.hypot(p.x - f.x, p.y - f.y));
      const x = p.x + c.dx, y = p.y + c.dy, sx = x + s * f.shelf; let way = `${p.x},${p.y} ${x},${y} ${sx},${y}`;
      if (i.ring) { const k = 8 / Math.max(8, Math.hypot(c.dx, c.dy)); way = way.replace(/^\S+/, `${p.x + c.dx * k},${p.y + c.dy * k}`); } i.line.setAttribute('points', way); i.halo.setAttribute('points', way); for (const e of [i.end, i.casing]) { e?.setAttribute('cx', p.x); e?.setAttribute('cy', p.y); }
      for (const [t, dy] of [[i.t, 5], [i.sub, 21]]) if (t) { t.setAttribute('text-anchor', f.flat ? 'middle' : f.right ? 'start' : 'end'); t.setAttribute('x', f.flat ? x : sx + 4 * s); t.setAttribute('y', y + dy - (f.flat && f.tall ? 8 : 0)); }
    }
    if (moved > 12 && !this.busy && now - this.since > 1200) this.plan = true; // the parts move by themselves, such as satellites
  }
  /** The cells that hold words of the drawing: signs and other names on its surfaces. */
  written(cell) {
    const E = this.eng, cols = Math.ceil(E.w / cell), rows = Math.ceil(E.h / cell), m = new Uint8Array(cols * rows), quads = [...this.signs.filter(s => s.t.style.display !== 'none').map(corners), ...(this.words?.() || [])];
    for (const q of quads) { const [a, b, c, d] = q.map(v => E.project(v)), n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3) || 1, l = Math.ceil(Math.hypot(d.x - a.x, d.y - a.y) / 3) || 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= l; j++) { const u = i / n, v = j / l, x = Math.floor(((a.x + (b.x - a.x) * u) * (1 - v) + (d.x + (c.x - d.x) * u) * v) / cell), y = Math.floor(((a.y + (b.y - a.y) * u) * (1 - v) + (d.y + (c.y - d.y) * u) * v) / cell); if (x >= 0 && y >= 0 && x < cols && y < rows) m[y * cols + x] = 1; } } return m;
  }
  /** The same map with the thin dotted guide lines: a label may not stand on one, but its line may cross it. */
  dotted(cell, word) {
    const E = this.eng, cols = Math.ceil(E.w / cell), rows = Math.ceil(E.h / cell), m = word.slice(), a = new Vector3(), b = new Vector3();
    E.root.traverseVisible(o => { if (!o.isLinks || o.role !== 'guide') return; const A = o.geometry.getAttribute('aA'), B = o.geometry.getAttribute('aB'); for (let i = 0; i < o.geometry.instanceCount; i++) { const p = E.project(a.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld)), q = E.project(b.fromBufferAttribute(B, i).applyMatrix4(o.matrixWorld)), n = Math.min(400, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4) || 1); for (let k = 0; k <= n; k++) { const x = Math.floor((p.x + (q.x - p.x) * k / n) / cell), y = Math.floor((p.y + (q.y - p.y) * k / n) / cell); if (x >= 0 && y >= 0 && x < cols && y < rows) m[y * cols + x] = 1; } } }); return m;
  }
  /** Solve the places of all labels on the present picture. */
  place(P, area, W, H, full) {
    for (const { i } of P) i.g.style.display = ''; // Firefox measures a hidden text as 0 wide, and then two labels stand on top of each other; draw() hides it again
    const E = this.eng, calm = new Uint8Array(65537), shelf = full ? 10 : 4, bounds = { l: 14, t: 12, r: W - (area.r || 14), b: H - (area.b || 14) }; for (const o of this.calm) for (const [a, z] of E.idsOf(o)) calm.fill(1, a + 1, z + 1); const word = this.written(5), ink = this.ink = E.inkMap(5, calm, this.dotted(5, word)); ink.word = word; let list = [];
    const parts = new Map(P.filter(o => o.i.own).map(o => [o, o.i.own()])), clear = o => { const id = E.pick(o.p.x, o.p.y)?.id; return parts.get(o).ids.some(([a, z]) => id >= a && id < z); }, shut = parts.size && new Uint8Array(ink.id.length); // clear: the middle of the part is in view
    if (shut) { const fill = (l, t, r, b) => { for (let y = Math.max(0, Math.floor(t / ink.cell)); y < Math.min(ink.rows, b / ink.cell); y++) for (let x = Math.max(0, Math.floor(l / ink.cell)); x < Math.min(ink.cols, r / ink.cell); x++) shut[y * ink.cols + x] = 1; }; for (const q of area.avoid || []) fill(q.x, q.y, q.x + q.w, q.y + q.h); fill(0, 0, bounds.l, H); fill(bounds.r, 0, W, H); fill(0, 0, W, bounds.t); fill(0, bounds.b, W, H); }
    const named = P.filter(o => o.i.node || (parts.has(o) && !clear(o))), found = named.length ? seen(ink, named.map(o => ({ ids: parts.get(o)?.ids || E.idsOf(o.i.node), p: o.p }))) : [], spots = new Map(named.map((o, k) => [o, found[k]]));
    for (const o of P) {
      const { i, p, v } = o, b = i.t.getBBox(), sb = full && H > 260 && i.sub ? i.sub.getBBox().width : 0; i.lead = null; let targets = [{ x: p.x, y: p.y }];
      if (spots.has(o)) { targets = spots.get(o); if (!targets.length) { i.off = null; continue; } } else if (i.also) for (const a of i.also()) { const q = E.project(a); if (q.x > 0 && q.y > 0 && q.x < W && q.y < H) targets.push({ x: q.x, y: q.y, z: q.z }); }
      if (i.over) { const own = E.idsOf(i.over), mine = (x, y) => { const k = ink.id[Math.floor(y / ink.cell) * ink.cols + Math.floor(x / ink.cell)] - 1; return own.some(([a, z]) => k >= a && k < z); }; targets = targets.filter(q => [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].every(([x, y]) => mine(q.x + x * (i.rim || 0), q.y + y * (i.rim || 0)))); if (!targets.length) { i.off = null; continue; } } // a part that is out of view gets no label
      const w = Math.max(b.width, sb), h = sb ? 36 : full ? 20 : 14, part = parts.get(o), more = part && { spot: fit(ink, part.top + 1, w, h, p, shut), bar: q => { for (let y = Math.floor(q.y / ink.cell) - 1; y <= (q.y + q.h) / ink.cell + 1; y++) for (let x = Math.floor(q.x / ink.cell) - 1; x <= (q.x + q.w) / ink.cell + 1; x++) { const k = x < 0 || y < 0 || x >= ink.cols || y >= ink.rows ? -1 : ink.id[y * ink.cols + x] - 1; if (k >= part.all[0] && k < part.all[1]) return true; } return false; } };
      list.push({ o, v, z: p.z, row: i.row, targets, w, h, dir: i.dir, way: i.way?.().map(a => E.project(a)), last: i.off?.flat ? null : i.off, ...more });
    }
    ink.named = new Uint8Array(65537); for (const { i } of P) if (i.node) for (const [a, z] of E.idsOf(i.node)) ink.named.fill(1, a + 1, z + 1);
    const spare = list.filter(l => l.o.i.spare && l.spot); list = list.filter(l => !l.o.i.spare); let set;
    const most = Math.max(120, Math.min(H / 2, E.scale())), long = c => !c.flat && Math.hypot(c.e.x - c.t.x, c.e.y - c.t.y) > most; // the radius of the globe on the screen
    const place = () => { set = solve({ items: list, ink, bounds, avoid: area.avoid, shelf, ...(!full && { least: 24, pull: 2.5, veil: .25 }) }); }, fill = () => {
      place();
      for (let k = 0; k < 30 && list.length > 1; k++) {
        let bad = set.map((c, j) => ({ j, cost: c.cost, keep: !!list[j].o.i.keep })).filter(b => b.cost > 1200).sort((a, b) => a.keep - b.keep || b.cost - a.cost || b.j - a.j);
        if (!bad.length && parts.size) bad = set.map((c, j) => ({ j, c })).filter(({ j, c }) => (long(c) && !list[j].o.i.keep) || set.some((d, i) => i < j && meet(c, d, shelf))).slice(-1); // between many countries, a crossing or a line across the whole map leads the eye to the wrong one
        if (!bad.length) break; const out = new Set(bad.slice(0, Math.max(1, bad.length >> 2)).map(b => b.j)); /* many at once when many have no room: each round takes time */ for (const j of out) list[j].o.i.off = null; list = list.filter((_, j) => !out.has(j)); place();
      } // no room: one label less is better than two on top of each other
    }; fill(); if (spare.length && list.length < 10) { list.push(...spare.slice(0, 10 - list.length)); fill(); }
    set.forEach((c, j) => { const { o: { i }, v, z } = list[j], dx = c.e.x - c.t.x, dy = c.e.y - c.t.y, jump = !i.off || i.off.right !== c.right || !!i.off.flat !== !!c.flat; if (i.node || i.also || i.own) i.lead = E.unproject(c.t.x, c.t.y, c.t.z ?? z); const { r } = parts.get(list[j].o) || {}; if (r) { const e = E.cam.position.clone().sub(E.ctl.target).normalize(), q = i.lead.dot(e); i.lead.addScaledVector(e, Math.sqrt(Math.max(0, q * q - i.lead.lengthSq() + r * r)) - q); } i.lead?.sub(v); i.off = { dx, dy, right: c.right, shelf, x: c.t.x, y: c.t.y, flat: c.flat, tall: list[j].h > 30 }; i.g.classList.toggle('flat', !!c.flat); const m = ink.at(c.box.x + c.box.w / 2, c.box.y + c.box.h / 2); const on = !!c.flat || (m >= 0 && !!calm[ink.id[m]]); i.g.classList.toggle('on', on); if (on) i.g.style.setProperty('--on', clearest(ink.color(c.box), [E.style.css.ink, E.style.css.paper, E.style.letters])); if (jump) i.now = { dx, dy }; });
    for (const { i } of P) if (i.off && i.lead) { const q = E.project(i.at().clone().add(i.lead)); P.find(o => o.i === i).p = q; }
    this.faults = { ...faults(set, ink), hidden: P.length - set.length }; this.placed?.(this.items.map(i => !!i.off && P.some(o => o.i === i)));
  }
}
/** Do the lines of two labels cross or touch, with the short level parts at their texts? Each line counts as 3 px longer at both ends. */
const meet = (a, b, shelf) => { const long = (p, q) => { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, x = (q.x - p.x) * 3 / l, y = (q.y - p.y) * 3 / l; return [{ x: p.x - x, y: p.y - y }, { x: q.x + x, y: q.y + y }]; }, [p, q] = [a, b].map(c => (c.flat ? [] : [long(c.t, c.e), long(c.e, { x: c.e.x + (c.right ? shelf : -shelf), y: c.e.y })])); return p.some(l => q.some(m => cross(...l, ...m))); };
/** The corners of a name on the ground. */
const corners = s => { const o = s.at(), W = s.wide * s.k / 2, side = s.align === 'end' ? -W : s.align === 'start' ? W : 0, H = s.high * s.k, down = s.mid ? (s.h - H) / 2 : 0, P = (u, v) => o.clone().addScaledVector(s.right, u + side).addScaledVector(s.down, v + down); return [P(-W, 0), P(W, 0), P(W, H), P(-W, H)]; };
/** Is a point of the stage inside a flat shape of the world? The corners go around it. */
export const inside = (E, shape, x, y) => { const p = shape.map(v => E.project(v)), side = p.map((a, i) => { const b = p[(i + 1) % p.length]; return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) > 0; }); return side.every(s => s === side[0]); };
/** The text color that stands out most on a surface of this color (0..255). */
function clearest(rgb, colors) {
  const lum = c => c.map(v => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, k) => s + v * [.2126, .7152, .0722][k], 0), of = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), a = lum(rgb), ratio = h => { const b = lum(of(h)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  return colors.filter(Boolean).reduce((a, b) => (ratio(b) > ratio(a) ? b : a));
}
/** A name that lies on the ground of the drawing, in the type of the page: sharp in every style. { text, at: () => Vector3 of the middle of its upper edge, right, down: directions in the world, w, h: the space it may fill, big: largest letter height, align: 'start' or 'end' when at is that end of the line and not its middle, so that lines below each other share an edge, one: true to keep it on one line }. */
function measure(s) {
  const { t } = s, put = lines => { t.replaceChildren(); lines.forEach((l, i) => { el('tspan', { x: 0, y: 14 + i * 18 }, t).textContent = l; }); return t.getBBox().width; }; let best; t.style.display = '';
  for (const max of s.one ? [99] : [30, 20, 15, 12, 9]) { const lines = wrap(s.text, max).split('\n'), k = Math.min(s.big / 16, s.w / Math.max(1, put(lines)), s.h / (lines.length * 18)); if (!best || k > best.k * 1.06) best = { k, lines }; }
  Object.assign(s, { k: best.k, high: best.lines.length * 18, wide: put(best.lines) });
}
/** Put a sign on its plane: the view has no perspective, so one matrix is exact. It turns over when the view comes from behind. mid: in the middle of its height h. */
function lay({ t, at, right, down, k, high, h, mid, align }, E) {
  const o = at(), p = E.project(o), a = E.project(o.clone().add(right)), b = E.project(o.clone().add(down)), f = a.x < p.x ? -1 : 1, m = [a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y].map(v => v * k * f), size = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * 16;
  t.setAttribute('text-anchor', !align ? 'middle' : (align === 'start') === f > 0 ? 'start' : 'end'); t.style.display = size < 6.5 ? 'none' : ''; const q = (f < 0 ? high * k : 0) + (mid ? (h - high * k) / 2 : 0); t.setAttribute('transform', `matrix(${m.map(v => v.toFixed(4)).join(' ')} ${p.x + (b.x - p.x) * q} ${p.y + (b.y - p.y) * q})`);
}
/** Good points of each object for a line to end on: inside its visible part, near its middle and near each side. list: [{ ids, p }]. One pass over the picture serves all objects. */
function seen(ink, list) {
  const { cols, rows, cell, id } = ink, who = new Int16Array(65537).fill(-1), all = list.map(() => []); list.forEach(({ ids }, k) => { for (const [a, z] of ids) who.fill(k, a + 1, z + 1); }); // the picture holds id + 1
  const own = Int16Array.from(id, v => who[v]);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = y * cols + x, k = own[i]; if (k < 0) continue; let d = 1; while (d < 5 && x + d < cols && x >= d && y + d < rows && y >= d && own[i + d] === k && own[i - d] === k && own[i + d * cols] === k && own[i - d * cols] === k) d++; all[k].push({ x: (x + .5) * cell, y: (y + .5) * cell, d }); }
  return all.map((cells, k) => { const { p } = list[k]; if (cells.length < 2 && !(cells.length && Math.hypot(cells[0].x - p.x, cells[0].y - p.y) < 10)) return []; const deep = Math.min(3, cells.reduce((m, c) => Math.max(m, c.d), 0)), good = cells.filter(c => c.d >= deep), out = [], calm = c => ink.v[Math.floor(c.y / cell) * cols + Math.floor(c.x / cell)] * 70, best = f => { const c = good.reduce((a, b) => (f(b) + calm(b) < f(a) + calm(a) ? b : a)); /* on an even spot, not on an outline */ if (out.every(o => Math.hypot(o.x - c.x, o.y - c.y) > 16)) out.push({ x: c.x, y: c.y }); };
    best(c => Math.hypot(c.x - p.x, c.y - p.y) - c.d * 6); best(c => c.x); best(c => -c.x); best(c => c.y); best(c => -c.y); return out; });
}
