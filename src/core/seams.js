// Assembly lines. A line leaves a part at the place where it touched its neighbor, and ends on that neighbor where it is now.
// A part that touches nothing gets a line to the first body in its way. A line that would end in the air is not drawn.
import * as T from 'three';
import { once } from './once.js';
const AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** All triangles of a part at its place in the assembled model: { tri: corner coordinates, lo, hi }. */
function body(p) {
  const out = [], M = new T.Matrix4(), I = new T.Matrix4(), v = new T.Vector3(); p.holder.updateMatrixWorld(true); const inv = p.holder.matrixWorld.clone().invert(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  p.node.traverse(m => { if (!m.isMesh || m.isLinks) return; const { position: q } = m.geometry.attributes, ix = m.geometry.index, n = ix ? ix.count : q.count;
    for (let c = 0; c < (m.isInstancedMesh ? m.count : 1); c++) { M.multiplyMatrices(inv, m.matrixWorld); if (m.isInstancedMesh) { m.getMatrixAt(c, I); M.multiply(I); } for (let i = 0; i < n; i++) { v.fromBufferAttribute(q, ix ? ix.getX(i) : i).applyMatrix4(M); [v.x, v.y, v.z].forEach((a, k) => { a += p.at[k]; out.push(a); lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a); }); } } });
  return { tri: Float32Array.from(out), lo, hi };
}
/** Distance along a ray (o, d) to the first triangle of a body, or Infinity. */
function hit({ tri: t, lo, hi }, o, d, max = Infinity) {
  let a = 0, b = max; for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < lo[k] || o[k] > hi[k]) return Infinity; continue; } const p = (lo[k] - o[k]) / d[k], q = (hi[k] - o[k]) / d[k]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a > b + 1e-6) return Infinity;
  const [ox, oy, oz] = o, [dx, dy, dz] = d; let best = Infinity;
  for (let i = 0; i < t.length; i += 9) {
    const ax = t[i], ay = t[i + 1], az = t[i + 2], ux = t[i + 3] - ax, uy = t[i + 4] - ay, uz = t[i + 5] - az, vx = t[i + 6] - ax, vy = t[i + 7] - ay, vz = t[i + 8] - az, px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz; if (det > -1e-14 && det < 1e-14) continue;
    const f = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, w = f * (dx * qx + dy * qy + dz * qz); if (w < 0 || u + w > 1) continue; const s = f * (vx * qx + vy * qy + vz * qz); if (s > 0 && s < best) best = s;
  }
  return best <= max ? best : Infinity;
}
/** Height of the surface of an object above one point of its own ground, or 0. */
export function crown(node, x = 0, z = 0) { const b = body({ node, holder: node.parent || node, at: [0, 0, 0] }), d = hit(b, [x, b.hi[1] + 1, z], [0, -1, 0]); return Number.isFinite(d) ? b.hi[1] + 1 - d : 0; }
/** The way of a part at step t (0..1): offsets from its assembled place, the last one is where it is now. */
export function way(path, t) { const all = [[0, 0, 0], ...path], len = path.map((q, i) => dist(q, all[i])); let d = len.reduce((a, b) => a + b, 0) * t; const out = [all[0]]; for (let i = 0; i < len.length && d > 1e-9; i++) { const k = Math.min(1, d / len[i]); out.push(add(all[i], add(path[i], all[i], -1), k)); d -= len[i]; } return out; }
/** Where a part is at step t: its own way starts at the part that it sits on. */
export const place = (p, t) => { const o = way(p.path, t).at(-1); return p.base ? add(place(p.base, t), o) : o; };
/** The rest of a way after a point on it, or null when the point is not on the way. */
export function after(points, p, slack) { for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i], l = dist(a, b), k = l ? dot(add(p, a, -1), add(b, a, -1)) / (l * l) : 0; if (k > -1e-6 && k < 1 + 1e-6 && dist(add(a, add(b, a, -1), k), p) < slack) return [p, ...points.slice(i)]; } return null; }

