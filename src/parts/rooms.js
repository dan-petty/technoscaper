// Twelve rooms where people play, from the bar with Pong to an open city. A room is 4.4 wide (x) and 3.1 deep (z) and stands on y = 0. The people with the bright shirts play, the others look on.
import { icons } from './icons.js';
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
export const ROOM = { w: 4.4, d: 3.1, wall: 1.5 };
const BACK = -ROOM.d / 2;

/** The things that stand in more than one room. */
const things = k => {
  const { T, group, at, turn, box, slab, cyl, ball, bar, many, tube, washer, extrude, KIND } = k, sig = { kind: KIND.signal, tone: .6 }, dark = { kind: KIND.screen, tone: .15 };
  const front = (r, h, hint, seg = 28) => turn(cyl(r, r, h, hint, seg), H, 0, 0);
  /** The same ball with fewer faces. The icon keeps it scaled and moved, so the new one is fitted into the old box. */
  const plainer = g => { const { radius, phiStart, phiLength, thetaStart, thetaLength } = g.parameters, o = new T.SphereGeometry(radius, 16, 10, phiStart, phiLength, thetaStart, thetaLength), size = x => { x.computeBoundingBox(); return [x.boundingBox.getSize(new T.Vector3()), x.boundingBox.getCenter(new T.Vector3())]; }, [a, p] = size(g), [b, q] = size(o); return o.translate(-q.x, -q.y, -q.z).scale(a.x / b.x, a.y / b.y, a.z / b.z).translate(p.x, p.y, p.z); };
  /** A person. `plays`: a bright shirt. `hair`: another tone. The head is small here, so it gets fewer faces than in an icon. */
  const person = (plays, s = 1, hair) => { const o = icons.user(k); o.traverse(m => { if (m.geometry?.type === 'SphereGeometry') m.geometry = plainer(m.geometry); if (m.userData.kind === KIND.signal && !plays) m.userData = { ...m.userData, kind: KIND.solid, tone: .5 }; else if (hair != null && m.userData.tone != null && m.userData.tone < .1) m.userData = { ...m.userData, tone: hair }; }); o.scale.setScalar(s); return o; };
  /** The back wall, and things that hang on it with their back at z = 0. */
  const wall = (tone, ...on) => group(at(box(ROOM.w, ROOM.wall, .08, t(tone)), 0, 0, BACK + .04), at(group(...on), 0, 0, BACK + .08));
  /** A screen that looks to the front: w x h, its lower edge at y = 0, its face at z = 0. */
  const face = (w, h, ...on) => group(at(box(w, h, .02, dark), 0, 0, -.01), at(group(...on), 0, 0, .012));
  /** Flat squares on a screen: [x, y, w, h]. */
  const marks = (list, hint) => many(box(1, 1, .012), list.map(([x, y, w, h]) => [x, y, 0, 0, w, h, 1]), hint);
  /** A deep television with a tube, its screen on the left and two knobs on the right. */
  const tube1 = (w, h, tone, ...on) => group(at(box(w, h, .5, t(tone)), 0, 0, -.25), at(face(w - .3, h - .14, ...on), -.1, .07, .012), ...[.72, .5].map(y => at(front(.045, .03, t(.92), 18), w / 2 - .09, h * y, 0)));
  /** A flat television on its foot. */
  const flat = (w, h, ...on) => group(at(box(w, h, .05, t(.25)), 0, .1, -.03), at(slab(w * .4, .03, .24, .05, t(.3)), 0, 0, -.02), at(box(.08, .1, .05, t(.3)), 0, .02, -.03), at(face(w - .07, h - .07, ...on), 0, .135, .0));
  /** A seat for n people that looks to the left. */
  const sofa = (n, tone = .6) => { const l = n * .62 + .1; return group(at(box(.62, .26, l, t(tone)), 0, .04, 0), at(slab(.2, .66, l, .05, t(tone - .12)), .36, .04, 0), ...[-1, 1].map(s => at(box(.72, .4, .1, t(tone - .06)), .02, .04, s * (l / 2 + .05)))); };
  const sit = (o, x, z) => at(o, x, -.02, z);
  const table = (w, d, h, tone = .8) => group(at(box(w, .05, d, t(tone)), 0, h - .05, 0), many(box(.06, h - .05, .06), [-1, 1].flatMap(a => [-1, 1].map(b => [a * (w / 2 - .06), 0, b * (d / 2 - .06)])), t(.3)));
  const rug = (w, d, accent) => at(box(w, .012, d, { tone: .7, accent, cast: false }), 0, 0, 0);
  /** A case with a game in it, standing. */
  const game = (tone, accent) => group(box(.05, .26, .2, t(tone, accent)), at(box(.008, .14, .13, t(.96)), .026, .07, 0));
  const disc = r => group(washer(r, r * .14, .012, t(.9), 40), at(washer(r * .88, r * .45, .004, t(.6, 1), 40), 0, .012, 0));
  /** A controller that lies flat. */
  const pad = (w = .26) => group(slab(w, .04, w * .5, .02, t(.3)), at(box(w * .24, .012, w * .08, t(.95)), -w * .28, .04, 0), at(box(w * .08, .012, w * .24, t(.95)), -w * .28, .04, 0), many(cyl(.016, .016, .014, {}, 12), [[w * .2, .04, .01], [w * .34, .04, -.01]], sig));
  const wire = (pts, hint = t(.15), r = .014) => tube(pts, r, hint, pts.length * 5, 5);
  return { ...k, sig, dark, front, person, wall, face, marks, tube1, flat, sofa, sit, table, rug, game, disc, pad, wire, H, TAU, extrude, ball, bar };
};

