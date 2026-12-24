// Three-axis geostationary communications satellite in the size class of BSAT-3b: 14.65 m over the wings, 1.9 m square body.
// +y points at Earth, so the antenna side faces the viewer. The wings turn about x (north and south).
export const meta = {
  id: 'geosat', name: 'Geostationary satellite', tier: 'Orbit', earth: [0, 1, 0],
  caption: 'Geostationary satellite: it stays above one place on the equator and relays television, data and calls',
  source: ['https://en.wikipedia.org/wiki/BSAT-3b', 'https://weebau.com/satellite/B/bsat3b.htm', 'https://en.wikipedia.org/wiki/Horizons-1'],
  view: { height: 12.8, radius: 11.5, target: [0, 2.3, 0] },
};

/** Solar wing from the drive at the origin along +x, cells up (+y). n panels of l x w metres after a yoke. */
export function wing(k, { n = 3, l = 1.8, w = 2.2, yoke = .95, cells = [6, 8], r = .035 }) {
  const { group, at, turn, cyl, bar, box, many, weld, KIND } = k, x = i => yoke + l * (i + .5), z = w * .4, cw = (l - .16) / cells[0], cd = (w - .1) / cells[1], cell = [];
  for (let i = 0; i < n; i++) for (let a = 0; a < cells[0]; a++) for (let b = 0; b < cells[1]; b++) cell.push([x(i) + (a - (cells[0] - 1) / 2) * cw, .035, (b - (cells[1] - 1) / 2) * cd]);
  const frame = weld(group(turn(cyl(.13, .13, .07), 0, 0, -Math.PI / 2), at(turn(cyl(.075, .075, .16), 0, 0, -Math.PI / 2), .07, 0, 0), bar([.18, 0, 0], [yoke, 0, -z], r), bar([.18, 0, 0], [yoke, 0, z], r), bar([yoke * .62, 0, -z * .56], [yoke * .62, 0, z * .56], r * .7), bar([yoke - r, 0, -w * .46], [yoke - r, 0, w * .46], r)), { tone: .7 });
  const hinge = []; for (let i = 0; i <= n - 1; i++) for (const s of [-1, 1]) hinge.push([yoke + l * i, -.03, s * z, 0, i ? .16 : .1, .1, .12]);
  return group(frame, many(box(l - .05, .035, w), Array.from({ length: n }, (_, i) => [x(i), 0, 0]), { tone: .85 }), many(box(cw, .02, cd), cell, { tone: .3, kind: KIND.glass }), many(box(1, 1, 1), hinge, { tone: .15 }));
}