/** True when two parts move along one straight line, away from each other: then the line between them is straight as well. The part that moves less counts as the neighbor. */
const apart = (p, q, e) => { if (p.path.length !== 1 || q.path.length !== 1) return false; const [a] = p.path, [b] = q.path, l = Math.hypot(...a), m = Math.hypot(...b), r = add(a, b, -1); return Math.abs(Math.abs(dot(a, b)) - l * m) < l * m * 1e-6 && (l > m || l === m && p.n > q.n) && dot(r, e) <= 1e-9; };
/** Find the joints of a model once. parts: [{ at, path, node, holder, base }]. base: the part that this one sits on. Returns the function t -> lines. */
export function seams(parts) {
  const all = parts.map(body), solid = all.map(b => b.tri.length > 0), size = Math.max(...AXES.map((_, k) => Math.max(...all.filter((_, i) => solid[i]).map(b => b.hi[k])) - Math.min(...all.filter((_, i) => solid[i]).map(b => b.lo[k])))), near = size * .02, slack = size * .004;
  const joint = parts.map((p, i) => {
    if (!p.path.length || !solid[i]) return null; const me = all[i], first = p.path[0], l = Math.hypot(...first), d = first.map(v => -v / l), full = way(p.path, 1); let still = false;
    /** Points on the side of the part that looks along e, on its own surface. */
    const spots = e => { const k = e.findIndex(v => Math.abs(v) > .7), [a, b] = [0, 1, 2].filter(v => v !== k), mid = v => (me.lo[v] + me.hi[v]) / 2, half = v => (me.hi[v] - me.lo[v]) / 2, wide = Math.min(half(a), half(b)) * 2 > size * .22, corners = [[-.94, .94], [.94, -.94], [-.94, -.94], [.94, .94]], own = [p.at[a], p.at[b]].every((v, j) => Math.abs(v - mid([a, b][j])) <= half([a, b][j])) ? [[(p.at[a] - mid(a)) / (half(a) || 1), (p.at[b] - mid(b)) / (half(b) || 1)]] : [], order = [...(wide ? corners : []), ...own, [0, 0], ...(wide ? [] : corners), [-.94, 0], [0, -.94], [.94, 0], [0, .94], [-.5, .5], [.5, -.5], [-.5, -.5], [.5, .5]];
      return order.map(([u, v]) => { const o = [0, 0, 0]; o[a] = mid(a) + u * half(a); o[b] = mid(b) + v * half(b); o[k] = e[k] > 0 ? me.hi[k] : me.lo[k]; const s = hit(me, add(o, e, near), e.map(q => -q)); if (s < near * 3) return add(o, e, near - s); let q = null, low = Infinity; for (let n = 0; n < me.tri.length; n += 3) { const c = [me.tri[n], me.tri[n + 1], me.tri[n + 2]]; if (Math.abs(c[k] - o[k]) < slack && dist(c, o) < low) { low = dist(c, o); q = c; } } if (q) for (const v of [a, b]) q[v] += (mid(v) - q[v]) * .02; return q; }).filter(Boolean); }; // a foot or a leg instead of a full side
    const sides = [d, [0, -1, 0], ...AXES.flatMap(a => [a.map(v => -v), a])].filter((e, j, s) => Math.max(...e.map(Math.abs)) > .7 && s.findIndex(q => dist(q, e) < .1) === j);
    for (const e of sides) for (const A of spots(e)) { let best = Infinity, to = -1; for (let j = 0; j < parts.length; j++) { if (j === i || !solid[j]) continue; if (p.base ? parts[j].name !== p.on : parts[j].base) continue; const s = hit(all[j], add(A, e, -near), e, near * 2.2); if (Math.abs(s - near) >= best) continue; const o = place(parts[j], 1); if (!p.base && dist(o, full.at(-1)) < slack) { still = true; continue; } if (p.base || after(full, o, slack) || apart(p, parts[j], e)) { best = Math.abs(s - near); to = j; } } if (to >= 0) return { from: A, to, gap: 0, e }; } // the closest neighbor is the one that it sits on
    if (still) return null; // it moves together with its neighbor
    for (const A of spots(d)) { let best = Infinity, to = -1; parts.forEach((q, j) => { if (j === i || !solid[j] || q.path.length && q !== p.base) return; const s = hit(all[j], A, d, size * .7); if (s < best) { best = s; to = j; } }); if (to >= 0) return { from: A, to, gap: best, e: d }; }
    return null;
  });
  const lines = t => { const out = new Map(); joint.forEach((j, i) => { if (!j) return; const go = way(parts[i].path, t), on = place(parts[j.to], t), rest = parts[i].base ? go.map(o => add(on, o)) : after(go, on, slack) || (apart(parts[i], parts[j.to], j.e) ? [on, go.at(-1)] : null); if (!rest || rest.length < 2 || dist(rest[0], rest.at(-1)) < slack) return; const line = rest.map(o => add(j.from, o)); line[0] = add(line[0], j.e, j.gap); const key = [...line[0], ...add(line[1], line[0], -1).map(v => Math.sign(Math.round(v / slack)))].map(v => v.toFixed(3)).join(), old = out.get(key); if (!old || line.length > old.length || dist(line[0], line.at(-1)) > dist(old[0], old.at(-1))) out.set(key, line); }); return once([...out.values()], slack); }; lines.joint = joint; return lines;
}