/** id: kit => the room without its floor. */
export const rooms = {
  // A machine in the corner of a bar. Two people play, and a quarter of a dollar pays for it.
  bar: k => {
    const { group, at, box, cyl, many, wall, face, marks, person, front, sig, turn, slab } = things(k);
    const pong = group(at(box(.78, .74, .62, t(.5, 2)), 0, 0, -.31), at(box(.78, .2, .8, t(.35)), 0, .74, -.22), at(box(.78, .74, .5, t(.5, 2)), 0, .94, -.37), at(face(.62, .5, marks(times(9, i => [0, .02 + i * .054, .014, .03]), t(.9)), marks([[-.24, .28, .03, .12], [.24, .1, .03, .12]], t(.97)), marks([[.1, .24, .035, .035]], sig)), 0, 1.04, -.108), many(cyl(.05, .05, .05, {}, 18), [[-.2, .94, .06], [.2, .94, .06]], t(.95)), at(box(.16, .2, .02, t(.9)), 0, .32, .01), at(box(.014, .07, .012, t(.05)), 0, .39, .022));
    const counter = group(box(1.5, .66, .42, t(.45)), at(box(1.6, .05, .54, t(.9)), 0, .66, .02), many(cyl(.05, .04, .13, {}, 16), [[-.5, .71, .1], [.1, .71, .05], [.55, .71, .12]], { kind: k.KIND.glass, tone: .8 })), stool = () => group(cyl(.11, .11, .02, t(.3), 20), cyl(.018, .018, .42, t(.3), 10), at(cyl(.13, .13, .05, t(.7), 24), 0, .42, 0));
    const shelf = group(at(box(1.3, .03, .14, t(.35)), 0, 0, .07), many(cyl(.035, .035, .17, {}, 14), times(7, i => [-.54 + i * .18, .03, .07]), t(.3)), many(cyl(.014, .014, .07, {}, 10), times(7, i => [-.54 + i * .18, .2, .07]), t(.3))), coin = group(front(.13, .03, t(.9), 32), at(front(.085, .008, t(.5), 28), 0, 0, .03));
    return group(wall(.62, at(shelf, 1.15, 1.02, 0)), at(pong, -.95, 0, BACK + .78), at(counter, 1.2, 0, -.62), at(person(false), 1.2, .1, -1.1), ...[.75, 1.45].map(x => at(stool(), x, 0, .1)), at(person(true), -.2, 0, .12), at(person(true), -1.72, 0, .02), at(turn(coin, 0, .4, 0), -.95, .15, .62), at(slab(.3, .02, .16, .03, t(.3)), -.95, 0, .63));
  },
  // The first console at home: three dots and a line. The plastic sheet on the glass is the playing field.
  sofa: k => {
    const { group, at, box, wall, tube1, marks, person, sofa, sit, rug, wire, slab, cyl, sig, KIND, many, bar } = things(k);
    const tv = tube1(1.35, .86, .42, marks([[0, .0, .014, .7]], t(.95)), marks([[-.4, .36, .06, .06], [.38, .22, .06, .06]], t(.97)), marks([[.12, .44, .05, .05]], sig)), legs = many(cyl(.03, .02, .3, {}, 10), [[-.55, 0, -.06], [.55, 0, -.06], [-.55, 0, -.44], [.55, 0, -.44]], t(.3));
    const sheet = group(at(box(1.05, .015, .03, t(.3, 3)), 0, .72, 0), at(box(1.05, .015, .03, t(.3, 3)), 0, .01, 0), ...[-.51, .51].map(x => at(box(.015, .72, .03, t(.3, 3)), x, .01, 0)), ...[-.3, .3].map(x => at(box(.014, .5, .02, t(.3, 3)), x, .12, 0)), ...[.12, .6].map(y => at(box(.6, .014, .02, t(.3, 3)), 0, y, 0)));
    const box0 = group(slab(.5, .1, .34, .05, t(.96)), at(box(.24, .012, .1, t(.15)), 0, .1, -.04)), knob = () => group(box(.16, .1, .22, t(.95)), ...[-1, 1].map(s => at(k.turn(cyl(.035, .035, .04, t(.3), 16), 0, 0, -H * s), s * .08, .06, .02)));
    const lamp = group(cyl(.14, .14, .03, t(.3), 24), cyl(.016, .016, 1.05, t(.3), 10), at(k.cyl(.2, .12, .24, t(.96), 28), 0, 1.0, 0)), frame = group(at(box(.5, .38, .03, t(.3)), 0, 0, .015), at(box(.42, .3, .01, t(.95)), 0, .04, .034));
    return group(wall(.78, at(frame, .7, .82, 0)), at(rug(2.1, 1.5, 2), -.1, .0, .3), at(group(legs, at(tv, 0, .28, 0), at(sheet, -.1, .35, .1)), -1.05, 0, BACK + .68), at(lamp, 1.85, 0, -1.2), at(sofa(2, .6), 1.35, 0, .32), at(person(true), 1.25, .0, .02), at(person(true), 1.25, .0, .64),
      at(box0, -.75, .012, .25), at(knob(), .25, .012, .0), at(knob(), .25, .012, .72), wire([[-.5, .05, .22], [-.15, .03, .05], [.15, .05, .02]]), wire([[-.5, .05, .3], [-.15, .03, .62], [.15, .05, .72]]), wire([[-.9, .06, .1], [-1.15, .03, -.3], [-1.1, .3, -.7]]), many(box(.2, .008, .1), times(4, i => [-.5 + i * .06, .014 + i * .009, .88 + i * .03, i * .3]), t(.97, 0)), bar([-.02, .05, .98], [-.02, .1, .98], .035, sig, 4));
  },
  // Type the program from a magazine, or write one. The family television is the screen.
  typed: k => {
    const { group, at, box, wall, tube1, marks, person, table, wire, turn, slab, many, cyl, sig, extrude } = things(k);
    const tv = tube1(.9, .66, .35, marks([[-.14, .42, .24, .03], [-.1, .35, .32, .03], [-.17, .28, .18, .03], [-.08, .21, .36, .03], [-.2, .14, .12, .03]], t(.95)), marks([[-.21, .06, .05, .05]], sig)), wedge = group(at(turn(extrude([[-.16, 0], [.16, 0], [.16, .03], [-.16, .1]], .66, t(.9)), 0, -H, 0), 0, 0, 0), at(turn(many(box(.045, .025, .045), times(33, i => [-.27 + i % 11 * .054, 0, -.055 + Math.floor(i / 11) * .055]), t(.2)), .2, 0, 0), 0, .075, .01));
    const mag = group(...[-1, 1].map(s => at(turn(group(box(.24, .012, .32, t(.98)), many(box(.18, .004, .014), times(9, i => [0, .012, -.12 + i * .03]), t(.25))), 0, 0, s * .12), s * .12, .02, 0))), bed = group(at(box(.95, .24, 1.9, t(.4)), 0, .0, 0), at(slab(.9, .14, 1.8, .06, t(.95)), 0, .24, .02), at(slab(.92, .05, 1.2, .05, t(.6, 1)), 0, .36, .32), at(slab(.62, .1, .32, .05, t(.99)), 0, .36, -.66));
    const poster = group(at(box(.5, .66, .015, t(.95)), 0, 0, .008), at(box(.44, .26, .01, t(.15)), 0, .34, .018), at(extrude([[-.1, 0], [.1, 0], [0, .2]], .012, sig), 0, .38, .024), many(box(.34, .025, .01), [[0, .22, .02], [0, .15, .02], [0, .08, .02]], t(.5))), tape = group(box(.2, .07, .3, t(.3)), at(box(.15, .012, .1, t(.9)), 0, .07, -.04));
    return group(wall(.82, at(poster, .55, .62, 0)), at(table(2.1, .95, .52), -1.0, 0, -.9), at(tv, -1.35, .52, -1.0), at(wedge, -1.2, .52, -.63), at(mag, -.42, .52, -.68), at(tape, -.35, .52, -1.12), at(person(true, .95), -.55, 0, .0), at(group(cyl(.18, .18, .03, t(.25), 24), cyl(.02, .02, .2, t(.25), 10)), -.55, 0, .1), at(bed, 1.5, 0, -.3), wire([[-1.5, .6, -.8], [-1.72, .55, -.78], [-1.7, .58, -1.1]]), at(turn(group(box(.24, .012, .3, t(.6, 2)), at(box(.18, .01, .06, t(.98)), 0, .012, -.08)), 0, .5, 0), .3, 0, .75), at(turn(group(box(.24, .012, .3, t(.6, 3)), at(box(.18, .01, .06, t(.98)), 0, .012, -.08)), 0, -.3, 0), .62, .0, .95));
  },
  // Each game is a thing that you own. You put it in, lend it, and swap it in the school yard.
  cartridge: k => {
    const { group, at, box, wall, tube1, marks, person, rug, wire, game, turn, cyl, pad, sig, many, extrude } = things(k), px = .06;
    const scene = [marks(times(16, i => [-.45 + i * .06, .0, .056, .056]), t(.7)), marks([[-.3, .2], [-.24, .2], [-.18, .2], [.12, .3], [.18, .3]].map(([x, y]) => [x, y, .056, .056]), t(.85)), marks([[.3, .06], [.3, .12], [.36, .06]].map(([x, y]) => [x, y, .056, .056]), t(.5)), marks([[-.03, .36, .056, .056], [-.03, .42, .05, .05]], sig)];
    const tv = group(at(box(1.5, .3, .5, t(.5)), 0, 0, -.25), at(tube1(1.35, .84, .25, ...scene), 0, .3, 0)), nes = group(box(.6, .07, .42, t(.3)), at(box(.62, .1, .44, t(.9)), 0, .07, 0), at(box(.32, .07, .02, t(.05)), -.06, .09, .215), at(box(.26, .03, .2, t(.35)), -.06, .1, .24)), rack = group(at(box(1.1, .04, .26, t(.35)), 0, 0, .13), ...times(8, i => at(game(.35 + i % 3 * .25, i === 4 ? 1 : 0), -.44 + i * .125, .04, .13)));
    const big = group(extrude([[-.15, 0], [.15, 0], [.15, .3], [-.15, .3]], .06, t(.35)), at(box(.22, .16, .01, t(.96)), 0, .08, .034), at(box(.2, .05, .03, t(.6, 1)), 0, -.05, 0)), yard = at(group(person(false, .86), at(turn(big, 0, .5, 0), -.42, .42, .1)), 1.55, 0, .35);
    return group(wall(.7, at(rack, 1.05, .78, 0)), at(rug(2.3, 1.4, 1), -.2, 0, .55), at(tv, -1.1, 0, BACK + .62), at(nes, -.85, .012, .12), at(person(true, .8), .55, .012, -.1), at(person(true, .8), .0, .012, .75), at(pad(.28), .05, .012, -.05), at(pad(.28), -.6, .012, .85), wire([[-.75, .06, .36], [-.7, .03, .6], [-.62, .05, .76]]), wire([[-.6, .06, .36], [-.3, .03, .2], [-.05, .05, .0]]), wire([[-.9, .06, -.1], [-1.0, .03, -.4], [-1.0, .2, -.62]]), yard, many(cyl(.03, .03, .01, {}, 12), [[1.9, 0, 1.2]], t(.4)));
  },
  // No television any more. Two players, two small machines and one cable between them.
  pocket: k => {
    const { group, at, box, person, wire, slab, cyl, ball, marks, many, sig, front, turn } = things(k);
    const brick = () => group(at(slab(.34, .56, .1, .04, t(.8)), 0, 0, 0), at(box(.28, .24, .012, t(.35)), 0, .27, .056), at(box(.2, .17, .012, { kind: k.KIND.screen, tone: .3 }), 0, .305, .062), at(marks([[-.05, 0, .03, .03], [-.02, 0, .03, .03], [-.02, .03, .03, .03], [.04, .0, .03, .06]], t(.9)), 0, .33, .07), at(box(.1, .03, .012, t(.15)), -.08, .15, .056), at(box(.03, .1, .012, t(.15)), -.08, .115, .056), ...[[.04, .13], [.1, .17]].map(([x, y]) => at(front(.025, .014, sig, 14), x, y, .05)));
    const bench = group(many(box(2.3, .05, .13), [[0, .32, -.15], [0, .32, 0], [0, .32, .15]], t(.6)), many(box(2.3, .11, .04), [[0, .5, -.27], [0, .66, -.27]], t(.6)), many(box(.07, .32, .4), [[-.9, 0, 0], [.9, 0, 0]], t(.25)), many(box(.06, .5, .05), [[-.9, .3, -.24], [.9, .3, -.24]], t(.25)));
    const stop = group(cyl(.11, .11, .03, t(.3), 20), cyl(.025, .025, 1.4, t(.3), 12), at(box(.42, .3, .04, t(.5, 1)), 0, 1.12, 0), at(box(.3, .07, .05, t(.97)), 0, 1.26, 0), at(box(.3, .05, .05, t(.97)), 0, 1.17, 0)), tree = () => group(cyl(.07, .05, .55, t(.3), 12), at(ball(.42, t(.6, 2), 28), 0, .9, 0), at(ball(.28, t(.6, 2), 24), .26, .66, .12), at(ball(.25, t(.6, 2), 24), -.27, .7, .1));
    return group(at(box(ROOM.w, .02, .8, { tone: .65, cast: false }), 0, 0, 1.1), at(tree(), -1.6, 0, -1.0), at(tree(), 1.75, 0, -1.15), at(bench, 0, 0, -.45), at(person(true), -.62, .05, -.32), at(person(true), .62, .05, -.32), at(turn(brick(), -.35, 0, 0), -.62, .5, .14), at(turn(brick(), -.35, 0, 0), .62, .5, .14), wire([[-.44, .72, .12], [-.25, .42, .25], [.1, .36, .28], [.44, .72, .12]], sig, .024), at(stop, -1.85, 0, .45));
  },
  // Carry your computer to a friend and join the two with a cable.
  network: k => {
    const { group, at, box, wall, face, marks, person, table, wire, slab, cyl, many, sig, turn, extrude } = things(k);
    const hall = (s) => [extrude([[-.29, 0], [.29, 0], [.1, .16], [-.1, .16]], .01, t(.55)), extrude([[-.29, .46], [-.1, .3], [.1, .3], [.29, .46]], .01, t(.35)), at(extrude([[-.1, .16], [.1, .16], [.1, .3], [-.1, .3]], .012, t(.15)), 0, 0, 0), marks([[s * .03, .15, .05, .09]], sig), marks([[0, .0, .05, .08]], t(.97))];
    const pc = s => group(at(box(.66, .17, .56, t(.9)), 0, 0, -.1), at(box(.2, .03, .02, t(.3)), .16, .09, .19), at(box(.62, .54, .46, t(.88)), 0, .2, -.14), at(box(.64, .56, .04, t(.95)), 0, .19, .1), at(face(.58, .46, ...hall(s)), 0, .24, .13), at(group(slab(.58, .035, .2, .02, t(.92)), many(box(.03, .012, .03), times(36, i => [-.23 + i % 12 * .042, .035, -.05 + Math.floor(i / 12) * .045]), t(.4))), 0, 0, .36), at(slab(.08, .04, .12, .035, t(.95)), .4, 0, .38));
    const pizza = group(box(.56, .03, .56, t(.9)), at(turn(box(.56, .03, .56, t(.9)), -1.15, 0, 0), 0, .25, -.38), at(cyl(.24, .24, .015, t(.6, 2), 32), 0, .03, 0), many(cyl(.03, .03, .01, {}, 12), [[.08, .046, .1], [-.1, .046, .04], [.02, .046, -.11], [.14, .046, -.05]], sig)), can = () => cyl(.045, .045, .16, t(.5, 1), 16);
    return group(wall(.6, at(group(box(.5, .4, .02, t(.1)), at(box(.44, .34, .01, t(.3)), 0, .03, .015)), 1.75, .9, .01)), at(table(3.3, .95, .5), -.45, 0, -.95), at(pc(-1), -1.5, .5, -1.0), at(pc(1), .25, .5, -1.0), at(person(true), -.9, 0, .0), at(person(true), .85, 0, .0), wire([[-1.2, .58, -1.2], [-.9, .53, -1.28], [-.5, .53, -1.28], [-.1, .58, -1.2]], sig, .026), at(pizza, -.1, .0, 1.0), at(can(), .55, 0, .95), at(can(), .72, 0, 1.12), at(person(false), 1.75, 0, -.35));
  },
  // Three dimensions and film scenes, on discs. A small card keeps your place.
  disc: k => {
    const { group, at, box, wall, tube1, marks, person, sofa, sit, wire, slab, cyl, many, sig, turn, extrude, disc, pad, rug } = things(k);
    const road = [extrude([[-.55, 0], [.55, 0], [.06, .36], [-.06, .36]], .01, t(.45)), marks([[0, .02, .05, .08], [0, .14, .035, .06], [0, .24, .02, .04]], t(.97)), marks([[-.42, .3, .14, .34], [-.25, .33, .1, .2], [.26, .33, .1, .24], [.43, .3, .14, .4]], t(.75)), at(extrude([[-.1, 0], [.1, 0], [.08, .06], [.04, .1], [-.04, .1], [-.08, .06]], .02, sig), .08, .05, .01)];
    const tv = group(at(box(1.7, .32, .55, t(.35)), 0, 0, -.27), at(tube1(1.62, .9, .2, ...road), 0, .32, 0)), ps = group(slab(.5, .09, .36, .03, t(.75)), at(cyl(.16, .16, .006, t(.15), 36), 0, .09, 0), at(disc(.14), 0, .1, 0), at(turn(cyl(.17, .17, .02, t(.8), 36), -1.2, 0, 0), 0, .27, -.2), at(box(.07, .03, .06, t(.5, 1)), -.12, .05, .19));
    const pile = group(...times(3, i => at(turn(group(box(.3, .035, .28, t(.25)), at(box(.24, .006, .22, t(.9 - i * .2)), 0, .035, 0)), 0, i * .35 - .2, 0), 0, i * .042, 0))), card = group(slab(.2, .03, .26, .02, t(.85)), at(box(.12, .008, .12, t(.5, 1)), 0, .03, .02));
    return group(wall(.72, at(group(box(.7, .5, .02, t(.3)), at(box(.62, .42, .01, t(.9)), 0, .04, .015)), 1.1, .8, .01)), at(rug(1.7, 1.5, 1), .0, 0, .45), at(tv, -1.05, 0, BACK + .68), at(ps, -.95, 0, .05), at(pad(.34), .2, .012, .35), wire([[-.75, .05, .22], [-.4, .03, .5], [.03, .05, .4]]), at(sofa(2, .5), 1.4, 0, .35), at(person(true), 1.3, 0, .06), at(person(false), 1.3, 0, .68), at(pile, -.55, .0, .95), at(card, .1, .012, .95));
  },
  // Each one sits alone at home, and they still play and talk together.
  online: k => {
    const { group, at, box, flat, marks, person, wire, slab, cyl, sig, ring, turn, bar, ball, sofa } = things(k), w = 1.75;
    const head = () => group(at(turn(ring(.19, .028, t(.2), 32), H, 0, 0), 0, .9, 0), ...[-1, 1].map(s => at(turn(cyl(.07, .07, .05, t(.2), 18), 0, 0, -H), s * .2 - .025, .88, 0)), bar([.2, .84, .03], [.1, .78, .19], .016, sig, 8));
    const home = (tone, accent, s) => group(at(box(w, ROOM.wall, .08, t(tone)), 0, 0, BACK + .04), at(box(w, .03, ROOM.d - .1, { tone: tone + .15, accent, cast: false }), 0, 0, 0), at(box(1.2, .26, .4, t(.35)), -.15, .03, BACK + .32), at(flat(1.15, .7, marks([[0, .0, 1.05, .16]], t(.5)), marks([[-.25 * s, .17, .08, .2], [-.3 * s, .1, .05, .1]], t(.9)), marks([[.22 * s, .17, .08, .2]], sig)), -.15, .29, BACK + .34), at(box(.3, .08, .26, t(.15)), .5, .03, BACK + .74), at(group(person(true), head()), .3, .03, .5));
    const P = [[-1.02, 1.05, .55], [-.75, 1.75, .3], [0, 2.1, .1], [.95, 1.85, .2], [1.45, 1.1, .5]], globe = group(cyl(.1, .14, .05, t(.3), 20), at(ball(.17, t(.7, 1), 28), 0, .22, 0), at(ring(.172, .008, t(.97), 32), 0, .22, 0), at(turn(ring(.172, .008, t(.97), 32), H, 0, 0), 0, .22, 0));
    return group(at(home(.7, 1, 1), -1.3, 0, 0), at(home(.5, 2, -1), 1.3, 0, 0), wire(P, sig, .03), at(globe, 0, 0, .9));
  },
  // The body is the controller. Grandparents win, too.
  body: k => {
    const { group, at, box, wall, flat, marks, person, sofa, wire, slab, cyl, ball, many, sig, turn, extrude, table, bar } = things(k);
    const lane = [extrude([[-.42, 0], [.42, 0], [.12, .42], [-.12, .42]], .01, t(.8, 2)), many(cyl(.02, .026, .1, {}, 12), [[-.07, .42, .02], [-.025, .42, .02], [.025, .42, .02], [.07, .42, .02], [-.045, .47, .02], [.0, .47, .02], [.045, .47, .02]], t(.98)), at(ball(.05, sig, 20), .03, .2, .03)];
    const arm = (o, up) => group(o, at(turn(slab(.11, .4, .11, .04, t(.8)), 0, 0, up), -.24, .62, .04), at(turn(box(.07, .2, .05, t(.97)), 0, 0, up), -.24 - Math.sin(up) * .42, .62 + Math.cos(up) * .4, .04));
    const swing = wire(times(9, i => { const a = -.5 + i * .24; return [-.02 - Math.sin(a) * .8 - .1, .55 + Math.cos(a) * .62, .2]; }), sig, .022);
    return group(wall(.86, at(group(box(.5, .06, .1, t(.4)), many(cyl(.05, .04, .1, {}, 14), [[-.14, .06, .06], [.1, .06, .06]], t(.7, 3))), 1.4, 1.0, .05)), at(table(1.7, .45, .34, .95), -1.05, 0, BACK + .42), at(flat(1.55, .88, ...lane), -1.05, .34, BACK + .45), at(box(.07, .2, .24, t(.97)), .0, .0, BACK + .35), at(group(arm(person(true, 1, .97), .9), swing), .05, 0, .5), at(sofa(2, .7), 1.6, 0, -.3), at(person(false, 1, .97), 1.5, 0, -.6), at(person(false), 1.5, 0, .02), at(table(.5, .8, .24, .6), 1.55, 0, 1.12));
  },
  // A game for the two minutes in the train. It costs nothing, and it asks for money all the time.
  phone: k => {
    const { group, at, box, wall, person, slab, cyl, many, sig, turn, front, extrude } = things(k), C = [t(.5, 1), t(.5, 2), t(.5, 3), t(.25), sig];
    const grid = times(30, i => [i % 5, Math.floor(i / 5)]), of = c => grid.filter(([x, y]) => (x * 2 + y * 3 + (x * y) % 2) % 5 === c), big = group(at(slab(.92, 1.72, .1, .08, t(.15)), 0, 0, 0), at(box(.8, 1.5, .012, t(.97)), 0, .11, .056), ...C.map((h, c) => many(slab(.115, .115, .03, .03), of(c).map(([x, y]) => [-.28 + x * .14, .42 + y * .145, .06]), h)), at(box(.6, .16, .03, sig), 0, .17, .066), at(box(.3, .035, .012, t(.98)), 0, .232, .088));
    const coin = group(cyl(.13, .13, .035, t(.85, 2), 18), at(cyl(.09, .09, .006, t(.95), 14), 0, .035, 0)), coins = group(...[[0, 0, 5], [.3, .08, 3], [.12, .3, 2]].flatMap(([x, z, n]) => times(n, i => at(coin.clone(), x, i * .042, z))));
    const seat = group(at(box(.55, .1, 2.3, t(.5, 1)), 0, .3, 0), at(box(.1, .6, 2.3, t(.5, 1)), .3, .34, 0), many(box(.4, .3, .08), [[0, 0, -.9], [0, 0, .9]], t(.3))), small = () => turn(box(.1, .2, .02, t(.1)), -.5, 0, 0), win = group(box(1.5, .66, .02, t(.25)), at(box(1.4, .56, .01, t(.85)), 0, .05, .015), many(box(.16, .3, .012), [[-.5, .05, .02], [-.2, .05, .02, 0, 1, 1.4, 1], [.25, .05, .02, 0, 1, .8, 1], [.5, .05, .02, 0, 1, 1.2, 1]], t(.6)));
    return group(wall(.75, at(win, 1.2, .66, 0)), at(turn(big, -.1, 0, 0), -1.25, .0, -.9), at(coins, -1.1, 0, .2), at(seat, 1.35, 0, .1), ...[[-.7, true], [.05, false], [.8, true]].map(([z, p]) => at(group(person(p), ...(p ? [at(small(), -.3, .55, .22)] : [])), 1.2, .02, z)), at(cyl(.025, .025, 1.5, t(.6), 12), -.1, 0, .45), at(group(person(true), at(small(), -.28, .55, .22)), .2, 0, .75));
  },
  // Ten people play. Millions watch.
  stage: k => {
    const { group, at, box, wall, face, marks, person, slab, cyl, ball, many, sig, extrude, dark } = things(k);
    const map = [marks([[0, .05, 2.5, .05], [0, .68, 2.5, .05]], t(.5)), marks([[-.8, .2, .2, .3], [-.5, .36, .14, .14], [.6, .2, .14, .2], [.9, .4, .2, .2]], t(.7)), at(extrude([[0, -.22], [.2, 0], [0, .22], [-.2, 0]], .02, sig), .05, .42, 0), marks([[-1.1, .2, .12, .4]], t(.5, 1)), marks([[1.14, .2, .12, .4]], t(.5, 2))];
    const desk = (accent) => group(box(1.3, .3, .3, t(.4, accent)), many(box(.2, .16, .03), times(5, i => [-.5 + i * .25, .3, .02]), t(.12))), crowd = times(4, r => times(9 - r % 2, i => [-1.95 + i * .47 + (r % 2) * .23, 0, .42 + r * .3])).flat();
    return group(wall(.25), at(box(ROOM.w, .2, 1.45, t(.35)), 0, 0, BACK + .8), at(box(ROOM.w, .03, .03, sig), 0, .16, BACK + 1.54), at(face(2.9, .86, ...map), 0, .78, BACK + .12), ...[-1.25, 1.25].map((x, s) => group(at(desk(s ? 2 : 1), x, .2, -.42), many(ball(.085, {}, 10), times(5, i => [x - .5 + i * .25, .68, -.72]), t(.45)), many(slab(.19, .3, .13, .04, {}, 3), times(5, i => [x - .5 + i * .25, .34, -.72]), sig))),
      many(ball(.11, {}, 10), crowd.map(([x, , z]) => [x, .5 - (z - .42) * .25, z]), t(.3)), many(slab(.3, .36, .18, .06, {}, 2), crowd.map(([x, , z]) => [x, .02 - (z - .42) * .1, z]), t(.62)), ...[[-.55, .72], [.85, 1.02]].map(([x, z]) => at(box(.34, .22, .02, t(.96)), x, .68, z)), ...[[-.55, .72], [.85, 1.02]].map(([x, z]) => at(box(.2, .05, .03, sig), x, .76, z)));
  },
  // A whole city that goes on without you. The box from the shop holds only a code.
  city: k => {
    const { group, at, box, person, slab, cyl, many, sig, turn, extrude, pad, wire, bar, ball, KIND, dark } = things(k), W = 3.05, D = 2.7, y = .16;
    const block = (x, z, w, d, h, tone, accent) => group(at(box(w, h, d, t(tone, accent)), x, y, z), many(box(w * .8, .035, .012), times(Math.floor(h / .11) - 1, i => [x, y + .09 + i * .11, z + d / 2 + .002]), t(.15)), many(box(.012, .035, d * .8), times(Math.floor(h / .11) - 1, i => [x + w / 2 + .002, y + .09 + i * .11, z]), t(.15)));
    const palm = (x, z, h = .42) => group(bar([x, y, z], [x + .03, y + h, z], .016, t(.35), 8), ...times(6, i => { const a = i / 6 * TAU; return bar([x + .03, y + h, z], [x + .03 + Math.sin(a) * .15, y + h - .03, z + Math.cos(a) * .15], .022, t(.45, 2), 5); })), car = (x, z, ry, hint) => at(turn(group(box(.24, .06, .12, hint), at(box(.12, .05, .1, t(.12)), -.01, .06, 0)), 0, ry, 0), x, y + .01, z);
    const land = group(at(slab(W, .1, D, .05, t(.2)), 0, 0, 0), at(box(W - .1, .06, D - .1, { kind: KIND.water, tone: .5 }), 0, .1, 0), at(box(W - .1, .065, 1.72, t(.85)), 0, .1, -.44), at(box(W - .1, .063, .2, t(.97)), 0, .1, .5), at(box(W - .1, .008, .24, t(.3)), 0, y + .006, .12), at(box(.24, .008, 1.4, t(.3)), .12, y + .006, -.58), many(box(.1, .004, .016), times(10, i => [-1.35 + i * .3, y + .014, .12]), t(.97)));
    const sun = at(turn(cyl(.2, .2, .03, sig, 36), H, 0, 0), -1.3, 1.3, -1.22);
    const boat = at(turn(group(extrude([[-.2, .06], [-.15, 0], [.15, 0], [.24, .06]], .12, t(.97)), at(box(.12, .06, .08, t(.3)), -.02, .06, 0)), 0, .25, 0), -.6, y, .98), code = group(at(box(.5, .05, .66, t(.15)), 0, 0, 0), at(box(.44, .012, .6, t(.9)), 0, .05, 0), at(turn(box(.5, .05, .66, t(.3, 1)), 0, 0, 1.15), -.36, .24, 0), at(slab(.22, .012, .14, .02, t(.98)), 0, .064, .06), many(box(.02, .004, .06), times(5, i => [-.06 + i * .03, .077, .06]), sig));
    return group(at(group(land, sun, block(-1.15, -.95, .42, .42, .78, .9), block(-.62, -1.0, .36, .36, 1.12, .75, 1), block(-1.12, -.38, .4, .36, .42, .8, 2), block(-.55, -.42, .44, .36, .6, .95), block(.55, -1.0, .4, .4, 1.28, .85), block(1.08, -.95, .42, .44, .88, .7, 1), block(.52, -.42, .36, .38, .46, .7, 2), block(1.08, -.4, .44, .36, .66, .92),
      ...[-1.3, -.85, -.4, .05, .5, .95, 1.35].map((x, i) => palm(x, .36, .36 + i % 3 * .05)), car(-.8, .07, 0, sig), car(.75, .17, 0, t(.95)), car(.17, -.7, H, t(.5, 1)), boat), -.62, 0, -.12), at(person(true), 1.72, 0, -.55), at(pad(.3), 1.5, .48, -.3), at(code, 1.68, 0, .85));
  },
};
