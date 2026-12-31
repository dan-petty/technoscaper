import test from 'node:test'; import assert from 'node:assert/strict'; import { closer, cut, folded, keep, toward } from './phone.js';
test('a drawing on a small screen starts closer, but not too close', () => { assert.equal(closer(390, 200, { height: 10, aspect: 1.35 }).toFixed(2), '1.56'); assert.equal(closer(390, 100, { height: 10, aspect: 1 }).toFixed(2), '1.78'); assert.equal(closer(390, 390, { height: 10, aspect: 1 }).toFixed(2), '1.46'); assert.equal(closer(390, 200, { height: 10 }, true).toFixed(2), '1.57'); assert.equal(closer(390, 0, { height: 10 }), 1); });
test('an edge shows that the drawing goes on', () => {
  const cols = 10, rows = 10, id = new Uint16Array(100), ink = { cols, rows, cell: 5, id }, box = { l: 0, t: 5, r: 50, b: 40 }, none = { left: false, right: false, top: false, bottom: false }; for (let y = 3; y < 6; y++) for (let x = 3; x < 6; x++) id[y * cols + x] = 1; assert.deepEqual(cut(ink, box), none);
  for (let y = 3; y < 6; y++) id[y * cols + 9] = 1; assert.deepEqual(cut(ink, box), { ...none, right: true }); id[7 * cols + 4] = id[7 * cols + 5] = 1; assert.deepEqual(cut(ink, box), { ...none, right: true, bottom: true }, 'the text covers what is below 40'); assert.deepEqual(cut(ink, box, [{ x: -9, y: 20 }]), { ...none, left: true, right: true, bottom: true }, 'a part that is wholly outside counts too');
});
test('the button wins over the moves of the visitor', () => { assert.equal(folded('low', false), true); assert.equal(folded('open', true), false); assert.equal(folded(null, true), true); assert.equal(folded(null, false), false); });
test('the chosen thing stays on the screen when the drawing comes closer', () => {
  const box = { l: 0, t: 100, r: 400, b: 300 }, at = (x, y, w, h) => [{ x, y }, { x: x + w, y: y + h }]; assert.deepEqual(keep(at(180, 180, 40, 40), box, 2, 0), { dx: 0, dy: 0 }); assert.deepEqual(keep(at(180, 120, 40, 60), box, 2, 0), { dx: 0, dy: -60 }, 'its top comes down to the edge'); assert.deepEqual(keep(at(330, 180, 60, 40), box, 2, 0), { dx: 180, dy: 0 });
  assert.deepEqual(keep(at(180, 100, 40, 180), box, 2, 0), { dx: 0, dy: -20 }, 'too tall: its middle is in the middle'); assert.deepEqual(keep([], box, 2), { dx: 0, dy: 0 });
});
test('a chosen thing that is cut off comes to the middle', () => {
  const box = { l: 0, t: 100, r: 400, b: 300 }, at = (x, y, w, h) => [{ x, y }, { x: x + w, y: y + h }], none = { dx: 0, dy: 0 };
  assert.deepEqual(toward(at(60, 150, 100, 60), box), none, 'all of it is in the room'); assert.deepEqual(toward(at(-10, 150, 120, 60), box), { dx: -150, dy: 0 }, 'its middle is on the screen, its left side is not'); assert.deepEqual(toward(at(60, 250, 100, 60), box), { dx: 0, dy: 80 }, 'the text covers its foot');
  assert.deepEqual(toward(at(-300, 150, 900, 60), box), none, 'larger than the screen: its middle can be seen'); assert.deepEqual(toward(at(100, 150, 900, 60), box), { dx: 350, dy: 0 }); assert.deepEqual(toward(at(12, 150, 20, 20), box), { dx: -178, dy: 0 }, 'close to the edge'); assert.deepEqual(toward([], box), none);
});
