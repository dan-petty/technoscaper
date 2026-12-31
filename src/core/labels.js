// Label places: solved for all labels together, on a map of the ink that the finished picture really shows.
// A good label stands on empty paper close to its part, its line crosses nothing, and neighbors share an edge.
const SHELF = 10, GAP = 4, TURNS = 24, REACH = [18, 26, 36, 48, 62, 80, 102, 128, 160, 200, 250, 310, 380];
const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
export const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
const hits = (p, q, gx, gy) => p.x < q.x + q.w + gx && q.x < p.x + p.w + gx && p.y < q.y + q.h + gy && q.y < p.y + p.h + gy;
/** True when a line touches a box that is m larger on every side. */
export function through(a, b, q, m = 0) {
  const l = q.x - m, r = q.x + q.w + m, t = q.y - m, d = q.y + q.h + m; if ((a.x < l && b.x < l) || (a.x > r && b.x > r) || (a.y < t && b.y < t) || (a.y > d && b.y > d)) return false;
  let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
  for (const [p, r] of [[-dx, a.x - q.x + m], [dx, q.x + q.w + m - a.x], [-dy, a.y - q.y + m], [dy, q.y + q.h + m - a.y]]) { if (!p) { if (r < 0) return false; continue; } const t = r / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t0 > t1) return false; }
  return true;
}
/** Shortest distance from a point to a line. */
const far = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y); };

/** Is a point closer than n to a line? The box around the line answers most questions. */
const near = (p, a, b, n) => p.x > Math.min(a.x, b.x) - n && p.x < Math.max(a.x, b.x) + n && p.y > Math.min(a.y, b.y) - n && p.y < Math.max(a.y, b.y) + n && far(p, a, b) < n;

/** The ink of a picture in cells. rgb: average color of each cell, busy: how much the pixels inside a cell differ (0..255), paper: the color of the page, id: the object in the middle of each cell, calm: marks for ids whose even surface counts as paper, word: marks for cells that hold a word of the drawing. */
export function inkMap({ cols, rows, cell, rgb, step = 4, paper, id, busy = () => 0, calm, word }) {
  const n = cols * rows, d = new Float32Array(n), v = new Float32Array(n), sum = new Float64Array((cols + 1) * (rows + 1)), off = i => Math.max(Math.abs(rgb[i * step] - paper[0]), Math.abs(rgb[i * step + 1] - paper[1]), Math.abs(rgb[i * step + 2] - paper[2]));
  const usual = f => { const rim = []; for (let x = 0; x < cols; x++) rim.push(f(x), f(n - cols + x)); rim.sort((a, b) => a - b); return Math.min(28, rim[Math.floor(rim.length * .7)] + 5); }, grain = usual(off), noise = usual(busy); // the texture of the paper itself is not ink
  for (let i = 0; i < n; i++) d[i] = Math.min(1, Math.max(0, (off(i) - grain) / 80));
  // Edges and thin lines disturb text more than an even surface.
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = y * cols + x, a = d[i], g = Math.max(Math.abs(a - d[y * cols + Math.min(cols - 1, x + 1)]), Math.abs(a - d[Math.min(rows - 1, y + 1) * cols + x])); v[i] = (calm?.[id[i]] ? 0 : .35 * a) + Math.max(g, Math.min(1, Math.max(0, (busy(i) - noise) / 55))) + (word?.[i] ? .5 : 0); sum[(y + 1) * (cols + 1) + x + 1] = v[i] + sum[y * (cols + 1) + x + 1] + sum[(y + 1) * (cols + 1) + x] - sum[y * (cols + 1) + x]; }
  const at = (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell); return i < 0 || j < 0 || i >= cols || j >= rows ? -1 : j * cols + i; };
  return { cols, rows, cell, d, v, id, at, /** mean color in a box */ color(q) { const c = [0, 0, 0]; let n = 0; for (let y = q.y; y < q.y + q.h; y += cell) for (let x = q.x; x < q.x + q.w; x += cell) { const i = at(x, y); if (i >= 0) { n++; for (let k = 0; k < 3; k++) c[k] += rgb[i * step + k]; } } return c.map(s => s / (n || 1)); }, /** mean disturbance in a box */ mean(q, m = 0) {
    const a = Math.max(0, Math.floor((q.x - m) / cell)), b = Math.max(0, Math.floor((q.y - m) / cell)), c = Math.min(cols, Math.ceil((q.x + q.w + m) / cell)), e = Math.min(rows, Math.ceil((q.y + q.h + m) / cell)), w = cols + 1; if (c <= a || e <= b) return 0;
    return (sum[e * w + c] - sum[b * w + c] - sum[e * w + a] + sum[b * w + a]) / ((c - a) * (e - b)); } };
}

