import test from 'node:test';
import assert from 'node:assert/strict';
import { subsolar } from './sun.js';
const near = (a, b, d) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`), at = s => subsolar(Date.parse(s));
test('the sun stands over the tropics at the solstices and over the equator at the equinoxes', () => { near(at('2026-06-21T08:25Z').lat, 23.44, .01); near(at('2026-12-21T20:50Z').lat, -23.44, .01); near(at('2026-03-20T14:46Z').lat, 0, .02); near(at('2026-09-23T00:05Z').lat, 0, .02); });
test('noon in Greenwich differs from clock time by the equation of time', () => { near(at('2026-11-03T12:00Z').lon, -4.11, .1); near(at('2026-02-11T12:00Z').lon, 3.56, .1); });
test('the sun moves west by 15 degrees an hour', () => near(at('2026-12-23T18:00Z').lon - at('2026-12-23T20:00Z').lon, 30, .05));
