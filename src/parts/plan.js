// Helpers for machines that are built in millimeters and stand flat: outlines on the ground, plates, and parts that the assembly can hold.
const P = Math.PI;
export const arc = (x, z, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });
export const disc = (x, z, r, n = 24) => arc(x, z, r, 0, 2 * P, n).slice(0, n);
/** Rectangle w by d with round corners, its middle at x and z. */
export const rect = (w, d, r = .6, x = 0, z = 0, n = 5) => { const a = w / 2 - r, b = d / 2 - r; return [...arc(x + a, z + b, r, 0, P / 2, n), ...arc(x - a, z + b, r, P / 2, P, n), ...arc(x - a, z - b, r, P, 1.5 * P, n), ...arc(x + a, z - b, r, 1.5 * P, 2 * P, n)]; };
export function plan(k) {
  const { extrude, pack, group } = k;
  /** Plate of height h on y = 0 from an outline in x and z. */
  const flat = (pts, h, hint, holes) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  const mm = o => { const g = pack(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  /** A part of an assembly. pos: where it stands in the closed machine; go: one or more offsets of the way that it takes. */
  const part = (name, note, node, pos, ...go) => ({ name, note, node: mm(node), at: m3(pos), ...(go.length && { explode: go.map(m3) }) });
  return { flat, mm, part };
}
