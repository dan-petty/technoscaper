/** Put squares on a plate, the largest first, in rows. sizes: [{ w }] (a side length); gap: the free space round each. rank: the order in which they get their place, from the back to the front; without it the deepest goes first.
 *  Returns { at: [[x, z], …] in the order of sizes, w, d }: centers, with the middle of the plate at 0, 0. */
export function pack(sizes, gap = 1, wide = 1) {
  const order = sizes.map((s, i) => [i, s.w, s.d ?? s.w]).sort((a, b) => (sizes[b[0]].rank ?? 0) - (sizes[a[0]].rank ?? 0) || b[2] - a[2]), room = order.reduce((n, [, w, d]) => n + (w + gap) * (d + gap), 0), limit = Math.max(Math.sqrt(room * wide) * 1.04, ...order.map(o => o[1] + gap)), rows = [];
  for (const o of order) { const r = rows.find(r => r.w + o[1] + gap <= limit + 1e-9); if (r) { r.list.push(o); r.w += o[1] + gap; } else rows.push({ list: [o], w: o[1] + gap, d: o[2] + gap }); }
  const w = Math.max(...rows.map(r => r.w)), d = rows.reduce((n, r) => n + r.d, 0), at = []; let z = -d / 2;
  for (const r of rows) { const free = (w - r.w) / r.list.length; let x = -w / 2; for (const [i, s] of r.list) { const step = s + gap + free; at[i] = [x + step / 2, z + r.d / 2]; x += step; } z += r.d; }
  return { at, w, d };
}