/** The middle of a free place for a box of w x h inside the surface with the number id, as near to p as possible, or null. shut: marks for cells that are taken. */
export function fit({ cols, rows, cell, id }, own, w, h, p, shut) {
  const m = Math.ceil(w / cell) + 1, n = Math.ceil(h / cell) + 1, high = new Uint16Array(cols); let best = null, low = Infinity; // high: how many free cells lie one above the other, down to this row
  for (let y = 0; y < rows; y++) for (let x = 0, wide = 0; x < cols; x++) {
    const i = y * cols + x; high[x] = id[i] === own && !shut?.[i] ? high[x] + 1 : 0; wide = high[x] >= n ? wide + 1 : 0; if (wide < m) continue;
    const q = { x: (x + 1 - m / 2) * cell, y: (y + 1 - n / 2) * cell }, d = Math.hypot(q.x - p.x, q.y - p.y); if (d < low) { low = d; best = q; }
  } return best;
}

/** items: [{ targets: [{ x, y }], w, h, dir, last, row }] in css pixels; the line of a label ends at the middle of its first text line, which is 20 high. Returns a place for each: { t, e, s, box, right, cost }. least: shortest line. pull: weight of a long line, veil: weight of the drawing behind a text. A number alone has a clear edge and can be read on fine lines, a name cannot.
 *  bar: (box) => true where the text may not stand. spot: { x, y }, the middle of a free place on the thing itself: the text stands there without a line (flat). way: [{ x, y }], the course of a cable that the label names. row: labels with the same row name get one common offset, so that a row of parts gets a row of labels. dir: the wanted side, last: the present place { dx, dy, right } from the target, so that labels do not jump without need. */