export default k => {
  const { KIND, group, at, turn, box, slab, cyl, ball, ring, washer, revolve, tube, bar, dish, many, weld, extrude, assembly } = k, Q = Math.PI / 2, B = .95, H = 2.7, mid = 1.35;
  const wg = { n: 3, l: 1.79, w: 2.25, yoke: 1 }, tilt = .5;

  // North and south panels: mirror tiles outside, the payload amplifiers inside. Local frame: x out, y up from the lower edge.
  const tiles = []; for (let a = 0; a < 5; a++) for (let b = 0; b < 7; b++) if (Math.hypot(a - 2, b - 3) > .5) tiles.push([.07, .13 + (b + .5) * (H - .26) / 7, (a - 2) * .35]);
  const sheet = () => group(at(box(.05, H, 1.84, { tone: .8 }), .025), many(box(.02, (H - .26) / 7, .35), tiles.map(([x, y, z]) => [x - .01, y - (H - .26) / 14, z]), { tone: .97, kind: KIND.glass }), at(turn(washer(.17, .1, .06, { tone: .4 }), 0, 0, -Q), .04, mid, 0));
  const pipes = many(box(.035, H - .2, .05), [-.8, -.5, -.2, .2, .5, .8].map(z => [-.018, .1, z]), { tone: .95, eachId: true });
  const twta = weld(group(at(box(.12, .1, .27), -.06, 0, .13), at(turn(cyl(.045, .045, .3, {}, 12), -Q, 0, 0), -.07, .05, 0), ...[0, 1, 2].map(i => at(turn(cyl(.075, .075, .02, {}, 12), -Q, 0, 0), -.07, .05, -.2 - i * .045)))), rows = [];
  for (const y of [.25, .5, .75, 1, 1.75, 2, 2.25]) for (const z of [-.45, .42]) rows.push([-.035, y, z]);
  const guide = weld(group(...[-.86, .86].map(z => tube([[-.12, .28, z], [-.12, 1, z], [-.12, 1.8, z], [-.12, 2.62, z]], .03, {}, 8, 6)), ...[.3, .55, .8, 1.05, 1.8, 2.05, 2.3].flatMap(y => [bar([-.12, y, -.86], [-.12, y, -.7], .022), bar([-.12, y, .86], [-.12, y, .66], .022)])), { tone: .85, accent: 1 });
  const radiator = sheet(), payload = turn(group(sheet(), pipes, many(twta, rows, { tone: .45 }), guide), 0, Math.PI, 0);

  // East and west panels: insulation blankets outside, batteries and reaction wheels inside. Local frame: z out.
  const face = () => { const pad = (w, h) => { const p = extrude([[-w + .04, 0], [w - .04, 0], [w, .04], [w, h - .04], [w - .04, h], [-w + .04, h], [-w, h - .04], [-w, .04]], .04); p.geometry.translate(0, 0, .02); return p; }, cup = weld(group(turn(cyl(.08, .06, .07, {}, 20), Q, 0, 0), at(turn(washer(.045, .02, .03, {}, 16), Q, 0, 0), 0, 0, .07))); return group(at(box(1.84, H, .05, { tone: .75 }), 0, 0, .025), many(pad(.41, 1.12), [[-.45, 1.5, .05], [.45, 1.5, .05]], { tone: .55 }), many(pad(.41, .52), [[-.45, .88, .05], [.45, .88, .05]], { tone: .6 }), many(pad(.25, .7), [[-.61, .08, .05], [.61, .08, .05]], { tone: .55 }), many(cup, [[-.7, 2.45, .09], [.7, 2.45, .09], [-.7, 1.62, .09], [.7, 1.62, .09]], { tone: .3 })); };
  const wheel = weld(group(turn(cyl(.2, .2, .1, {}, 28), -Q, 0, 0), at(turn(cyl(.1, .07, .05, {}, 20), -Q, 0, 0), 0, 0, -.1), ...[0, 1, 2, 3].map(i => at(box(.09, .09, .04), Math.cos(i * Q + .78) * .23, Math.sin(i * Q + .78) * .23 - .045, -.02))));
  const batt = weld(group(at(box(.72, .5, .06), 0, 0, -.03), ...[...Array(15)].map((_, i) => at(turn(cyl(.058, .05, .15, {}, 14), -Q, 0, 0), -.27 + (i % 5) * .135, .1 + Math.floor(i / 5) * .15, -.06))));
  const east = face(), west = turn(group(face(), at(batt, -.42, .22, 0), many(wheel, [[.45, .5, 0], [.45, 1.05, 0], [-.45, 1.3, 0], [-.45, 1.85, 0]], { tone: .85 }), at(box(.5, .36, .16, { tone: .35 }), .45, 1.5, -.08), at(box(.5, .36, .12, { tone: .6 }), .45, 2.02, -.06), many(box(.5, .02, .02), [1.58, 1.65, 1.72, 1.79].map(y => [.45, y, -.165]), { tone: .9 })), 0, Math.PI, 0);
  batt.userData.tone = .9; batt.userData.accent = 2;

  // Core: a tube that carries the launch load, cut open to show the two tanks, with shear webs to the panels.
  const web = (() => { const hole = y => Array.from({ length: 20 }, (_, i) => [.165 + Math.cos(i * Math.PI / 10) * .1, y + Math.sin(i * Math.PI / 10) * .22]); return extrude([[0, 0], [.33, 0], [.33, H - .1], [0, H - .1]], .025, {}, [.45, 1.3, 2.15].map(hole)); })();
  const tubeWall = revolve([[.56, 0], [.67, 0], [.67, .05], [.6, .05], [.6, H - .15], [.67, H - .15], [.67, H - .1], [.56, H - .1]], { open: 1.75 }, { tone: .7 });
  const core = group(tubeWall, weld(group(...[0, 1, 2, 3].map(i => turn(at(web.clone(), .6, 0, 0), 0, i * Q, 0))), { tone: .55 }));
  const tankOne = weld(group(at(ball(.5, {}, 40), 0, .62, 0), at(washer(.55, .49, .06), 0, .59, 0), at(cyl(.07, .07, .08), 0, 1.1, 0), at(ball(.5, {}, 40), 0, 1.88, 0), at(washer(.55, .49, .06), 0, 1.85, 0), at(cyl(.07, .07, .08), 0, 2.36, 0), tube([[.05, 1.16, 0], [.3, 1.24, .2], [.5, 1.1, .1], [.53, .7, .05]], .018, {}, 20, 6)), { tone: .95 });
  const bottles = group(many(ball(.17, {}, 24), [[.66, .2, .66], [-.66, .2, .66], [.66, .2, -.66], [-.66, .2, -.66]], { tone: .9 }), many(weld(group(washer(.13, .09, .1, {}, 20), at(cyl(.03, .03, .06, {}, 10), 0, .36, 0))), [[.66, 0, .66], [-.66, 0, .66], [.66, 0, -.66], [-.66, 0, -.66]], { tone: .35 }));

  // Earth deck: feeds, telemetry antennas and sensors stand on it.
  const rim = []; for (let i = 0; i < 9; i++) for (const s of [-.93, .93]) rim.push([-.8 + i * .2, .08, s], [s, .08, -.8 + i * .2]);
  const deck = group(slab(1.96, .08, 1.96, .06, { tone: .85 }), many(cyl(.022, .022, .018, {}, 8), rim, { tone: .2, eachId: false }),
    at(weld(group(cyl(.09, .09, .03), cyl(.025, .025, .42, {}, 12), at(revolve([[0, 0], [.02, 0], [.1, .07], [.1, .1], [.02, .13], [.1, .16], [.1, .19], [0, .24]], {}, {}, 24), 0, .42, 0)), { tone: .6 }), .7, .08, -.7),
    at(weld(group(box(.26, .18, .2), at(turn(revolve([[.05, 0], [.09, .22], [.075, .22], [.04, .02]], {}, {}, 20), .5, 0, 0), -.06, .16, .02), at(turn(revolve([[.05, 0], [.09, .22], [.075, .22], [.04, .02]], {}, {}, 20), -.1, 0, -.5), .06, .16, 0)), { tone: .3 }), .68, .08, .66),
    at(weld(group(box(.24, .14, .24), at(cyl(.07, .07, .05), 0, .14, 0)), { tone: .5 }), -.7, .08, .7));

  // Feed tower: three horns look down at each reflector, and one wide horn on top looks straight at Earth.
  const horn = (R, L) => revolve([[0, 0], [.045, 0], [.05, L * .25], [R, L], [R - .022, L], [.02, L * .3], [0, L * .3]], {}, {}, 28);
  const side = s => turn(group(...[-.29, 0, .29].map(x => at(turn(horn(.13, .36), Math.PI - .75, 0, 0), x, .56, .46))), 0, s > 0 ? 0 : Math.PI, 0);
  const horns = weld(group(side(1), side(-1), at(horn(.17, .36), 0, .72, 0)), { tone: .9, accent: 1 });
  const bends = weld(group(...[1, -1].flatMap(s => [-.29, 0, .29].map(x => tube([[x, .5, s * .27], [x, .58, s * .33], [x, .6, s * .42], [x, .55, s * .47]], .04, {}, 14, 8)))), { tone: .5 });
  const feeds = group(at(slab(.84, .05, .84, .05, { tone: .5 }), 0, 0, 0), at(box(.76, .6, .54, { tone: .75 }), 0, .05, 0), many(box(.21, .3, .56), [-.25, 0, .25].map(x => [x, .12, 0]), { tone: .6 }), at(slab(.82, .05, .6, .04, { tone: .85 }), 0, .65, 0), bends, horns);

  // Reflector on its boom. Local frame: hinge at the origin, z away from the body.
  const shell = () => { const d = group(dish(1.12, .3, .035, { tone: .85 }), at(ring(1.12, .028, { tone: .7 }, 64), 0, .3, 0), weld(group(at(washer(.62, .56, .08), 0, -.05, 0), ...[...Array(8)].map((_, i) => turn(bar([.6, -.02, 0], [1.09, .2, 0], .025), 0, i * Math.PI / 4, 0))), { tone: .4 })); return d; };
  const boom = weld(group(box(.34, .12, .06), at(turn(cyl(.06, .06, .3, {}, 16), 0, 0, Q), .15, .06, .07), bar([-.1, .06, .1], [-.3, .24, 1.0], .035), bar([.1, .06, .1], [.3, .24, 1.0], .035), bar([-.2, .15, .55], [.2, .15, .55], .022)), { tone: .6 });
  const reflector = s => turn(group(boom.clone(), at(turn(shell(), -.27, 0, 0), 0, .36, 1.42)), 0, s > 0 ? 0 : Math.PI, 0);

  // Base: launch ring, thruster pairs and the main engine.
  const nozzle = weld(group(revolve([[.02, 0], [.03, -.03], [.06, -.12], [.05, -.12], [.02, -.04]], {}, {}, 14), cyl(.03, .03, .05, {}, 10))), jets = []; for (const x of [-1, 1]) for (const z of [-1, 1]) jets.push([x * .82, -.05, z * .68], [x * .68, -.05, z * .82]);
  const base = group(at(slab(1.96, .07, 1.96, .06, { tone: .8 }), 0, -.07, 0), at(washer(.68, .56, .16, { tone: .5 }), 0, -.23, 0), many(nozzle, jets.map(([x, y, z]) => [x, y - .04, z]), { tone: .25 }), bottles, many(cyl(.02, .02, .015, {}, 8), rim.map(([x, , z]) => [x, 0, z]), { tone: .2, eachId: false }), at(washer(.3, .2, .025, { tone: .3 }), 0, 0, 0));
  const engine = group(revolve([[.0, -.02], [.09, -.02], [.09, -.1], [.075, -.12], [.075, -.24], [.045, -.31], [.09, -.42], [.15, -.58], [.19, -.76], [.175, -.76], [.13, -.58], [.0, -.36]], {}, { tone: .75 }, 40), weld(group(at(washer(.24, .06, .02), 0, -.02, 0), at(box(.09, .11, .07), .1, .0, .05), at(box(.09, .11, .07), -.1, .0, -.03), tube([[.1, .1, .05], [.1, .2, .05], [.02, .26, 0]], .014, {}, 10, 6)), { tone: .35 }), at(washer(.098, .07, .02, { tone: .2 }, 32), 0, -.2, 0), at(washer(.155, .13, .02, { tone: .9 }, 40), 0, -.6, 0));

  const wp = turn(wing(k, wg), tilt, 0, 0), wn = turn(turn(wing(k, wg), 0, Math.PI, 0), tilt, 0, 0);
  return assembly({ id: meta.id, name: meta.name, dims: [14.65, 4.4, 6.9], parts: [
    { name: 'Feed horns', note: 'Two groups of horns aim the radio signal at the reflectors.', node: feeds, at: [0, H + .08, 0], explode: [0, 4.15, 0] },
    { name: 'Earth deck', note: 'The side that always faces Earth carries antennas and sensors.', node: deck, at: [0, H, 0], explode: [0, 2.4, 0] },
    { name: 'Core tube', note: 'This tube carries the load of the launch.', node: core, at: [0, .05, 0] },
    { name: 'Propellant tanks', note: 'Fuel and oxidizer for the engine and the thrusters.', node: tankOne, at: [0, .05, 0] },
    { name: 'Propulsion deck', note: 'Small thrusters on its corners keep the satellite in its place.', node: base, at: [0, 0, 0], explode: [0, -1.9, 0] },
    { name: 'Main engine', note: 'It lifts the satellite from the launch orbit to the geostationary orbit.', node: engine, at: [0, -.07, 0], explode: [0, -3.5, 0] },
    { name: 'Radiator panel', note: 'Mirror tiles send waste heat into space and reflect sunlight.', node: radiator, at: [B - .05, 0, 0], explode: [[2.3, 0, 0], [2.3, -2.1, 0]] },
    { name: 'Payload panel', note: 'Amplifiers on its inner side make the weak signal strong again.', node: payload, at: [-B + .05, 0, 0], explode: [-2, 0, 0] },
    { name: 'Insulated panel', note: 'Blankets protect the inside from heat and cold.', node: east, at: [0, 0, B - .05], explode: [[0, 0, 2.3], [0, -2.1, 2.3]] },
    { name: 'Equipment panel', note: 'Batteries for the time in shadow, and wheels that turn the satellite.', node: west, at: [0, 0, -B + .05], explode: [0, 0, -1.8] },
    { name: 'Reflector', note: 'It shapes the signal into a beam that covers a region on Earth.', node: reflector(1), at: [0, .3, B + .06], explode: [0, 0, 4.4] },
    { n: 11, name: 'Reflector', note: 'It shapes the signal into a beam that covers a region on Earth.', node: reflector(-1), at: [0, .3, -B - .06], explode: [0, 0, -3.3], call: false },
    { n: 12, name: 'Solar wing', note: 'It turns once a day to follow the Sun and makes the electric power.', node: wp, at: [B + .03, mid, 0], explode: [4.05, 0, 0] },
    { n: 12, name: 'Solar wing', note: 'It turns once a day to follow the Sun and makes the electric power.', node: wn, at: [-B - .03, mid, 0], explode: [-4.05, 0, 0], call: false },
  ] });
};
