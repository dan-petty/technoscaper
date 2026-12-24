// Lines on the globe. A route is flat [lon, lat, ...] in degrees; a longitude can pass 180. No dependency, so the tests can use it.
const RAD = Math.PI / 180;
export const unit = (lon, lat) => { const c = Math.cos(lat * RAD); return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]; };
const angle = (a, b) => 2 * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2)), size = (v, r) => { const l = r / Math.hypot(...v); return v.map(x => x * l); }, mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/** Is a place on land? rings: flat closed outlines. The edges are sorted into bands of one degree of latitude, so a question is cheap. */
export function landmass(rings) {
  const bands = Array.from({ length: 180 }, () => []), band = lat => Math.max(0, Math.min(179, Math.floor(lat + 90)));
  for (const r of rings) for (let i = 0; i + 3 < r.length; i += 2) { const [x, y, u, v] = [r[i], r[i + 1], r[i + 2], r[i + 3]]; if (y !== v) for (let b = band(Math.min(y, v)); b <= band(Math.max(y, v)); b++) bands[b].push([x, y, u, v]); }
  return (lon, lat) => { const at = ((lon + 180) % 360 + 360) % 360 - 180; let inside = false; for (const [x, y, u, v] of bands[band(lat)]) if (y > lat !== v > lat && at < (u - x) * (lat - y) / (v - y) + x) inside = !inside; return inside; };
}
/** A route as points in space, without a gap: at the level sea over water and land over land, with a step straight up or down at the coast. */
export function drape(route, onLand, { sea = 1.004, land = 1.014, step = .3 } = {}) {
  const ask = v => onLand(Math.atan2(v[0], v[2]) / RAD, Math.asin(Math.max(-1, Math.min(1, v[1] / Math.hypot(...v)))) / RAD), out = []; let last, dry;
  for (let i = 0; i < route.length; i += 2) {
    const b = unit(route[i], route[i + 1]); if (!last) { last = b; dry = ask(b); out.push(size(b, dry ? land : sea)); continue; }
    const a = last, n = Math.max(1, Math.ceil(angle(a, b) / (step * RAD)));
    for (let k = 1; k <= n; k++) {
      const wet = !ask(mix(a, b, k / n)); if (wet === dry) { let lo = (k - 1) / n, hi = k / n; for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2; if (ask(mix(a, b, m)) === dry) lo = m; else hi = m; } const at = mix(a, b, hi); out.push(size(at, dry ? land : sea)); dry = !dry; out.push(size(at, dry ? land : sea)); }
      if (k === n || k % Math.round(2 / step) === 0) out.push(size(mix(a, b, k / n), dry ? land : sea)); // a chord of two degrees stays above the ground
    }
    last = b;
  }
  return out;
}
