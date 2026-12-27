// Circular orbits: where a satellite is after some hours. The globe and tools/data/orbits.mjs use the same formula.
const RAD = Math.PI / 180; export const MU = 398600.4418 /* km3/s2 */, EARTH = 6378.137 /* km */;
/** The orbit [inclination, right ascension of the ascending node, argument of latitude, semi-major axis] (degrees, km) some hours later. The bulge of the Earth turns it. */
export function later([inc, raan, arg, a], hours) {
  const n = Math.sqrt(MU / a ** 3) / RAD * 3600, i = inc * RAD, q = .0010826 * (EARTH / a) ** 2 * n * hours; return [inc, raan - q * 1.5 * Math.cos(i), arg + n * hours + q * (3 - 3.75 * Math.sin(i) ** 2), a];
}
/** How far the Earth has turned under the stars at a time (ms since 1970), in degrees: Greenwich mean sidereal time. */
export const turned = ms => { const d = (280.46061837 + 360.98564736629 * (ms / 864e5 - 10957.5)) % 360; return d < 0 ? d + 360 : d; };
