// The way of a cable through a diagram with raised slabs: straight where it can be, and at a height where no slab covers it.
const STEP = .12, DROP = .5; // DROP: a cable that arrives from above comes down this far before its end, so that the arrow lies flat
/** The viewer looks from above and from one corner, equally steep along all three axes. So a slab that is d higher covers what lies d behind it. thick: height of the side of a slab. from: the corner of the viewer, [1, 1] is the front right. */
export const covers = (a, x, z, y, thick, [u, v] = [1, 1]) => [0, thick / 2, thick].some(t => { const d = a.top - t - y, X = x + d * u, Z = z + d * v; return d > .01 && X > a.x0 + .01 && X < a.x1 - .01 && Z > a.z0 + .01 && Z < a.z1 - .01; });
const along = pts => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP)); return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
/** The lowest height from floor up at which no slab covers a piece of a cable. slabs: [{ x0, z0, x1, z1, top }]. */
export function height(pts, floor, slabs, thick, from) {
  const all = along(pts); let y = floor;
  for (let k = 0; k <= slabs.length; k++) { let up = Infinity; for (const a of slabs) if (a.top > y + .01 && a.top < up && all.some(([x, z]) => covers(a, x, z, y, thick, from))) up = a.top; if (up === Infinity) return y; y = up; }
  return y;
}
const size = pts => pts.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0);
/** The line of one cable: [[x, y, z], ...]. runs: [{ line: [[x, z, bump], ...], y, floor }], start and end: the heights of the two boxes. Changes of height are upright. */
export function trace(runs, start, end) {
  const out = [], add = (x, y, z) => { const o = out.at(-1); if (!o || Math.hypot(o[0] - x, o[1] - y, o[2] - z) > 1e-4) out.push([x, y, z]); }; if (!runs.length) return out;
  const [x0, z0] = runs[0].line[0]; add(x0, start, z0);
  runs.forEach((r, i) => {
    let { line } = r; if (i < runs.length - 1 || Math.abs(r.y - end) < 1e-3) { for (const [x, z, h = 0] of line) add(x, r.y + h, z); return; }
    let left = Math.min(DROP, size(line)); const tail = [line.at(-1)]; line = line.slice(); // the last piece comes down in front of the arrow
    while (line.length > 1) { const b = line.at(-1), a = line.at(-2), n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n >= left - 1e-9) { const t = n ? left / n : 0, q = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, 0]; line[line.length - 1] = q; tail.unshift(q); break; } left -= n; line.pop(); tail.unshift(line.at(-1)); }
    for (const [x, z, h = 0] of line) add(x, r.y + h, z); for (const [x, z] of tail) add(x, end, z);
  });
  return out;
}
/** Take out steps that are too small to mean anything, and points on a straight line. */
export function straight(path, least = .17) {
  const p = path.map(q => [...q]); for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = p.slice(i - 1, i + 3), k = Math.abs(b[0] - c[0]) > Math.abs(b[1] - c[1]) ? 0 : 1, step = c[k] - b[k]; if (Math.abs(step) >= least || Math.abs(a[k] - b[k]) > 1e-6 || Math.abs(c[k] - d[k]) > 1e-6) continue; // k: the axis of the step
    const first = i === 1 || (i + 2 < p.length - 1 && Math.abs(a[1 - k] - b[1 - k]) < Math.abs(c[1 - k] - d[1 - k])); if (first) a[k] = b[k] = c[k]; else c[k] = d[k] = b[k];
  }
  return p.filter((q, i) => { const a = p[i - 1], c = p[i + 1]; if (!a) return true; if (Math.hypot(q[0] - a[0], q[1] - a[1]) < 1e-6) return false; return !c || Math.abs((q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0])) > 1e-9; });
}
/** A tag that a model hides moves to the other side of its cable, when there is room. spot: { x, z, w, h }, tall: [{ x, z }] boxes with models, size: their footprint, path: the cable, others: what is in the way as { x, z, w, h }. */
export function beside(spot, tall, size, path, others) {
  const hides = s => tall.some(n => [.1, .5, .9].some(i => [.2, .8].some(j => covers({ x0: n.x - size * .36, x1: n.x + size * .36, z0: n.z - size * .36, z1: n.z + size * .36, top: 1.1 }, s.x + s.w * i, s.z + s.h * j, 0, 1.1)))); if (!hides(spot)) return spot;
  const X = spot.x + spot.w / 2, Z = spot.z + spot.h / 2, line = path.slice(1).map((b, i) => [path[i], b]).filter(([a, b]) => (Math.abs(a[0] - b[0]) < 1e-6 ? Z > Math.min(a[1], b[1]) && Z < Math.max(a[1], b[1]) : X > Math.min(a[0], b[0]) && X < Math.max(a[0], b[0])))[0]; if (!line) return spot;
  const [a, b] = line, other = Math.abs(a[0] - b[0]) < 1e-6 ? { ...spot, x: 2 * a[0] - spot.x - spot.w } : { ...spot, z: 2 * a[1] - spot.z - spot.h }, free = o => other.x > o.x + o.w || other.x + other.w < o.x || other.z > o.z + o.h || other.z + other.h < o.z;
  return hides(other) || !others.every(free) ? spot : other;
}
