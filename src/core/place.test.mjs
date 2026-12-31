import test from 'node:test'; import assert from 'node:assert/strict'; import { place, spans } from './place.js';
// A window of 800 x 500 with a title at the top left and buttons at the bottom left. The drawing is a diamond, as in the usual view.
const title = { x: 10, y: 10, w: 200, h: 80 }, foot = { x: 10, y: 450, w: 380, h: 40 }, page = { w: 800, h: 500, tall: 500, cx: 400, cy: 250 };
const diamond = (W, H, x = 400, y = 250) => Array.from({ length: W / 5 + 1 }, (_, i) => { const d = i * 5 - W / 2, r = H / 2 * (1 - Math.abs(d) / (W / 2)); return [x + d, y - r, y + r]; });
const hits = (list, o, p) => { const cy = o.low + p.tall * o.size / 2; return list.some(([x, a, b]) => [title, foot].some(q => { const X = p.cx + (x - p.cx) * o.size, A = cy + (a - p.cy) * o.size, B = cy + (b - p.cy) * o.size; return X >= q.x && X <= q.x + q.w && B >= q.y && A <= q.y + q.h; })); };

test('a drawing that is clear of the title and the buttons keeps its size and its place', () => {
  assert.deepEqual(place({ ...page, list: diamond(300, 300), boxes: [title, foot] }), { low: 0, rise: 0, size: 1 });
});
test('a drawing behind the buttons moves only as far as it must', () => {
  const list = diamond(700, 480), o = place({ ...page, list, boxes: [title, foot] }); assert.ok(hits(list, { low: 0, size: 1 }, page)); assert.equal(hits(list, o, page), false);
  assert.ok(o.size > .8 && o.size < 1, `${o.size}`); assert.ok(o.low >= 0 && o.rise >= 0); assert.ok(Math.abs(o.low + o.rise - (500 - 500 * o.size)) < 1e-6);
  const more = { ...o, size: o.size + .02 }; for (let low = 0; low <= 500 * (1 - more.size); low += 2) assert.ok(hits(list, { ...more, low }, page), 'it could be larger');
});
test('with free space above, it moves and stays as large as it is', () => {
  const p = { ...page, tall: 300 }, list = diamond(700, 290, 400, 320), o = place({ ...p, cy: 320, list, boxes: [title, foot] }); assert.equal(o.size, 1); assert.ok(o.low < 170 && o.rise > 30); assert.equal(hits(list, o, { ...p, cy: 320 }), false);
});
test('the least space below stays free', () => { const o = place({ ...page, tall: 400, list: diamond(300, 300), boxes: [title, foot], least: 48 }); assert.ok(o.rise >= 48); });
test('a map that fills the window stays as it is', () => { assert.equal(place({ ...page, list: Array.from({ length: 161 }, (_, i) => [i * 5, 0, 500]), boxes: [title, foot] }), null); });
test('the outline comes from the cells of the picture and of the names', () => {
  // 3 columns, 3 rows, cells of 10 pixels
  assert.deepEqual(spans({ cell: 10, cols: 3, rows: 3, id: [0, 5, 0, 0, 0, 0, 0, 0, 0] }, [0, 0, 0, 0, 0, 1, 0, 0, 1]), [[15, 0, 10], [25, 10, 30]]);
});
