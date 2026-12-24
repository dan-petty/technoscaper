// Geometry from the site file: a thin land sheet with a true coastline, the sea, the seabed block and the city.
// Scene units: 1 = 100 m. Heights are multiplied by `lift`, so that low relief stays readable.
/** Is a point inside the outline of a building? All in metres. */
export const holds = (b, x, z) => { let c = false; const p = b.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
export function terrain(kit, site, { lift = 2, map } = {}) {
  const { T, KIND, mesh, mergeGeometries } = kit, { nx, nz, step, elev } = site.grid, U = .01, W = site.size[0] * U / 2, D = site.size[1] * U / 2, S = step * U;
  const cell = (i, j) => elev[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  /** Height in scene units at scene x, z. */
  const height = (x, z) => { const u = (x + W) / S, v = (z + D) / S, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return ((cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b) * U * lift; };
  const land = (x, z) => Math.max(.04, height(x, z)), bed = (x, z) => Math.min(-.06, height(x, z));
  const geo = (pos, nor) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return g; };
  const normal = (f, x, z) => { const e = S, dx = f(x + e, z) - f(x - e, z), dz = f(x, z + e) - f(x, z - e), l = Math.hypot(dx, 2 * e, dz); return [-dx / l, 2 * e / l, -dz / l]; };
  const rings = site.land.map(l => l.p || l).map(r => { const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i] * U, r[i + 1] * U]); const a = p[0], b = p.at(-1); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) p.pop(); return p; }).filter(p => p.length > 2);
  const clip = (poly, x0, x1, z0, z1) => { for (const [k, lim, sgn] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = (a[k] - lim) * sgn >= 0, ib = (b[k] - lim) * sgn >= 0; if (ia) out.push(a); if (ia !== ib) { const t = (lim - a[k]) / (b[k] - a[k]), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[k] = lim; out.push(q); } } poly = out; if (!poly.length) break; } return poly; };
  /** Land triangles as [x, z] triples. A ring is cut into strips and then cells, which keeps the clipping fast. */
  let tris; const cover = () => { if (tris) return tris; tris = []; for (const ring of rings) for (let j = 0; j < nz - 1; j++) { const z0 = -D + j * S, strip = clip(ring, -W, W, z0, z0 + S); if (strip.length < 3) continue; const xs = strip.map(p => p[0]), a = Math.max(0, Math.floor((Math.min(...xs) + W) / S)), b = Math.min(nx - 2, Math.floor((Math.max(...xs) + W) / S)); for (let i = a; i <= b; i++) { const c = clip(strip, -W + i * S, -W + (i + 1) * S, z0, z0 + S); if (c.length < 3) continue; const v = c.map(p => new T.Vector2(p[0], p[1])); let area = T.ShapeUtils.area(v); if (Math.abs(area) < 1e-7) continue; for (const f of T.ShapeUtils.triangulateShape(v, [])) tris.push(f.map(k => c[k])); } } return tris; };
  const inside = (x, z) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const facet = (a, b, c, up) => { const n = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return (n < 0) === up ? [a, b, c] : [a, c, b]; };
  const border = p => Math.abs(p[0]) > W - 1e-4 || Math.abs(p[1]) > D - 1e-4, sameSide = (a, b) => (Math.abs(a[0]) > W - 1e-4 && Math.abs(a[0] - b[0]) < 1e-4) || (Math.abs(a[1]) > D - 1e-4 && Math.abs(a[1] - b[1]) < 1e-4);
  /** Land as a sheet: top, quay walls along the coast, and black cut faces on the four sides of the slab. */
  function sheet(top, thick, hint = {}) {
    const pos = [], nor = [], wall = [], cut = []; for (const t of cover()) for (const p of facet(...t, true)) { pos.push(p[0], top(p[0], p[1]), p[1]); nor.push(...normal(top, p[0], p[1])); }
    const quad = (out, a, b) => { const ya = top(...a), yb = top(...b); out.push(a[0], ya, a[1], a[0], ya - thick, a[1], b[0], yb - thick, b[1], a[0], ya, a[1], b[0], yb - thick, b[1], b[0], yb, b[1]); };
    for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / S)), edge = sameSide(a, b); if (Math.max(Math.abs(a[0]), Math.abs(b[0])) > W + .01 || Math.max(Math.abs(a[1]), Math.abs(b[1])) > D + .01) return; for (let k = 0; k < n; k++) { const p = q => [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]; quad(edge ? cut : wall, p(k), p(k + 1)); } });
    const parts = [mesh(geo(pos, nor), { kind: KIND.ground, tone: .85, map, ...hint })]; if (wall.length) parts.push(mesh(geo(wall), { kind: KIND.solid, tone: .6, plain: true })); if (cut.length) parts.push(mesh(geo(cut), { kind: KIND.cut, tone: 0 })); return kit.group(parts);
  }
  /** A block with a relief top (function of x, z) and flat bottom: cut faces on four sides. */
  function block(top, bottom, hint = {}) {
    const g = new T.PlaneGeometry(2 * W, 2 * D, nx - 1, nz - 1).rotateX(-Math.PI / 2), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, top(x, z)); n.setXYZ(i, ...normal(top, x, z)); }
    const cut = [], side = (a, b, N) => { for (let k = 0; k < N; k++) { const q = t => [a[0] + (b[0] - a[0]) * t / N, a[1] + (b[1] - a[1]) * t / N], u = q(k), v = q(k + 1), yu = top(...u), yv = top(...v); cut.push(u[0], yu, u[1], u[0], bottom, u[1], v[0], bottom, v[1], u[0], yu, u[1], v[0], bottom, v[1], v[0], yv, v[1]); } };
    side([-W, D], [W, D], nx - 1); side([W, D], [W, -D], nz - 1); side([W, -D], [-W, -D], nx - 1); side([-W, -D], [-W, D], nz - 1);
    return kit.group(mesh(g, { kind: KIND.ground, tone: .7, ...hint }), mesh(geo(cut), { kind: KIND.cut, tone: 0 }));
  }
  /** The height of the roof of a building. */
  const roof = b => { let y = -Infinity; for (let i = 0; i < b.p.length; i += 2) y = Math.max(y, land(b.p[i] * U, b.p[i + 1] * U)); return y + b.h * U * lift; };
  /** Buildings as one mesh; each has its own id, so the styles draw a line between neighbours. */
  function city(list = site.buildings, hint = {}) {
    const pos = [], nor = [], ids = []; list.forEach((b, k) => {
      let p = []; for (let i = 0; i < b.p.length; i += 2) p.push(new T.Vector2(b.p[i] * U, b.p[i + 1] * U)); if (p.length > 3 && p[0].distanceTo(p.at(-1)) < 1e-5) p.pop(); if (p.length < 3) return; if (T.ShapeUtils.area(p) > 0) p.reverse(); if (p.some(v => Math.abs(v.x) > W || Math.abs(v.y) > D)) return;
      const yards = (b.i || []).map(r => { const q = []; for (let i = 0; i < r.length; i += 2) q.push(new T.Vector2(r[i] * U, r[i + 1] * U)); if (q[0].distanceTo(q.at(-1)) < 1e-5) q.pop(); if (T.ShapeUtils.area(q) < 0) q.reverse(); return q; }), all = [p, ...yards].flat();
      const hs = p.map(v => land(v.x, v.y)), y0 = Math.min(...hs) - .05, y1 = Math.max(...hs) + b.h * U * lift, put = (v, y, n) => { pos.push(v.x, y, v.y); nor.push(...n); ids.push(k); };
      for (const f of T.ShapeUtils.triangulateShape(p, yards)) { const [a, c, d] = f.map(i => all[i]), s = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x); for (const v of s < 0 ? [a, c, d] : [a, d, c]) put(v, y1, [0, 1, 0]); }
      for (const r of [p, ...yards]) r.forEach((a, i) => { const c = r[(i + 1) % r.length], l = Math.hypot(c.x - a.x, c.y - a.y) || 1, m = [(c.y - a.y) / l, 0, -(c.x - a.x) / l]; for (const [v, y] of [[a, y0], [a, y1], [c, y1], [a, y0], [c, y1], [c, y0]]) put(v, y, m); });
    });
    const g = geo(pos, nor); g.setAttribute('aId', new T.Float32BufferAttribute(ids, 1)); return mesh(g, { tone: .92, idSpan: list.length, map, ...hint });
  }
  /** A flat [x, z, ...] line in metres to points that lie on a surface. */
  const drape = (flat, on = land, up = .03) => { const out = []; for (let i = 0; i + 3 < flat.length; i += 2) { const a = [flat[i] * U, flat[i + 1] * U], b = [flat[i + 2] * U, flat[i + 3] * U], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (S * 2))); for (let k = out.length ? 1 : 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; out.push([x, on(x, z) + up, z]); } } return out; };
  return { roof, holds, W, D, U, lift, height, land, bed, inside, sheet, block, city, drape, mergeGeometries };
}
