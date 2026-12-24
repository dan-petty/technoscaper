// Moves boxes apart on the screen, so that none covers another. Each box stays as near to its own place as it can.
/**
 * items: [{ X, Y: the own place, x, y: how far the box stands from it now, wide: half the width, up, down: the height above and below, fixed: it never moves }], all in pixels, y up.
 * Works on x and y and starts from what they are, so that a picture that turns moves its boxes smoothly. Returns the largest move of a box.
 */
export function spread(items, rounds = 24, gap = 3) {
  const list = items.filter(a => !a.fixed), free = list.length, was = list.map(a => [a.x, a.y]); list.push(...items.filter(a => a.fixed)); // no pair of two fixed boxes
  const push = () => {
    let most = 0;
    for (let i = 0; i < free; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.X + b.x - a.X - a.x, w = a.wide + b.wide + gap - Math.abs(dx); if (w <= .01) continue;
      const dy = b.Y + b.y + (b.up - b.down) / 2 - a.Y - a.y - (a.up - a.down) / 2, h = (a.up + a.down + b.up + b.down) / 2 + gap - Math.abs(dy); if (h <= .01) continue;
      const A = a.wide * (a.up + a.down), B = b.wide * (b.up + b.down), s = j >= free ? 1 : B / (A + B); most = Math.max(most, Math.min(w, h)); // the smaller one moves more
      // Take the short way out, but not again and again in one direction: that would make a tower.
      if (w + (Math.abs(a.x) + Math.abs(b.x)) * .3 < h + (Math.abs(a.y) + Math.abs(b.y)) * .3) { const m = dx < 0 ? -w : w; a.x -= m * s; b.x += m * (1 - s); } else { const m = dy < 0 ? -h : h; a.y -= m * s; b.y += m * (1 - s); }
    }
    return most;
  };
  for (let k = 0; k < rounds; k++) { for (let i = 0; i < free; i++) { list[i].x *= .94; list[i].y *= .94; } push(); push(); }
  for (let k = 0; k < 16 && push() > .5; k++); // the last word has the space between the boxes, not the way home
  return was.reduce((m, [x, y], i) => Math.max(m, Math.abs(list[i].x - x), Math.abs(list[i].y - y)), 0);
}
/** Two boxes whose lines to their own places cross trade places. Both lines get shorter together, so this comes to an end. Returns the number of trades. */
export function untangle(items) {
  const list = items.filter(a => !a.fixed), side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), home = a => [a.X, a.Y], now = a => [a.X + a.x, a.Y + a.y]; let n = 0;
  for (let again = true; again && n < 200;) {
    again = false; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], [A, B, C, D] = [home(a), now(a), home(b), now(b)]; if (side(A, B, C) * side(A, B, D) >= 0 || side(C, D, A) * side(C, D, B) >= 0) continue;
      [a.x, a.y, b.x, b.y] = [D[0] - A[0], D[1] - A[1], B[0] - C[0], B[1] - C[1]]; again = true; n++;
    }
  }
  return n;
}
/** Joins things that touch until none does. touch(a, b): do they? one(a, b): the thing that takes their place. */
export function join(list, touch, one) {
  const l = [...list];
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (touch(l[i], l[j])) { l[i] = one(l[i], l[j]); l.splice(j, 1); i = -1; break; }
  return l;
}