export function solve({ items, ink, bounds, avoid = [], shelf = SHELF, least = 0, pull = 1, veil = 1 }) {
  const N = items.length, all = items.flatMap((it, i) => it.targets.slice(0, 1).map(t => ({ i, x: t.x, y: t.y }))), mx = all.reduce((s, t) => s + t.x, 0) / (N || 1), my = all.reduce((s, t) => s + t.y, 0) / (N || 1);
  function make(i, t, x, y, right, most = Infinity) { // most: a dearer place is of no use
    const it = items[i], k = right ? 1 : -1, e = { x, y }, s = { x: x + k * shelf, y }, box = { x: right ? s.x + GAP : s.x - GAP - it.w, y: y - Math.min(10, it.h / 2), w: it.w, h: it.h }, dx = x - t.x, dy = y - t.y, len = Math.hypot(dx, dy); let c = (len * .3 + (len / 100) ** 2 * 11) * pull;
    const over = Math.max(bounds.l - box.x, bounds.t - box.y, box.x + box.w - bounds.r, box.y + box.h - bounds.b); if (over > 0) c += 2500 + over * 5; for (const q of avoid) if (hits(box, q, 18, 8)) c += 2500; else if (through(t, e, q)) c += t.x > q.x && t.x < q.x + q.w && t.y > q.y && t.y < q.y + q.h ? 500 : 900; /* its end would be out of sight; when the thing itself is there, a number that points to it is better than none */
    const a = Math.atan2(dy, dx), out = it.dir ?? Math.atan2(t.y - my, t.x - mx), slant = Math.abs(((a * 180 / Math.PI % 180) + 180) % 180), iso = Math.min(Math.abs(slant - 30), Math.abs(slant - 150)); // a line along an edge of the drawing gets lost in it
    c += Math.abs(Math.atan2(Math.sin(a - out), Math.cos(a - out))) * (it.dir == null ? 5 : 16) + (iso < 6 ? 7 : 0) + (dx * k < 0 ? 26 : 0); // the shelf does not turn back over its line
    if (it.last) c += Math.min(14, Math.hypot(it.last.dx - dx, it.last.dy - dy) * .1) + (it.last.right === right ? 0 : 6);
    if (c < most && it.bar?.(box)) c += 2500; if (c >= most) return null;
    if (ink) { const m = ink.mean(box, 1); c += (2400 * ink.mean(box, 3) + 110 * Math.min(1, m / .008)) * veil; /* also one thin line behind the text is too much */ const own = ink.id?.[ink.at(t.x, t.y)], n = Math.ceil(len / ink.cell); for (let q = 1; q <= n; q++) { const j = ink.at(t.x + dx * q / n, t.y + dy * q / n); if (j < 0) continue; const o = ink.id?.[j]; c += ink.v[j] * (own && o === own ? .8 : 3.6) + (o && o !== own && ink.named?.[o] ? 5 : 0) + (ink.word?.[j] ? 60 : 0); } } // a line across another named part seems to name that part
    if (c >= most) return null;
    for (const o of items) if (o !== it && o.way?.some((p, k) => k && cross(t, e, o.way[k - 1], p))) c += 60; // a line over a cable that has its own name seems to name that cable
    for (const o of all) if (o.i !== i) { if (hits(box, { x: o.x - 5, y: o.y - 5, w: 10, h: 10 }, 3, 2)) c += 160; else if (near(o, t, e, 7)) c += 70; }
    return { i, row: it.row, t, e, s, box, right, own: c, x0: Math.min(t.x, box.x), x1: Math.max(t.x, box.x + box.w), y0: Math.min(t.y, box.y), y1: Math.max(t.y, box.y + box.h) };
  }
  /** Trouble between two labels. */
  function pair(a, b) {
    let c = 0; if (a.right === b.right && Math.abs(a.e.y - b.e.y) < 120) { const d = Math.abs(a.s.x - b.s.x); c += d < 1 ? -7 : d < 24 ? 7 : 0; } // the same edge looks calm, nearly the same edge does not
    if (a.x0 > b.x1 + 16 || b.x0 > a.x1 + 16 || a.y0 > b.y1 + 16 || b.y0 > a.y1 + 16) return c;
    if (a.row != null && a.row === b.row ? hits(a.box, b.box, 4, 0) : hits(a.box, b.box, 10, 5)) c += 1500; else if (hits(a.box, b.box, 14, 10)) c += 14;
    if (cross(a.t, a.e, b.t, b.e) || cross(a.t, a.e, b.e, b.s) || cross(a.e, a.s, b.t, b.e)) c += 420; else if (near(a.e, b.t, b.e, 8) || near(b.e, a.t, a.e, 8) || near(a.t, b.t, b.e, 8) || near(b.t, a.t, a.e, 8)) c += 45;
    if (through(a.t, a.e, b.box, 4) || through(b.t, b.e, a.box, 4)) c += 700; return c;
  }
  const pool = items.map((it, i) => { const best = new Map(); it.targets.forEach((t, k) => { for (let a = 0; a < TURNS; a++) { const A = a * 2 * Math.PI / TURNS, cx = Math.cos(A), sy = Math.sin(A); for (const r of REACH) if (r >= least) for (const right of Math.abs(cx) < .3 ? [true, false] : [cx > 0]) { const key = `${a}${right}`, l = best.get(key) || [], c = make(i, t, t.x + cx * r, t.y + sy * r, right, l.length > 2 ? l[2].own : Infinity); if (!c) continue; c.k = k; l.push(c); if (l.length > 2) { l.sort((p, q) => p.own - q.own); if (l.length > 3) l.length = 3; } best.set(key, l); } } }); if (it.spot) { const t = it.spot, box = { x: t.x - it.w / 2, y: t.y - it.h / 2, w: it.w, h: it.h }; best.set('flat', [{ i, row: it.row, t, e: t, s: t, box, right: true, flat: true, own: -20, x0: box.x, x1: box.x + box.w, y0: box.y, y1: box.y + box.h }]); } return [...best.values()].flat().sort((p, q) => p.own - q.own).slice(0, 60); });
  // A row: try each offset for all its labels at once. When the parts lie closer together than lines of text, the labels spread like a fan, in the order of the parts.
  const rows = new Map(); items.forEach((it, i) => { if (it.row != null) rows.set(it.row, [...(rows.get(it.row) || []), i]); });
  for (const list of rows.values()) if (list.length > 2) { let best, low = 900; const Y = i => items[i].targets[0].y, order = [...list].sort((a, b) => Y(a) - Y(b)), X = i => items[i].targets[0].x, wide = Math.max(...order.map(i => items[i].w)) + 4, push = order.map(() => 0); for (let k = 1; k < order.length; k++) push[k] = push[k - 1] + (Math.abs(X(order[k]) - X(order[k - 1])) > wide ? 0 : Math.max(0, items[order[0]].h + 3 - (Y(order[k]) - Y(order[k - 1])))); /* how far each label must move away from the one before it */ const mid = push.at(-1) / 2; for (const more of push.at(-1) ? [0, 1] : [0]) for (let a = 0; a < TURNS; a++) { const A = a * 2 * Math.PI / TURNS, cx = Math.cos(A), sy = Math.sin(A); for (const r of REACH.slice(0, 9)) for (const right of Math.abs(cx) < .3 ? [true, false] : [cx > 0]) { const set = list.map(i => { const t = items[i].targets[0]; return make(i, t, t.x + cx * r, t.y + sy * r + (push[order.indexOf(i)] - mid) * more, right); }); let s = set.reduce((m, c) => m + c.own, 0); for (let i = 1; i < set.length; i++) for (let j = 0; j < i; j++) s += pair(set[i], set[j]); if (s / list.length < low && set.every(c => c.own < 420)) /* a row that has no clean place for one of its labels is no row */ { low = s / list.length; best = set; } } } best?.forEach(c => { c.firm = true; pool[c.i] = [c]; }); }
  const trouble = (c, set, i, low = Infinity) => { let s = c.own; for (let j = 0; j < N; j++) if (j !== i && set[j]) { s += pair(c, set[j]); if (s - 7 * (N - j) > low) return Infinity; } return s; }; // low: the sum to beat
  const total = set => { let s = 0; for (let i = 0; i < N; i++) { s += set[i].own; for (let j = 0; j < i; j++) s += pair(set[i], set[j]); } return s; };
  const settle = set => { for (let round = 0, moved = true; moved && round < 12; round++) { moved = false; for (let i = 0; i < N; i++) { let best = set[i], low = trouble(best, set, i) - .01; for (const c of pool[i]) { if (c.own - 8 * N > low) break; const s = trouble(c, set, i, low); if (s < low) { low = s; best = c; } } if (best !== set[i]) { set[i] = best; moved = true; } } } return set; };
  /** Two labels in each other's way move together. */
  const swap = set => { let moved = false; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) if (pair(set[i], set[j]) > 100) { const a = set[i], b = set[j], rest = set.map((c, k) => (k === i || k === j ? null : c)); let low = trouble(a, rest, i) + trouble(b, rest, j) + pair(a, b) - .01, best; const others = pool[j].slice(0, 30).map(q => [q, trouble(q, rest, j)]); for (const p of pool[i].slice(0, 30)) { const s = trouble(p, rest, i); if (s > low) continue; for (const [q, own] of others) { const z = s + own + pair(p, q); if (z < low) { low = z; best = [p, q]; } } } if (best) { [set[i], set[j]] = best; moved = true; } } return moved; };
  let win, low = Infinity; const order = items.map((_, i) => i);
  for (const ord of [[...order].sort((a, b) => (pool[b][0]?.own ?? 0) - (pool[a][0]?.own ?? 0)), [...order].sort((a, b) => items[a].targets[0].y - items[b].targets[0].y), [...order].sort((a, b) => items[b].targets[0].x - items[a].targets[0].x)]) {
    const set = []; for (const i of ord) { let best, m = Infinity; for (const c of pool[i]) { const s = trouble(c, set, i, m); if (s < m) { m = s; best = c; } } set[i] = best; } settle(set); for (let k = 0; k < 3 && swap(set); k++) settle(set); const s = total(set); if (s < low) { low = s; win = set; }
  }
  if (!win) return [];
  // Last touch: small steps, and labels of one side try the edge of their neighbors.
  for (let round = 0; round < 6; round++) { let moved = false; for (let i = 0; i < N; i++) { const c = win[i], tries = []; if (c.firm || c.flat) continue; for (const d of [-12, -6, -3, 3, 6, 12]) tries.push([c.e.x + d, c.e.y], [c.e.x, c.e.y + d]); for (let j = 0; j < N; j++) if (j !== i && win[j].right === c.right && Math.abs(win[j].e.x - c.e.x) < 60) tries.push([win[j].e.x, c.e.y], [win[j].e.x, c.e.y - 8], [win[j].e.x, c.e.y + 8]); let best = c, m = trouble(c, win, i) - .05; for (const [x, y] of tries) { const q = make(i, c.t, x, y, c.right), s = trouble(q, win, i); if (s < m) { m = s; best = q; } } if (best !== c) { win[i] = best; moved = true; } } if (!moved) break; }
  return win.map((c, i) => ({ ...c, cost: trouble(c, win, i) }));
}
/** What is wrong with a set of places: the numbers that a check compares. */
export function faults(set, ink) {
  const f = { labels: set.length, overlaps: 0, crossings: 0, struck: 0, onInk: 0, length: 0 };
  set.forEach((a, i) => { f.length += Math.hypot(a.e.x - a.t.x, a.e.y - a.t.y) / set.length; if (ink && ink.mean(a.box) > .06) f.onInk++; for (let j = 0; j < i; j++) { const b = set[j]; if (hits(a.box, b.box, 0, 0)) f.overlaps++; if (cross(a.t, a.e, b.t, b.e)) f.crossings++; if (through(a.t, a.e, b.box) || through(b.t, b.e, a.box)) f.struck++; } });
  f.length = Math.round(f.length); return f;
}
