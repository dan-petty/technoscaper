import test from 'node:test'; import assert from 'node:assert/strict'; import { lift } from './clear.js';
const ISO = Math.acos(1 / Math.sqrt(3)), AZ = Math.PI / 4, cube = (x, y, z, s = 1) => ({ min: { x: x - s, y: y - s, z: z - s }, max: { x: x + s, y: y + s, z: z + s } });

test('a box with nothing near it stays at the least lift', () => {
  assert.equal(lift(cube(0, 0, 0), [], AZ, ISO, 2), 2); assert.equal(lift(cube(0, 0, 0), [cube(9, 0, -9)], AZ, ISO, 2), 2); // beside it in the picture
});
test('a box rises until the one behind it is in view, and no higher', () => {
  const o = [cube(0, 0, -4)], h = lift(cube(0, 0, 0), o, AZ, ISO, 0, .4); assert.ok(h > 0 && h < 8, `${h}`);
  assert.equal(lift(cube(0, h, 0), o, AZ, ISO, 0, .4) < 1e-6, true); assert.ok(lift(cube(0, h - .2, 0), o, AZ, ISO, 0, .4) > .19);
});
test('it clears all boxes, from each side', () => {
  const o = [cube(0, 0, -4), cube(5, 0, 0), cube(-3, 6, -3)]; for (const k of [0, 1, 2, 3]) { const az = AZ + k * Math.PI / 2, h = lift(cube(0, 0, 0), o, az, ISO, 1); assert.ok(h >= 1); assert.ok(lift(cube(0, h, 0), o, az, ISO) < 1e-6); }
});
