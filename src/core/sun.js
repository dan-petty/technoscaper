// Where the sun stands. Low precision solar position (The Astronomical Almanac), good to about 0.01 degrees.
const RAD = Math.PI / 180;
/** The point on the Earth that has the sun overhead at a time (ms since 1970): { lat, lon } in degrees. */
export function subsolar(ms) {
  const n = ms / 864e5 - 10957.5, g = (357.528 + .9856003 * n) * RAD, l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, tilt = (23.439 - 4e-7 * n) * RAD;
  const ra = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l)) / RAD, turned = 280.46061837 + 360.98564736629 * n, lon = ((ra - turned) % 360 + 540) % 360; return { lat: Math.asin(Math.sin(tilt) * Math.sin(l)) / RAD, lon: (lon < 0 ? lon + 360 : lon) - 180 };
}
