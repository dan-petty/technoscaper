// The way of a cable through a diagram with raised slabs: straight where it can be, and at a height where no slab covers it.
const STEP = .12, ROOM = .25, DROP = .5; // DROP: a cable that arrives from above comes down this far before its end, so that the arrow lies flat. ROOM: a line that runs so close to a slab for 1 unit or more looks like its edge
/** The viewer looks from above and from one corner, equally steep along all three axes. So a slab that is d higher covers what lies d behind it: the look goes up from the point, and a part of it is over the slab, between its bottom and its top. thick: height of the side of a slab. from: the corner of the viewer, [1, 1] is the front right. */
export const covers = (a, x, z, y, thick, [u, v] = [1, 1]) => { const p = (a.x0 + .01 - x) / u, q = (a.x1 - .01 - x) / u, r = (a.z0 + .01 - z) / v, s = (a.z1 - .01 - z) / v; return Math.max(.01, a.top - thick - y, Math.min(p, q), Math.min(r, s)) < Math.min(a.top - y, Math.max(p, q), Math.max(r, s)); };
const along = pts => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP)); return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
/** The pieces of a path: it is cut at the borders of the slabs and, in the air, at each corner, because there a cable can go down. over(x, z): the slab at this place, or null. mates: the paths of the cables that are joined with this one.
 * A piece that lies on one of them has soon: such pieces have the same ends, so they go to the same height at once. Returns [{ on, pts, soon }]. */
export function cuts(path, slabs, over, mates = []) {
  const list = [], touch = (p, [a, b]) => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) < 1e-6 && [0, 1].every(k => p[k] > Math.min(a[k], b[k]) - 1e-6 && p[k] < Math.max(a[k], b[k]) + 1e-6), pairs = m => m.slice(1).map((b, i) => [m[i], b]);
  for (const [a, b] of pairs(path)) {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ends = mates.flat().filter(q => touch(q, [a, b])), cut = new Set([0, 1, ...ends.map(q => Math.hypot(q[0] - a[0], q[1] - a[1]) / n)]); if (n < 1e-6) continue;
    for (const r of slabs) for (const [v0, v1, q] of [[a[0], b[0], [r.x0, r.x1]], [a[1], b[1], [r.z0, r.z1]]]) for (const v of q) cut.add((v - v0) / (v1 - v0));
    const ts = [...cut].filter(t => t >= 0 && t <= 1).sort((p, q) => p - q).filter((t, i, l) => !i || t - l[i - 1] > 1e-6), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let j = 1; j < ts.length; j++) { const p = P(ts[j - 1]), q = P(ts[j]), m = P((ts[j - 1] + ts[j]) / 2), on = over(...m), joined = mates.filter(o => pairs(o).some(s => touch(m, s))).length, old = list.at(-1); if (old && old.on === on && old.with === joined && (on || j > 1)) old.pts.push(q); else list.push({ on, pts: [p, q], with: joined, soon: joined > 0 }); }
  }
  return list;
}
/** The lowest height from floor up at which no slab covers a piece of a cable, and at which it does not run along an edge of one. slabs: [{ x0, z0, x1, z1, top }]. */
export function height(pts, floor, slabs, thick, from) {
  const all = along(pts), wide = new Map(slabs.map(a => [a, a.loose ? a : { ...a, x0: a.x0 - ROOM, z0: a.z0 - ROOM, x1: a.x1 + ROOM, z1: a.z1 + ROOM }])), under = (a, y) => all.filter(([x, z]) => covers(a, x, z, y, thick, from)).length; let y = floor;
  for (let k = 0; k <= slabs.length; k++) { let up = Infinity; for (const a of slabs) if (a.top > y + .01 && a.top < up && (under(a, y) || under(wide.get(a), y) > 1 / STEP)) up = a.top; if (up === Infinity) return y; y = up; }
  return y;
}
/** Where the viewer sees a point of height y, given as a point of height 0: he looks along the diagonal of a cube. */
const seen = (pts, y, [u, v]) => pts.map(([x, z]) => [x - y * u, z - y * v]);
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), apart = (p, q) => (p > 1e-6 && q < -1e-6) || (p < -1e-6 && q > 1e-6);
const crossings = (p, q) => { let n = 0; for (let i = 1; i < p.length; i++) for (let j = 1; j < q.length; j++) if (apart(side(p[i - 1], p[i], q[j - 1]), side(p[i - 1], p[i], q[j])) && apart(side(q[j - 1], q[j], p[i - 1]), side(q[j - 1], q[j], p[i]))) n++; return n; };
const size = pts => pts.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0);
/** Cut a line [[x, z, ...], ...] at a distance from its start. */
const split = (line, at) => { const a = [line[0]]; for (let i = 1; i < line.length; i++) { const p = line[i - 1], q = line[i], n = Math.hypot(q[0] - p[0], q[1] - p[1]); if (at < n) { const c = p.map((v, k) => (k < 2 ? v + (q[k] - v) * at / n : 0)); return [[...a, c], [c, ...line.slice(i)]]; } at -= n; a.push(q); } return [a, [line.at(-1)]]; };
/** How far a cable can go at the height y before a slab covers it. */
const free = (pts, y, slabs, thick, from) => { let n = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / STEP)); for (let k = 0; k <= m; k++) if (slabs.some(s => covers(s, a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m, y, thick, from))) return Math.max(0, n + l * k / m - STEP * 1.5); n += l; } return n; };
/**
 * The heights of all cables. cables: [{ start: the height of the first box, pieces: [{ pts, floor, on: the surface below, by: (low, y) => the distance at which the cable must be up, or nothing }] }]. Gives { low, y, wait } for each piece:
 * it goes on at the height that it has (low) for the distance wait, and then it is at y, the lowest height at which it can be seen. So a cable climbs just before the slab that would cover it.
 * Two pieces over the same surface that do not cross in plan must not cross on the screen: if they do, they get one height. The common end of joined cables (soon, see cuts) has one height from the start.
 */
