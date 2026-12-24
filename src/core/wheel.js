// A mouse wheel, two fingers that slide on a trackpad and two fingers that spread all arrive as the same browser event. Its steps tell them apart.
const MAC = 4.000244140625; // one notch of a mouse wheel in macOS
/** 'pinch', 'mouse' or 'pad'. */
export function source(e) {
  if (e.deltaMode) return 'mouse'; // lines or pages; Firefox says so only when a page reads deltaMode before the steps
  if (e.ctrlKey || e.metaKey) return 'pinch'; // browsers send a pinch as a wheel with the Ctrl key
  const w = Math.abs(e.wheelDeltaY || 0); return !e.deltaX && ((w >= 120 && w % 120 === 0) || Math.abs(Math.abs(e.deltaY) - MAC) < 1e-6) ? 'mouse' : 'pad'; // a wheel moves in whole notches
}
/** The step in css pixels: [x, y]. */
export const step = e => [e.deltaX, e.deltaY].map(v => v * [1, 33, 400][e.deltaMode || 0]);
/** How much closer one step comes. */
export const nearer = (dy, from) => Math.exp(-Math.max(-300, Math.min(300, dy)) * (from === 'pinch' ? .01 : .0014));
/** How a globe of radius 1 must turn, so that the place at u, v (right and up from its middle) is at u * k, v * k when it has grown by 1 / k: [az, pol], or null beside the globe. */
export function hold(u, v, k, az, pol) {
  const w2 = 1 - u * u - v * v; if (w2 < .02) return null; const w = Math.sqrt(w2), s = Math.sin(pol), c = Math.cos(pol), north = v * s + w * c, wide = Math.sqrt(1 - north * north), lon = Math.atan2(u, w * s - v * c); // lon: from the middle of the view
  const u1 = u * k, v1 = v * k, w1 = Math.sqrt(Math.max(0, 1 - u1 * u1 - v1 * v1)), r = Math.hypot(v1, w1), lean = north / r, off = u1 / wide; if (Math.abs(lean) > 1 || Math.abs(off) > 1) return null;
  const tilt = Math.atan2(v1, w1), open = Math.acos(lean), to = [tilt + open, tilt - open].reduce((a, b) => (Math.abs(b - pol) < Math.abs(a - pol) ? b : a)), cap = x => Math.max(-.35, Math.min(.35, x)); return [cap(lon - Math.asin(off)), cap(to - pol)];
}
