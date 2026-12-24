// Submarine optical repeater, laid along x. Vessel, end cap, breech ring, bell housing and gimbal follow the exploded
// figure of US patent 6534712 (vessel 1580 mm long, 380 mm wide, 30 mm wall; 2000 mm over the bell housings).
import { stub } from './cable.js';
export const meta = {
  id: 'repeater', name: 'Submarine repeater', tier: 'Seabed',
  caption: 'Submarine repeater: an amplifier in a pressure housing that makes the light in a sea cable strong again',
  source: ['https://patents.google.com/patent/US6534712', 'https://www.nec.com/en/global/techrep/journal/g10/n01/pdf/100104.pdf', 'https://www.xtera.com/wp-content/uploads/2018/05/Xtera-Repeater-Datasheet-03-May-2018-1.pdf'],
  view: { height: 2.8, radius: 3.6, target: [.29, 0, -.16] },
};
const TAU = Math.PI * 2, CAM = -Math.PI / 4; // CAM: angle about a laid axis that faces the default camera

/** Tube about y with a window cut through its wall between y0 and y1. Returns [solid, cut faces]. */
export function windowed(k, { R, r, a, b, y0, y1, open }, hint, seg = 72) {
  const { revolve, group, mesh, weld, T, KIND } = k, s = CAM - open / 2, tubeWall = (p, q) => [[r, p], [R, p], [R, q], [r, q]];
  const mid = revolve(tubeWall(y0, y1), { open, start: s }, {}, seg), arc = (y, up) => mesh(new T.RingGeometry(r, R, 40, 1, Math.PI / 2 - s - open, open).rotateX(Math.PI / 2).scale(1, 1, -1).translate(0, y + up * .0012, 0));
  return [weld(group(revolve(tubeWall(a, y0), {}, {}, seg), revolve(tubeWall(y1, b), {}, {}, seg), mid.children[0]), hint), weld(group(mid.children[1], arc(y0, 1), arc(y1, -1)), { kind: KIND.cut, tone: 0 })];
}
/** n places on a circle of radius R at height y, each turned to face outwards. */
export const around = (n, R, y, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i * TAU / n; return [Math.sin(a) * R, y, Math.cos(a) * R, a]; });
/** Bend limiter about y from y = 0: interlocked rings that get thinner towards the cable. */
export function limiter(k, len, n, R0, R1, bore = .022) {
  const { revolve, many, group, cyl, at } = k, p = len / n, prof = [[bore / R0, 0], [1, 0], [1, .5], [.93, .6], [.8, .6], [.8, 1.02], [bore / R0, 1.02]].map(([x, y]) => [x * R0, y * p]);
  return group(many(revolve(prof, { crease: .8 }, {}, 40), Array.from({ length: n }, (_, i) => { const s = 1 - (1 - R1 / R0) * i / (n - 1); return [0, i * p, 0, 0, s, 1, s]; }), { tone: .5 }), at(cyl(R1 * .86, R1 * .7, p * .5, { tone: .3 }, 32), 0, len, 0));
}
/** Bell housing about y with its skirt below y = 0 and the gimbal collar on top. */
export function bell(k, { R = .19, collar = .1, h = .215, lugs = 12 } = {}) {
  const { revolve, many, box, group, cyl, turn, at, weld } = k, c = R - .025;
  const shell = revolve([[c - .02, -.055], [c - .004, -.055], [c - .004, 0], [R, 0], [R, .03], [R * .985, .07], [R * .92, .115], [R * .8, .15], [collar + .012, .168], [collar, .175], [collar, h], [collar - .022, h], [collar - .022, .1], [c - .02, .02]], { crease: .75 }, { tone: .8 }, 72);
  return group(shell, many(box(.05, .018, .012), around(lugs, c, -.05), { tone: .7 }), many(cyl(.0085, .0085, .006, {}, 14).geometry.clone().rotateX(Math.PI / 2), around(lugs, R - .003, .018), { tone: .08 }),
    ...[1, -1].map(s => turn(weld(group(at(cyl(.024, .024, .03), 0, collar - .006, 0), at(cyl(.031, .031, .016), 0, collar + .022, 0), at(cyl(.017, .017, .012, {}, 6), 0, collar + .038, 0)), { tone: .6 }), 0, 0, 0)).map((o, i) => { const g = turn(o, 0, 0, i ? Math.PI / 2 : -Math.PI / 2); g.position.y = h - .024; return g; }));
}
/** Gimbal about y: a ring on two cross pins that holds the cable coupling. */
export function gimbal(k, R = .074) {
  const { washer, cyl, group, turn, at, weld, revolve } = k, pin = s => at(turn(cyl(.017, .017, .03, {}, 6), s * Math.PI / 2, 0, 0), 0, .035, s * (R - .006));
  return group(washer(R, R - .018, .07, { tone: .9 }, 48), weld(group(pin(1), pin(-1)), { tone: .5 }), revolve([[0, -.03], [.034, -.03], [.034, .02], [.046, .03], [.046, .085], [.036, .1], [0, .1]], {}, { tone: .65 }, 40));
}

