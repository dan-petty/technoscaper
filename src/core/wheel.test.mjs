import test from 'node:test'; import assert from 'node:assert/strict'; import { source, step, nearer, hold } from './wheel.js';
const e = o => ({ deltaMode: 0, deltaX: 0, deltaY: 0, wheelDeltaY: 0, ctrlKey: false, metaKey: false, ...o });
test('a mouse wheel is known by its whole notches', () => {
  for (const o of [{ deltaY: 100, wheelDeltaY: -120 }, { deltaY: -66.67, wheelDeltaY: 120 }, { deltaY: 200, wheelDeltaY: -240 }, { deltaY: 3, deltaMode: 1, wheelDeltaY: -120 }, { deltaY: 4.000244140625, wheelDeltaY: -12 }]) assert.equal(source(e(o)), 'mouse', JSON.stringify(o));
});
test('two fingers on a trackpad slide in small steps, also sideways', () => {
  for (const o of [{ deltaY: 4, wheelDeltaY: -12 }, { deltaY: 1.25, wheelDeltaY: -3 }, { deltaX: 7, deltaY: 2, wheelDeltaY: -6 }, { deltaX: 100, deltaY: 0 }, { deltaX: 3, deltaY: 40, wheelDeltaY: -120 }]) assert.equal(source(e(o)), 'pad', JSON.stringify(o));
});
test('a pinch comes with the Ctrl key', () => { assert.equal(source(e({ deltaY: -2.5, ctrlKey: true, wheelDeltaY: 7 })), 'pinch'); });
test('steps are css pixels, and a step back undoes a step closer', () => { assert.deepEqual(step(e({ deltaY: 3, deltaMode: 1 })), [0, 99]); assert.ok(nearer(-100, 'mouse') > 1.1 && nearer(-100, 'mouse') < 1.2); assert.ok(Math.abs(nearer(50, 'pinch') * nearer(-50, 'pinch') - 1) < 1e-9); assert.ok(nearer(-1e6, 'pinch') < 21); });
/** Longitude and latitude at u, v of a globe that is seen from az, pol. */
const under = (u, v, az, pol) => { const w = Math.sqrt(1 - u * u - v * v), y = v * Math.sin(pol) + w * Math.cos(pol); return [az + Math.atan2(u, w * Math.sin(pol) - v * Math.cos(pol)), Math.asin(y)]; };
test('the place under the pointer stays there when the globe comes closer or goes away', () => {
  for (const pol of [.4, .95, 1.6, 2.4]) for (const [u, v] of [[0, 0], [.4, .2], [-.5, .5], [.1, -.7]]) for (const k of [.87, 1.1]) { const az = -.7, d = hold(u, v, k, az, pol); if (!d) continue; const a = under(u, v, az, pol), b = under(u * k, v * k, az + d[0], pol + d[1]); if (Math.abs(d[0]) < .34) assert.ok(Math.hypot((a[0] - b[0]) * Math.cos(a[1]), a[1] - b[1]) < 1e-6, `${pol} ${u},${v} ${k}: ${a} ${b}`); }
  assert.equal(hold(.9, .6, .9, 0, 1), null); assert.deepEqual(hold(0, 0, .8, 1, 1).map(x => Math.abs(x) < 1e-9), [true, true]);
});
