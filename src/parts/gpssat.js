// Navigation satellite in the size class of GPS III: body 2.46 x 1.78 x 3.40 m and about 28 m2 of solar cells.
// +y points at Earth, so the antennas face the viewer. The wings turn about z. The helix group follows Block IIR (4 inner, 8 outer).
import { wing } from './geosat.js';
export const meta = {
  id: 'gpssat', name: 'Navigation satellite', tier: 'Orbit', earth: [0, 1, 0],
  caption: 'Navigation satellite: a receiver finds its position from the time signals of four of them',
  source: ['https://elib.dlr.de/134969/1/1-s2.0-S0273117720301988-main%5B1%5D.pdf', 'https://insidegnss.com/gps-iii/', 'https://www.gps.gov/systems/gps/space/'],
  view: { height: 12.6, radius: 11, target: [0, 2.2, 0] },
};
export default k => {
  const { KIND, group, at, turn, box, slab, cyl, ball, ring, washer, revolve, tube, bar, many, weld, extrude, assembly } = k, Q = Math.PI / 2, X = 1.23, Z = .89, M = 1.62;
  const xz = (a, b) => [[a, b], [a, -b], [-a, b], [-a, -b]];

  // L-band antenna: twelve helices on a round ground plane.
  const coil = (() => { const p = []; for (let i = 0; i <= 42; i++) { const t = i / 12, r = .1 - .008 * t; p.push([Math.cos(t * 2 * Math.PI) * r, .08 + t * .2, Math.sin(t * 2 * Math.PI) * r]); } return tube(p, .015, {}, 64, 6); })();
  const spots = []; for (let i = 0; i < 4; i++) spots.push([Math.cos(i * Q + .785) * .27, .09, Math.sin(i * Q + .785) * .27]); for (let i = 0; i < 8; i++) spots.push([Math.cos(i * Q / 2 + .39) * .64, .09, Math.sin(i * Q / 2 + .39) * .64]);
  const lband = group(revolve([[0, 0], [.5, 0], [.52, .03], [.84, .03], [.86, .05], [.86, .13], [.84, .13], [.84, .09], [0, .09]], {}, { tone: .85 }), many(weld(group(coil, cyl(.014, .014, .8, {}, 6), at(cyl(.035, .02, .03, {}, 8), 0, .79, 0))), spots, { tone: .75, accent: 1 }), many(revolve([[0, 0], [.12, 0], [.13, .06], [.115, .06], [.105, .02], [0, .02]], {}, {}, 20), spots, { tone: .3 }));

  // Earth deck: cross-link antennas in the corners, command antenna and Earth sensors.
  const rim = []; for (let i = 0; i < 11; i++) for (const s of [-Z + .04, Z - .04]) rim.push([(i - 5) * .225, .07, s]); for (let i = 1; i < 8; i++) for (const s of [-X + .04, X - .04]) rim.push([s, .07, (i - 4) * .212]);
  const link = weld(group(cyl(.1, .1, .04, {}, 20), cyl(.07, .055, .5, {}, 16), at(ring(.066, .014, {}, 16), 0, .14, 0), at(ring(.063, .014, {}, 16), 0, .26, 0), at(ring(.06, .014, {}, 16), 0, .38, 0), at(ball(.055, {}, 14), 0, .5, 0)));
  const cone = weld(group(cyl(.035, .035, .2, {}, 10), at(revolve([[0, 0], [.03, 0], [.12, .16], [.1, .16], [0, .05]], {}, {}, 20), 0, .2, 0)));
  const deck = group(slab(X * 2 + .06, .07, Z * 2 + .06, .05, { tone: .8 }), many(cyl(.02, .02, .016, {}, 8), rim, { tone: .2, eachId: false }), at(washer(.56, .5, .05, { tone: .5 }), 0, .07, 0), many(link, xz(1.05, .68).map(([x, z]) => [x, .07, z]), { tone: .9 }), many(cone, [[1.06, .07, .22], [-1.06, .07, -.22]], { tone: .55 }), at(box(.16, .12, .2, { tone: .3 }), 1.08, .07, -.2), at(box(.16, .12, .2, { tone: .3 }), -1.08, .07, .2));

  // Two body modules: posts, rails and closed sides for the wings; the long sides open when the panels come off.
  const cage = h => weld(group(...xz(X - .05, Z - .05).map(([x, z]) => at(box(.09, h, .09), x, 0, z)), ...[0, h - .08].flatMap(y => [...[1, -1].map(s => at(box(.08, .08, Z * 2 - .2), s * (X - .05), y, 0)), ...[1, -1].map(s => at(box(X * 2 - .2, .08, .08), 0, y, s * (Z - .05)))])));
  const flank = (h, holes) => extrude([[-X + .1, .08], [X - .1, .08], [X - .1, h - .08], [-X + .1, h - .08]], .04, { tone: .7 }, holes);
  const round = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 2 * Math.PI) * r, cy + Math.sin(i / n * 2 * Math.PI) * r]);
  const tiles = (h, skip) => { const t = []; for (let a = 0; a < 7; a++) for (let b = 0; b < 4; b++) if (!skip || Math.hypot(a - 3, (b - 1.5) * 1.1) > 1.2) t.push([(a - 3) * .3, .16 + (b + .5) * (h - .32) / 4, .035]); const g = box(.3, (h - .32) / 4, .02); g.geometry.translate(0, -(h - .32) / 8, 0); return many(g, t, { tone: .95, kind: KIND.glass }); };
  const sides = (h, skip) => [1, -1].map(s => turn(group(at(flank(h, []), 0, 0, Z - .02), at(tiles(h, skip), 0, 0, Z - .02)), 0, s > 0 ? 0 : Math.PI, 0));
  const unit = (w, h, d, n = 5) => weld(group(box(w, h, d), ...Array.from({ length: n }, (_, i) => at(box(.018, h * .7, d * .86), w / 2 + .006, h * .15, 0)).map((m, i) => at(box(.03, h * .72, .018), w / 2 + .012, h * .14, (i - (n - 1) / 2) * d * .8 / n)), at(box(w * .4, .03, d * .3), 0, h, 0)));

  const shelf = at(box(X * 2 - .16, .04, Z * 2 - .16, { tone: .85 }), 0, .78, 0);
  const payload = group(at(cage(M), 0, 0, 0), at(deck, 0, M + .02, 0), ...sides(M), shelf, at(unit(.5, .5, .62), .72, .09, -.44), at(unit(.5, .5, .5), .72, .09, .3), at(unit(.5, .42, .5), .7, .82, .5), at(box(.5, .3, .4, { tone: .35 }), -.3, .82, .4), at(box(.5, .5, .9, { tone: .35 }), -.4, .09, 0));
  payload.children[0].userData.tone = .75; [5, 6, 7].forEach((i, n) => { payload.children[i].userData.tone = [.35, .6, .45][n]; });

  // Rubidium clocks on their own plate, with the empty fourth place of GPS III.
  const clock = weld(group(box(.24, .15, .2), at(turn(cyl(.075, .075, .15, {}, 20), 0, 0, 0), -.02, .15, 0), at(washer(.09, .07, .02, {}, 20), -.02, .27, 0), at(turn(cyl(.025, .025, .06, {}, 10), 0, 0, -Q), .12, .05, .05), at(turn(cyl(.025, .025, .06, {}, 10), 0, 0, -Q), .12, .05, -.05)));
  const places = [[.18, .05, .24], [.18, .05, -.24], [-.18, .05, .24]], clocks = group(slab(.78, .05, .98, .04, { tone: .85 }), many(clock, places, { tone: .7, accent: 2 }), at(washer(.1, .07, .012, { tone: .3 }, 24), -.18, .05, -.24), many(cyl(.018, .018, .015, {}, 8), xz(.34, .44).map(([x, z]) => [x, .05, z]), { tone: .2, eachId: false }), many(box(.05, .03, .98), [[-.39, 0, 0], [.39, 0, 0]], { tone: .3 }));

  // Long side panels. Local frame: x out, y up. The front one shows heat pipes, the rear one the three transmitters inside.
  const Hh = M * 2 + .06, skin = () => at(box(.04, Hh, Z * 2 - .02, { tone: .8 }), .02, 0, 0);
  const radiator = group(skin(), many(box(.03, Hh - .3, .06), [-.7, -.42, -.14, .14, .42, .7].map(z => [.055, .15, z]), { tone: .95 }), many(box(.034, .05, Z * 2 - .16), [.13, 1.1, 2.1, Hh - .18].map(y => [.057, y, 0]), { tone: .5 }), many(cyl(.02, .02, .02, {}, 8), [.05, .85, 1.7, 2.5, Hh - .06].flatMap(y => [-.84, .84].map(z => [.045, y, z])), { tone: .2, eachId: false }));
  const amp = weld(group(at(box(.2, .42, 1.1), .1, 0, 0), ...[...Array(9)].map((_, i) => at(box(.06, .36, .025), .23, .03, -.44 + i * .11)), at(turn(cyl(.04, .04, .1, {}, 12), 0, 0, -Q), .2, .36, .5)));
  const senders = turn(group(at(box(.04, Hh, Z * 2 - .02, { tone: .75 }), .02, 0, 0), many(amp, [[.04, .35, -.12], [.04, 1.1, -.12], [.04, 1.85, -.12]], { tone: .4 }), many(box(.04, Hh - .2, .05), [[.06, .1, -.78]], { tone: .9 }), weld(group(...[.71, 1.46, 2.21].map(y => tube([[.24, y, .38], [.34, y, .5], [.3, y + .1, .66], [.12, y + .3, .72], [.12, 2.95, .72]], .028, {}, 24, 8))), { tone: .9, accent: 1 }), at(box(.16, .4, .5, { tone: .6 }), .12, 2.6, -.4)), 0, 0, 0);

  // Bus module: propellant tank, reaction wheels and batteries.
  const wheel = weld(group(cyl(.19, .19, .1, {}, 28), at(cyl(.09, .07, .05, {}, 18), 0, .1, 0), ...[0, 1, 2].map(i => turn(at(box(.08, .04, .08), .22, 0, 0), 0, i * 2.09, 0))));
  const tank = weld(group(at(ball(.62, {}, 44), 0, .8, 0), at(washer(.68, .6, .06), 0, .77, 0), at(cyl(.07, .07, .1), 0, 1.4, 0), ...xz(.46, .46).map(([x, z]) => bar([x, .78, z], [x * 1.7, .06, z * 1.5], .03))), { tone: .95 });
  const bus = group(at(cage(M), 0, 0, 0), ...sides(M, true), tank, many(wheel, [[.95, .08, .5], [.95, .08, -.5], [-.95, .08, .5], [-.95, .08, -.5]], { tone: .55 }), many(cyl(.055, .055, .2, {}, 12), [...Array(8)].map((_, i) => [.9 + (i % 2) * .13, 1.14, -.64 + (i >> 1) * .13]), { tone: .85, accent: 3 }), at(box(.36, .04, .62, { tone: .4 }), .97, 1.1, -.45), ...[1, -1].map(s => at(turn(washer(.24, .15, .05, { tone: .35 }, 36), s * Q, 0, 0), 0, M / 2, s * (Z - .01))));
  bus.children[0].userData.tone = .75;

  // Propulsion deck and main engine.
  const nozzle = weld(group(revolve([[.02, 0], [.03, -.03], [.065, -.13], [.055, -.13], [.02, -.04]], {}, {}, 14), cyl(.035, .035, .06, {}, 10))), jets = xz(1.08, .74).flatMap(([x, z]) => [[x, -.12, z], [x - Math.sign(x) * .16, -.12, z]]);
  const flask = weld(group(at(ball(.17, {}, 24), 0, .2, 0), washer(.13, .09, .08, {}, 20), at(cyl(.03, .03, .06, {}, 10), 0, .36, 0))), lines = weld(group(tube([[.9, .05, -.3], [.55, .05, -.32], [.2, .05, -.25], [.14, .05, -.1]], .02, {}, 20, 6), tube([[-.9, .05, .3], [-.55, .05, .32], [-.2, .05, .25], [-.14, .05, .1]], .02, {}, 20, 6), at(box(.26, .1, .2), .5, 0, -.32), at(box(.26, .1, .2), -.5, 0, .32)));
  const floor = group(at(slab(X * 2 + .06, .07, Z * 2 + .06, .05, { tone: .8 }), 0, -.07, 0), many(cyl(.02, .02, .016, {}, 8), rim.map(([x, , z]) => [x, 0, z]), { tone: .2, eachId: false }), at(washer(.62, .5, .14, { tone: .5 }), 0, -.21, 0), many(nozzle, jets, { tone: .25 }), at(washer(.2, .1, .04, { tone: .35 }), 0, 0, 0), many(flask, xz(.9, .58).map(([x, z]) => [x, 0, z]), { tone: .9 }), lines);
  lines.userData.tone = .45;
  const engine = group(revolve([[0, -.02], [.1, -.02], [.1, -.12], [.06, -.2], [.1, -.32], [.17, -.5], [.21, -.68], [.195, -.68], [.15, -.5], [0, -.26]], {}, { tone: .75 }, 40), weld(group(at(washer(.27, .06, .02), 0, -.02, 0), cyl(.05, .05, .12, {}, 14), at(box(.1, .11, .08), .13, 0, .05), at(box(.1, .11, .08), -.13, 0, -.03)), { tone: .35 }), at(washer(.17, .15, .02, { tone: .9 }, 40), 0, -.52, 0));

  const w = { n: 3, l: 1.87, w: 2.46, yoke: .86, cells: [6, 8] }, lay = s => turn(turn(wing(k, w), 0, -s * Q, 0), 0, 0, -.5);
  const parts = [
    { name: 'L-band antenna', note: 'Twelve helices send the navigation signals to the whole visible side of Earth.', node: lband, at: [0, M * 2 + .15, 0], explode: [0, 5.1, 0] },
    { name: 'Payload module', note: 'It makes the navigation signals from the time of the clocks. Its top side faces Earth.', node: payload, at: [0, M + .05, 0], explode: [0, 2.75, 0] },
    { name: 'Atomic clocks', note: 'One clock sets the time of all signals, and the others are spares.', node: clocks, at: [.6, M + .9, -.12], explode: [[0, 2.75, 0], [2.4, 2.75, 0], [2.4, 4.9, 0]] },
    { name: 'Radiator panel', note: 'Heat pipes spread the waste heat, and the panel sends it into space.', node: radiator, at: [X, 0, 0], explode: [[2.9, 0, 0], [2.9, -1.2, 0]] },
    { name: 'Transmitters', note: 'They make the signals strong enough to reach Earth, 20,000 km away.', node: senders, at: [-X - .04, 0, 0], explode: [[-2.7, 0, 0], [-2.7, 1.2, 0]] },
    { name: 'Bus module', note: 'It holds the propellant tank, the batteries and the wheels that turn the satellite.', node: bus, at: [0, 0, 0] },
    { name: 'Propulsion deck', note: 'Small thrusters on its corners keep the satellite in its orbit.', node: floor, at: [0, 0, 0], explode: [0, -2.75, 0] },
    { name: 'Main engine', note: 'It moves the satellite to its final orbit.', node: engine, at: [0, -.07, 0], explode: [0, -4.3, 0] },
    { name: 'Solar wing', note: 'It turns to follow the Sun and makes the electric power.', node: lay(1), at: [0, M / 2, Z + .03], explode: [0, 0, 1.7] },
    { n: 9, name: 'Solar wing', note: 'It turns to follow the Sun and makes the electric power.', node: lay(-1), at: [0, M / 2, -Z - .03], explode: [0, 0, -1.7], call: false },
  ];
  return assembly({ id: meta.id, name: meta.name, dims: [2.46, 4.9, 14.7], parts });
};