export default k => {
  const { revolve, cyl, box, group, turn, at, washer, ring, many, weld, T, assembly } = k, lay = o => turn(group(o), 0, 0, -Math.PI / 2), open = 2.35;
  const housing = group(...windowed(k, { R: .19, r: .16, a: -.79, b: .79, y0: -.52, y1: .46, open }, { tone: .85 }),
    many(cyl(.013, .013, .006, {}, 16).geometry.clone().rotateX(Math.PI / 2), [...around(12, .188, .752), ...around(12, .188, -.752)], { tone: .05 }), // lock pins
    many(box(.046, .02, .016), around(12, .154, .735, TAU / 24), { tone: .6 }), // breech lugs inside the mouth
    ...[.665, -.665].map(y => at(ring(.19, .0035, { tone: .3 }, 72), 0, y, 0)));
  const liner = group(...windowed(k, { R: .1585, r: .15, a: -.62, b: .56, y0: -.47, y1: .41, open: open - .3 }, { tone: .98 }));
  // One section of the inner frame. Local -x becomes the top and local +z the front, the two faces that the window shows.
  const fr = [], bd = [], md = [], co = [], sl = .255;
  fr.push(cyl(.143, .143, .012, {}, 56), at(cyl(.143, .143, .012, {}, 56), 0, sl - .012, 0), ...[0, 1, 2, 3].map(i => at(cyl(.009, .009, sl, {}, 12), Math.sin(i * TAU / 4 + .785) * .128, 0, Math.cos(i * TAU / 4 + .785) * .128)));
  bd.push(at(box(.165, sl - .024, .165), 0, .012, 0));
  const front = o => o, top = o => turn(o, 0, -Math.PI / 2, 0), face = .0825;
  for (const x of [-.045, .045]) for (const y of [.03, .1, .17]) md.push(front(at(box(.05, .046, .02), x, y, face + .009)));              // pump laser packages
  for (let i = 0; i < 9; i++) md.push(front(at(box(.006, .2, .018), -.012 + i * .003 - (i % 2) * .0001, .025, face + .006)));
  md.push(top(at(turn(washer(.066, .058, .03, {}, 48), Math.PI / 2), 0, .1275, face)), top(at(turn(cyl(.022, .022, .034, {}, 32), Math.PI / 2), 0, .1275, face)), top(at(box(.03, .02, .02), .055, .02, face + .01)), top(at(box(.03, .02, .02), -.055, .02, face + .01)));
  for (let i = 0; i < 4; i++) co.push(top(at(turn(ring(.031 + i * .0072, .0038, {}, 48), Math.PI / 2), 0, .1275, face + .012)));             // erbium fiber coil
  // Both end discs carry a cable gland in the middle, nuts on the rods and slots for the fibers.
  md.push(at(washer(.03, .018, .006, {}, 32), 0, sl, 0), ...around(4, .128, sl, TAU / 8).map(p => at(cyl(.015, .015, .007, {}, 6), ...p.slice(0, 3)))); bd.push(...around(4, .09, sl).map(p => at(turn(box(.05, .003, .016), 0, p[3], 0), ...p.slice(0, 3))));
  const tones = [[fr, { tone: .72 }], [bd, { tone: .22 }], [md, { tone: .92 }], [co, { tone: .5, accent: 1 }]].map(([o, h]) => [weld(group(o)), h]), sect = ys => group(tones.map(([m, h]) => many(m, ys.map(y => [0, y, 0]), h)));
  const slots = [-.505, -.235, .035, .305], rubber = many(washer(.15, .1, .013, {}, 48), slots.slice(1).map(y => [0, y - .0142, 0]), { tone: .1 });
  const cap = group(revolve([[0, -.07], [.142, -.07], [.142, -.02], [.156, -.02], [.156, .008], [.146, .014], [.138, .05], [.115, .09], [.08, .118], [.05, .128], [.05, .136], [0, .136]], { crease: .8 }, { tone: .9 }, 72), many(washer(.151, .141, .0095, {}, 64), [0, 1, 2].map(i => [0, -.064 + i * .0145, 0]), { tone: .1 }),
    many(box(.05, .022, .014), around(12, .159, -.012), { tone: .75 }), weld(group(at(cyl(.034, .034, .02, {}, 6), 0, .136, 0), at(cyl(.022, .022, .04), 0, .156, 0), at(cyl(.027, .027, .012), 0, .19, 0)), { tone: .55 }), at(cyl(.01, .01, .02, { tone: .6, accent: 1 }), 0, .2, 0));
  const breech = group(revolve([[.138, 0], [.156, 0], [.156, .034], [.138, .034]], {}, { tone: .7 }, 72), many(box(.046, .022, .015), around(12, .16, .006, TAU / 24), { tone: .85 }), many(box(.04, .012, .012), around(12, .144, .031), { tone: .85 }));
  const far = turn(at(group(bell(k), at(gimbal(k), 0, .165, 0), at(limiter(k, .74, 10, .084, .046), 0, .25, 0), at(stub(k, .32), 0, .97, 0)), 0, .79, 0), Math.PI);
  const row = (o, d) => ({ node: lay(o), explode: [d, 0, 0] });
  return assembly({ id: 'repeater', name: 'Submarine repeater', dims: [4.32, .38, .38], parts: [
    { name: 'Pressure housing', note: 'A beryllium copper vessel keeps out the sea at depths of up to about 8,000 m.', ...row(housing, -1.1) },
    { name: 'Insulating liner', note: 'Keeps the electronics, which are at the cable voltage, apart from the grounded housing.', ...row(liner, -1.1) },
    { name: 'Inner frame', note: 'Holds the amplifier sections and leads their heat to the housing.', ...row(group(sect(slots.slice(0, 3)), rubber), -1.1) },
    { name: 'Amplifier section', note: 'Pump lasers feed coils of erbium-doped fiber, which amplify the light passing through.', node: at(lay(sect([0])), -sl / 2, 0, 0), at: [slots[3] + sl / 2, 0, 0], explode: [[-1.1, 0, 0], [-1.1, .62, 0], [.3, .62, 0]] },
    { name: 'C-ring', note: 'A metal ring that the end cap squeezes to make the first seal.', ...row(at(ring(.15, .0065, { tone: .95 }, 72), 0, .705, 0), -.52) },
    { name: 'End cap', note: 'Closes the vessel. Fiber and power pass through the gland in its center.', ...row(at(cap, 0, .745, 0), -.21) },
    { name: 'Breech ring', note: 'Turns to lock the end cap in the vessel, like the breech of a gun.', ...row(at(breech, 0, .757, 0), .27) },
    { name: 'Bell housing', note: 'Carries the pull of the cable around the seals and into the vessel.', ...row(at(bell(k), 0, .79, 0), .67) },
    { name: 'Gimbal', note: 'Lets the cable swing when the repeater goes over the wheel of a ship.', ...row(at(gimbal(k), 0, .955, 0), .89) },
    { name: 'Bend limiter', note: 'Interlocked rings stop the cable from bending too sharply at the housing.', ...row(at(limiter(k, .74, 10, .084, .046), 0, 1.04, 0), 1.05) },
    { name: 'Sea cable', note: 'Runs to the next repeater, about 60 to 100 km away.', ...row(at(stub(k, .32), 0, 1.76, 0), 1.16) },
    { name: 'Second end', note: 'The other side has the same parts.', node: at(group(lay(far)), .79, 0, 0), at: [-.79, 0, 0], explode: [[-1.45, 0, 0], [-1.45, -.85, 0], [.6, -.85, 0]] },
    { name: 'Center line', note: 'Draws the full center line of the drawing.', node: new T.Group(), at: [.1, 0, 0], explode: [3, 0, 0], call: false },
  ] });
};