export function heights(cables, slabs, thick, from = [1, 1]) {
  const ends = {}, all = cables.flatMap((c, id) => c.pieces.map((p, k) => ({ ...p, id, k, start: c.start, team: p.soon ? (ends[p.pts.map(q => q.map(v => v.toFixed(3)))] ??= {}) : {}, soon: !!p.soon }))), row = cables.map((_, id) => all.filter(p => p.id === id)), plan = new Map();
  // In the air a cable goes down at the first corner after which nothing covers it any more, and not on the border of its slab. So it never goes down to climb again. falls: where the line comes up to the corner and goes down after it, a step there would look like a spike, so it is a little later.
  const near = ([a, b]) => (b[0] - a[0]) * from[0] + (b[1] - a[1]) * from[1] > 0; for (const p of all.toReversed()) { const next = row[p.id][p.k + 1], last = row[p.id][p.k - 1]; p.falls = last && !p.on && !last.on && near(p.pts) && !near(last.pts.slice(-2)); p.y = height(p.pts, p.on || !next || next.on ? p.floor : Math.max(p.floor, Math.min(p.start, next.y)), slabs, thick, from); }
  let turn = 0; const met = new Map(); all.forEach((p, n) => { p.n = n; });
  /** Work out where a piece climbs and how it looks from the corner of the reader. */
  const run = p => {
    const low = p.k ? row[p.id][p.k - 1].up : p.start; p.low = p.on ? Math.max(low, p.floor) : low; const key = `${p.low} ${p.y} ${p.soon}`; if (p.key === key) return; p.key = key; p.turn = ++turn;
    p.wait = p.soon ? 0 : p.low > p.y - .01 ? (p.falls && p.low > p.y + .01 ? Math.min(.5, size(p.pts) / 2) : 0) : Math.max(0, Math.min(p.by?.(p.low, p.y) ?? Infinity, free(p.pts, p.low, slabs, thick, from)));
    // Nothing covers it up to its end, or up to the place where it comes down to its arrow: then it does not climb at all.
    const stays = p.wait > 0 && p.wait > size(p.pts) - (p.k === row[p.id].length - 1 ? DROP : 1e-6); p.up = stays ? p.low : p.y; if (stays) p.wait = 0;
    const [a, b] = split(p.pts, p.wait), v = (p.view = [...seen(a, p.low, from), ...seen(b, p.up, from)]), x = v.map(q => q[0]), z = v.map(q => q[1]); p.box = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
  };
  /** How often two pieces cross on the screen. It is counted again only when one of them has changed. */
  const cross = (a, b) => { if (a.box[0] > b.box[1] || b.box[0] > a.box[1] || a.box[2] > b.box[3] || b.box[2] > a.box[3]) return 0; const k = a.n * all.length + b.n, was = met.get(k); if (was && was[0] === a.turn && was[1] === b.turn) return was[2]; const n = crossings(a.view, b.view); met.set(k, [a.turn, b.turn, n]); return n; };
  const flat = (a, b) => { const k = `${a.id}.${a.k}/${b.id}.${b.k}`; if (!plan.has(k)) plan.set(k, crossings(a.pts, b.pts)); return plan.get(k); };
  for (let again = true, n = 0; again && n < 40; n++) {
    again = false; all.forEach(run); for (let i = 0; i < all.length && !again; i++) for (let j = i + 1; j < all.length && !again; j++) {
      const a = all[i], b = all[j]; if (a.on !== b.on || a.id === b.id || cross(a, b) <= flat(a, b)) continue;
      if (a.team === b.team) { for (const p of [a, b]) if (p.wait && !p.soon) again = p.soon = true; continue; } // at one height already: climb at once
      const old = b.team, same = all.filter(p => p.team === a.team || p.team === old); let top = Math.max(a.y, b.y); for (const p of same) p.team = a.team;
      for (let last = -1; last !== top;) { last = top; for (const p of same) top = Math.max(top, height(p.pts, top, slabs, thick, from)); } for (const p of same) p.y = top; again = true;
    }
  }
  return row.map(r => r.map(({ low, up, wait }) => ({ low, y: up, wait })));
}
/** The line of one cable: [[x, y, z], ...]. runs: [{ line: [[x, z, bump], ...], y, low, wait }] (see heights), start and end: the heights of the two boxes. Changes of height are upright. */
export function trace(runs, start, end) {
  const out = [], add = (x, y, z) => { const o = out.at(-1); if (!o || Math.hypot(o[0] - x, o[1] - y, o[2] - z) > 1e-4) out.push([x, y, z]); }; if (!runs.length) return out;
  const [x0, z0] = runs[0].line[0]; add(x0, start, z0);
  runs.forEach((r, i) => {
    let { line } = r; if (r.wait > 0) { const [before, after] = split(line, r.wait); for (const [x, z, h = 0] of before) add(x, r.low + h, z); line = after; } if (i < runs.length - 1 || Math.abs(r.y - end) < 1e-3) { for (const [x, z, h = 0] of line) add(x, r.y + h, z); return; }
    let left = Math.min(DROP, size(line)); const tail = [line.at(-1)]; line = line.slice(); // the last piece comes down in front of the arrow
    while (line.length > 1) { const b = line.at(-1), a = line.at(-2), n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n >= left - 1e-9) { const t = n ? left / n : 0, q = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, 0]; line[line.length - 1] = q; tail.unshift(q); break; } left -= n; line.pop(); tail.unshift(line.at(-1)); }
    for (const [x, z, h = 0] of line) add(x, r.y + h, z); for (const [x, z] of tail) add(x, end, z);
  });
  return out;
}
/** Take out steps that are too small to mean anything, and points on a straight line. */
export function straight(path, least = .17) {
  const p = path.map(q => [...q]); for (let i = 1; i < p.length; i++) for (const k of [0, 1]) if (Math.abs(p[i][k] - p[i - 1][k]) < .03) p[i][k] = p[i - 1][k]; // ELK draws a tiny step as a slant
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = p.slice(i - 1, i + 3), k = Math.abs(b[0] - c[0]) > Math.abs(b[1] - c[1]) ? 0 : 1, step = c[k] - b[k]; if (Math.abs(step) >= least || Math.abs(a[k] - b[k]) > 1e-6 || Math.abs(c[k] - d[k]) > 1e-6) continue; // k: the axis of the step
    const first = i === 1 || (i + 2 < p.length - 1 && Math.abs(a[1 - k] - b[1 - k]) < Math.abs(c[1 - k] - d[1 - k])); if (first) a[k] = b[k] = c[k]; else c[k] = d[k] = b[k];
  }
  return p.filter((q, i) => { const a = p[i - 1], c = p[i + 1]; if (!a) return true; if (Math.hypot(q[0] - a[0], q[1] - a[1]) < 1e-6) return false; return !c || Math.abs((q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0])) > 1e-9; });
}
/** Does a model hide a tag that lies at the height y? spot: { x, z, w, h }, tall: [{ x, z, top: the surface below }] boxes with models, size: their footprint. */
export const hidden = (s, y, tall, size, from) => tall.some(n => [.1, .5, .9].some(i => [.2, .8].some(j => covers({ x0: n.x - size * .36, x1: n.x + size * .36, z0: n.z - size * .36, z1: n.z + size * .36, top: (n.top || 0) + 1.1 }, s.x + s.w * i, s.z + s.h * j, y, 1.1, from))));
/** A tag that a model hides moves to the other side of its cable, or along the cable to the nearest place with room. spot: { x, z, w, h }, tall: [{ x, z, top }] boxes with models, top: how much higher than the tag a box stands, size: their footprint, path: the cable, others: what is in the way as { x, z, w, h }. */
export function beside(spot, tall, size, path, others) {
  const hides = s => hidden(s, 0, tall, size);
  if (!hides(spot)) return spot;
  const X = spot.x + spot.w / 2, Z = spot.z + spot.h / 2, line = path.slice(1).map((b, i) => [path[i], b]).filter(([a, b]) => (Math.abs(a[0] - b[0]) < 1e-6 ? Z > Math.min(a[1], b[1]) && Z < Math.max(a[1], b[1]) : X > Math.min(a[0], b[0]) && X < Math.max(a[0], b[0])))[0]; if (!line) return spot;
  const [a, b] = line, k = Math.abs(a[0] - b[0]) < 1e-6 ? 1 : 0, [at, long] = k ? ['z', 'h'] : ['x', 'w'], other = k ? { ...spot, x: 2 * a[0] - spot.x - spot.w } : { ...spot, z: 2 * a[1] - spot.z - spot.h }, low = Math.min(a[k], b[k]) + .1, high = Math.max(a[k], b[k]) - spot[long] - .1, ways = [other]; // k: the axis of the cable
  for (let d = .2; d < high - low; d += .2) for (const s of [spot, other]) for (const v of [s[at] - d, s[at] + d]) if (v >= low && v <= high) ways.push({ ...s, [at]: v });
  return ways.find(s => !hides(s) && others.every(o => s.x > o.x + o.w || s.x + s.w < o.x || s.z > o.z + o.h || s.z + s.h < o.z)) || spot;
}
