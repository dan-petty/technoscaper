// How high must a row stand, so that it hides nothing in the picture? Boxes are { min: { x, y, z }, max: { x, y, z } }.
/** The least lift, from `least` up, that keeps the box apart from all others in a view without perspective.
 *  az, pol: where the viewer stands. gap: free space between the outlines, in units of the picture. */
export function lift(box, others, az, pol, least = 0, gap = .4) {
  const d = [Math.sin(az) * Math.sin(pol), Math.cos(pol), Math.cos(az) * Math.sin(pol)];
  // The outline of a box has the directions of its three edges. Two outlines are apart when one of these axes separates them.
  const axes = [[0, d[2], -d[1]], [-d[2], 0, d[0]], [d[1], -d[0], 0]].map(a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); });
  const span = (b, a) => ['x', 'y', 'z'].reduce(([lo, hi], k, i) => { const p = a[i] * b.min[k], q = a[i] * b.max[k]; return [lo + Math.min(p, q), hi + Math.max(p, q)]; }, [0, 0]);
  const apart = (o, h) => axes.some(a => { const [l, r] = span(box, a), [m, n] = span(o, a), up = a[1] * h; return l + up - n >= gap - 1e-9 || m - r - up >= gap - 1e-9; });
  // The lift that is needed is one of the heights where an axis starts to separate a pair.
  const at = [least, ...others.flatMap(o => axes.filter(a => Math.abs(a[1]) > 1e-6).flatMap(a => { const [l, r] = span(box, a), [m, n] = span(o, a); return [(n + gap - l) / a[1], (m - gap - r) / a[1]]; }))].filter(h => h >= least).sort((a, b) => a - b);
  return at.find(h => others.every(o => apart(o, h))) ?? at.at(-1);
}
