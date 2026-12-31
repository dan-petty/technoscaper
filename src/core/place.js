// Where does a drawing stand, so that neither the title nor the buttons cover it? Sizes are pixels of the stage.
/** The outline of a drawing: for each column of cells with something in it, its middle, its top and its bottom. ink: the cells of the picture, words: the cells with names. */
export function spans({ cell, cols, rows, id }, words) {
  const list = []; for (let x = 0; x < cols; x++) { let a = -1, b = 0; for (let y = 0; y < rows; y++) if (id[y * cols + x] || words[y * cols + x]) { if (a < 0) a = y; b = y + 1; } if (a >= 0) list.push([(x + .5) * cell, a * cell, b * cell]); } return list;
}
/** The largest size, and the place nearest to the middle, at which the outline is clear of the boxes; null when there is none.
 *  A map that fills the stage goes on outside of it, so it stays as it is.
 *  w, h: size of the stage. tall: height that the view has now, with its margins. cx, cy: the point that stays in the middle of the view. least: space that stays free below. gap: around each box.
 *  Gives { low, rise, size }: the free space above and below the view, and the new size (1 = as it is). */
export function place({ list, boxes, w, h, tall, cx, cy, least = 0, gap = 5, min = .5 }) {
  const cell = list.length > 1 ? list[1][0] - list[0][0] : 0; if (list.reduce((n, [, a, b]) => n + (b - a) * cell, 0) > w * h * .8) return null;
  for (let i = 0; i <= Math.round((1 - min) * 50); i++) {
    const size = 1 - i / 50, spare = h - tall * size - least; if (spare < -.5) continue;
    const steps = Math.max(0, Math.floor(spare / 2)), mid = Math.round(steps / 2), near = list.map(([x, a, b]) => [cx + (x - cx) * size, (a - cy) * size, (b - cy) * size]).flatMap(([x, a, b]) => boxes.filter(q => x > q.x - gap && x < q.x + q.w + gap).map(q => [q.y - gap - b, q.y + q.h + gap - a])); // the middle of the view may not stand between these two
    for (let n = 0; n <= steps; n++) { const k = mid + (n % 2 ? -1 : 1) * Math.ceil(n / 2); if (k < 0 || k > steps) continue; const low = k * 2, y = low + tall * size / 2; if (!near.some(([p, q]) => y > p && y < q)) return { low, rise: h - tall * size - low, size }; }
  }
  return null;
}
