// A smaller square of a place, with its own middle. No dependency, so the tests can use it.
/** Cut a ring [x, z, ...] at the edges of a square with half its width h. */
export function cutRing(p, h) {
  let r = []; for (let i = 0; i < p.length; i += 2) r.push([p[i], p[i + 1]]);
  for (const [k, sgn] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const out = []; r.forEach((a, i) => { const b = r[(i + 1) % r.length], da = h - a[k] * sgn, db = h - b[k] * sgn; if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[k] = h * sgn; out.push(q); } }); r = out; if (!r.length) break; }
  return r.flat();
}
/** site and elev: a file of data/places and its heights. x, z: the wanted middle, wide: the wanted width in meters. The square ends on points of the grid.
 *  Answers { site, elev, part }. part: the place of the square on the photo, from 0 to 1: [left, top, width, height]. */
export function crop(site, elev, x, z, wide) {
  const { nx, step } = site.grid, [W, D] = site.size, n = Math.round(wide / step / 2) * 2, size = n * step, i0 = Math.round((x + W / 2) / step - n / 2), j0 = Math.round((z + D / 2) / step - n / 2), cx = i0 * step + size / 2 - W / 2, cz = j0 * step + size / 2 - D / 2, h = size / 2, to = p => p.map((v, i) => v - (i % 2 ? cz : cx)), inside = (a, b) => Math.abs(a) <= h && Math.abs(b) <= h;
  const cells = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) cells.push(elev[(j + j0) * nx + i + i0]);
  const roads = site.roads.flatMap(r => { const p = to(r.p), runs = [[]]; for (let i = 0; i < p.length; i += 2) if (inside(p[i], p[i + 1])) runs.at(-1).push(p[i], p[i + 1]); else if (runs.at(-1).length) runs.push([]); return runs.filter(q => q.length > 3).map(q => ({ ...r, p: q })); });
  return { elev: Float32Array.from(cells), part: [i0 * step / W, j0 * step / D, size / W, size / D], middle: [cx, cz], site: { ...site, size: [size, size], features: [], lines: [], campus: undefined, roads, land: site.land.map(l => cutRing(to(l.p || l), h)).filter(p => p.length > 5), buildings: site.buildings.map(b => ({ ...b, p: to(b.p), ...(b.i && { i: b.i.map(to) }) })).filter(b => b.p.every((v, i) => Math.abs(v) <= h)), grid: { ...site.grid, nx: n + 1, nz: n + 1, min: Math.min(...cells), max: Math.max(...cells) } } };
}
