// A small screen: how close a drawing starts, where it goes on outside the screen, and when the text folds.
/** How much closer than "all of it" a drawing starts. w, h: the free room in css pixels; height, aspect: the drawing. A drawing that fills only a strip of the room comes closer. */
export const closer = (w, h, { height, aspect = 1.35 }, globe) => { if (!(w > 0 && h > 0)) return 1; const a = h / height, b = w / (height * aspect); return 1.08 * (globe ? 1.45 : Math.min(1.65, Math.max(1.35, Math.max(a, b) / Math.min(a, b)))); };
/** How far the view must move, in css pixels, so that the chosen thing stays in the free room when the drawing comes closer by f. points: its corners now, as { x, y }; box: { l, t, r, b }. A thing that is larger than the room stands in its middle. */
export const keep = (points, { l, t, r, b }, f, free = 8) => {
  const way = (all, lo, hi) => { const c = (lo + hi) / 2, a = c + (Math.min(...all) - c) * f - free, z = c + (Math.max(...all) - c) * f + free; return z - a > hi - lo ? (a + z) / 2 - c : a < lo ? a - lo : z > hi ? z - hi : 0; };
  return points.length ? { dx: way(points.map(p => p.x), l, r), dy: way(points.map(p => p.y), t, b) } : { dx: 0, dy: 0 };
};
/** How far the view must move, in css pixels, so that a thing that was chosen can be seen: { dx, dy }, 0 when it can be seen now. points: its corners, as { x, y }; box: the free room. A thing that is not whole in the room, or whose middle is close to an edge, comes to the middle; of a thing that is larger than the room only the middle counts. */
export const toward = (points, { l, t, r, b }, free = 8, near = 40) => {
  const way = (all, lo, hi) => { const a = Math.min(...all), z = Math.max(...all), c = (a + z) / 2, m = Math.min(near, (hi - lo) / 5), large = z - a > hi - lo - 2 * free; return c > lo + m && c < hi - m && (large || (a >= lo + free && z <= hi - free)) ? 0 : c - (lo + hi) / 2; };
  return points.length ? { dx: way(points.map(p => p.x), l, r), dy: way(points.map(p => p.y), t, b) } : { dx: 0, dy: 0 };
};
/** At which edges of the free room the drawing goes on: { left, right, top, bottom }. ink: the cells of labels.js; box: { l, t, r, b } in css pixels; points: places that have a label, as { x, y }. */
export function cut(ink, box, points = []) {
  const { cols, rows, cell, id } = ink, x0 = Math.max(0, Math.floor(box.l / cell)), x1 = Math.min(cols, Math.ceil(box.r / cell)) - 1, y0 = Math.max(0, Math.floor(box.t / cell)), y1 = Math.min(rows, Math.ceil(box.b / cell)) - 1, ends = { left: 0, right: 0, top: 0, bottom: 0 };
  for (let y = y0; y <= y1; y++) { if (id[y * cols + x0]) ends.left++; if (id[y * cols + x1]) ends.right++; } for (let x = x0; x <= x1; x++) { if (id[y0 * cols + x]) ends.top++; if (id[y1 * cols + x]) ends.bottom++; }
  const out = (f) => points.some(f), far = { left: p => p.x < box.l, right: p => p.x > box.r, top: p => p.y < box.t, bottom: p => p.y > box.b }; return Object.fromEntries(Object.keys(ends).map(k => [k, ends[k] > 1 || out(far[k])]));
}
/** Does the text lie folded? kept: what the visitor chose with the button, 'open' or 'low', or nothing; then a move of the drawing folds it, and a choice opens it. */
export const folded = (kept, want) => (kept ? kept === 'low' : want);
