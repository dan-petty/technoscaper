// A six-axis robot of the class that carries about 200 kilograms, as in a car factory. The arm works in the plane of x and y and points to +x. The controller stands behind it.
export const meta = {
  id: 'robotarm', name: 'Industrial robot', tier: 'Interior',
  caption: 'An industrial robot with six axes: three put the wrist in its place, and three more turn the tool to the right angle.',
  source: ['https://www.kuka.com/en-us/products/robotics-systems/industrial-robots/kr-quantec', 'https://en.wikipedia.org/wiki/Industrial_robot'],
  view: { target: [.75, 1.72, .1], height: 4.7, radius: 4 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, tube, bar, many, weld, extrude, washer, revolve, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0);
  const gz = o => o.geometry.clone().rotateX(Q), gx = o => o.geometry.clone().rotateZ(-Q), disc = (x, y, r, n = 40) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]);
  /** Outline around two circles and the two lines that touch both. */
  const link = ([x0, y0], r0, [x1, y1], r1, n = 18) => { const a = Math.atan2(y1 - y0, x1 - x0), t = Math.acos((r0 - r1) / Math.hypot(x1 - x0, y1 - y0)), arc = (x, y, r, u, v) => each(n + 1, i => { const w = u + (v - u) * i / n; return [x + r * Math.cos(w), y + r * Math.sin(w)]; }); return [...arc(x0, y0, r0, a + t, a + 2 * P - t), ...arc(x1, y1, r1, a - t, a + t)]; };
  const boltsZ = (x, y, z, r, n, s = .013) => many(gz(cyl(s, s, .016, {}, 6)), each(n, i => [x + r * Math.cos((i + .5) * 2 * P / n), y + r * Math.sin((i + .5) * 2 * P / n), z]), { tone: .2, eachId: false });
  const A2 = [.35, .72], A3 = [.2, 1.87], ZA = -.19, W = [1.56, 2.0]; // axes 2 and 3, the plane of the upper arm, the wrist

  const base = group(slab(.84, .045, .84, .09, { tone: .75 }), revolve([[0, .045], [.37, .045], [.33, .11], [.31, .3], [.34, .33], [.34, .4], [0, .4]], {}, { tone: .6, accent: 1 }), ...[P / 4, -P / 4].map(a => turn(b(1.0, .13, .06, 0, .045, 0, { tone: .5, accent: 1 }), 0, a, 0)), many(cyl(.028, .028, .04, {}, 6), xs.flatMap(i => xs.flatMap(j => [[i * .36, .045, j * .27], [i * .27, .045, j * .36]])), { tone: .15 }),
    b(.24, .27, .42, -.44, .045, 0, { tone: .4 }), many(gz(cyl(.036, .036, .03, {}, 20)), [[-.5, .23, .21], [-.39, .23, .21], [-.5, .12, .21], [-.39, .12, .21]], { tone: .85 }));

  const cheek = [[-.3, .5], [.52, .5], ...each(15, i => { const a = -.7 + i * (P + .55) / 14; return [A2[0] + .22 * Math.cos(a), A2[1] + .22 * Math.sin(a)]; }), [-.02, .74], [-.3, .66]];
  const column = group(at(cyl(.33, .33, .1, { tone: .75, accent: 1 }), 0, .4, 0), at(extrude(cheek, .2, { tone: .6, accent: 1 }), 0, 0, -.175), at(cyl(.115, .115, .035, { tone: .85 }, 32), -.1, .5, .12), many(cyl(.011, .011, .02, {}, 6), each(16, i => [.3 * Math.cos(i * P / 8), .5, .3 * Math.sin(i * P / 8)]).filter(([x, , z]) => z > -.05 && Math.hypot(x + .1, z - .12) > .16), { tone: .15, eachId: false }), at(alongZ(washer(.2, .16, .012, { tone: .9 }, 40)), ...A2, -.075), boltsZ(...A2, -.063, .18, 12));

  // Servo motor along +y: flange, ribbed body, encoder cap and a plug.
  const motor = (r, h) => group(b(r * 2.1, .02, r * 2.1, 0, 0, 0, { tone: .85 }), at(cyl(r, r, h * .72, { tone: .22 }, 28), 0, .02, 0), many(washer(r * 1.05, r * .9, .008, {}, 28), each(6, i => [0, .04 + i * h * .11, 0]), { tone: .45 }), at(cyl(r * .86, r * .8, h * .24, { tone: .6, accent: 2 }, 28), 0, .02 + h * .72, 0), b(r * .7, .05, r * .9, r * .95, .02 + h * .5, 0, { tone: .7 }));
  // Reducer along +y: a ring with pins, two lobed discs, three cranks.
  const lobes = each(120, i => { const a = i / 120 * 2 * P, r = .118 + .006 * Math.cos(20 * a); return [r * Math.cos(a), r * Math.sin(a)]; });
  const reducer = () => { const lob = extrude(lobes, .03, { tone: .8 }, [disc(0, 0, .024, 24), ...each(3, i => disc(.066 * Math.cos(i * 2 * P / 3), .066 * Math.sin(i * 2 * P / 3), .027, 20))]); lob.geometry.rotateX(-Q).translate(0, .16, 0); return group(washer(.148, .128, .172, { tone: .55, accent: 2 }, 48), cyl(.128, .128, .13, { tone: .25 }, 40), many(cyl(.006, .006, .04, {}, 8), each(20, i => [.126 * Math.cos((i + .5) * P / 10), .13, .126 * Math.sin((i + .5) * P / 10)]), { tone: .95 }), lob, many(cyl(.02, .02, .05, {}, 18), each(3, i => [.066 * Math.cos(i * 2 * P / 3), .13, -.066 * Math.sin(i * 2 * P / 3)]), { tone: .95 }), at(cyl(.017, .017, .055, { tone: .1 }, 16), 0, .13, 0)); };

  const slot = link([.32, 1.04], .085, [.238, 1.6], .06, 10), lower = group(at(extrude(link(A2, .215, A3, .185), .17, { tone: .6, accent: 1 }, [disc(...A2, .15), disc(...A3, .15), slot]), 0, 0, .035), at(extrude(slot, .05, { tone: .35, accent: 1 }), 0, 0, .035), boltsZ(...A2, .125, .183, 14, .011), boltsZ(...A3, .125, .167, 12, .009), many(gz(cyl(.02, .02, .02, {}, 16)), [[.32, 1.0, .06], [.24, 1.63, .06]], { tone: .8 }));

  const boom = [[.02, 1.86], ...each(9, i => { const a = P + i * P * .42 / 8; return [A3[0] + .18 * Math.cos(a), A3[1] + .18 * Math.sin(a)]; }).slice(1), [.36, 1.72], [.62, 1.9], [.62, 2.115], [.02, 2.13]];
  const upper = group(at(extrude(boom, .25, { tone: .6, accent: 1 }), 0, 0, ZA), at(alongX(cyl(.108, .078, .74, { tone: .6, accent: 1 }, 40)), .6, W[1], ZA), at(alongX(cyl(.125, .125, .05, { tone: .85 }, 40)), .62, W[1], ZA), at(alongX(cyl(.092, .092, .05, { tone: .85 }, 40)), 1.31, W[1], ZA), at(alongZ(washer(.17, .152, .012, { tone: .9 }, 40)), ...A3, -.066), many(gx(cyl(.012, .012, .02, {}, 6)), each(10, i => [.67, W[1] + .108 * Math.cos(i * P / 5), ZA + .108 * Math.sin(i * P / 5)]), { tone: .15, eachId: false }), b(.3, .02, .16, .3, 2.12, ZA, { tone: .4 }));
  const wrist = group(at(alongX(cyl(.08, .08, .05, { tone: .5 }, 36)), 1.36, W[1], ZA), ...xs.map(s => at(extrude(link([1.45, W[1]], .078, W, .088), .035, { tone: .65, accent: 1 }), 0, 0, ZA + s * .085)), b(.05, .14, .15, 1.43, W[1] - .07, ZA, { tone: .5 }), at(alongZ(cyl(.07, .07, .135, { tone: .8 }, 32)), W[0], W[1], ZA - .0675), at(cyl(.055, .06, .12, { tone: .45 }, 28), W[0], W[1] - .17, ZA), at(cyl(.08, .08, .022, { tone: .9 }, 36), W[0], W[1] - .192, ZA), at(alongZ(cyl(.05, .05, .012, { tone: .9 }, 28)), W[0], W[1], ZA + .1025), boltsZ(W[0], W[1], ZA + .11, .065, 8, .006));

  const gy = W[1] - .192, gripper = group(at(cyl(.075, .075, .03, { tone: .4 }, 32), 0, -.03, 0), b(.13, .06, .12, 0, -.09, 0, { tone: .7, accent: 2 }), b(.44, .075, .15, 0, -.165, 0, { tone: .3 }), b(.45, .018, .05, 0, -.183, 0, { tone: .9 }), ...xs.map(s => group(b(.09, .035, .13, s * .15, -.218, 0, { tone: .8 }), at(extrude([[s * .195, 0], [s * .105, 0], [s * .105, -.05], [s * .085, -.2], [s * .085, -.25], [s * .125, -.25], [s * .14, -.12]], .075, { tone: .55, accent: 2 }), 0, -.218, 0), b(.014, .075, .085, s * .078, -.462, 0, { tone: .1 }))), at(alongX(cyl(.024, .024, .07, { tone: .85 }, 16)), .22, -.127, 0));

  // Cable pack: a corrugated hose from the base to the gripper, with clamps.
  const path = [[-.44, .315, 0], [-.47, .55, .0], [-.3, .9, .03], [-.04, 1.25, .05], [-.09, 1.6, .06], [-.29, 1.92, .02], [-.2, 2.22, -.1], [.12, 2.255, ZA], [.6, 2.21, ZA], [1.2, 2.17, ZA], [1.6, 2.24, ZA], [1.86, 2.08, ZA], [1.9, 1.8, ZA], [1.8, 1.7, ZA], [1.785, 1.681, ZA]];
  const curve = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p)), false, 'centripetal'), ribs = each(88, i => { const u = .012 + i / 88 * .97, p = curve.getPointAt(u), d = curve.getTangentAt(u).multiplyScalar(.011); return bar(p.toArray(), p.clone().add(d).toArray(), .041, {}, 14); });
  const hose = group(tube(path, .031, { tone: .1 }, 200, 12), weld(group(ribs), { tone: .35 }), at(cyl(.055, .055, .05, { tone: .85 }, 20), -.44, .315, 0), ...[[.3, 2.14], [.95, 2.08]].map(([x, y]) => b(.07, 2.27 - y - (x > .5 ? .03 : 0), .1, x, y, ZA, { tone: .85 })));

  const cab = group(b(.82, .06, .56, 0, 0, 0, { tone: .15 }), b(.86, .92, .6, 0, .06, 0, { tone: .82 }), b(.8, .84, .02, 0, .1, .3, { tone: .92 }), b(.88, .035, .62, 0, .98, 0, { tone: .5 }), b(.03, .16, .035, .33, .5, .315, { tone: .15 }), at(alongZ(cyl(.045, .045, .02, { tone: .9, accent: 2 }, 24)), .26, .84, .32), b(.02, .08, .03, .26, .8, .335, { tone: .3, accent: 1 }), many(box(.5, .014, .012), each(7, i => [0, .16 + i * .03, .32]), { tone: .1, eachId: false }), many(gx(washer(.1, .085, .015, {}, 28)), [[.43, .72, -.12], [.43, .72, .12]], { tone: .3 }), many(box(.012, .012, .17), [[.437, .714, -.12], [.437, .714, .12]], { tone: .3, eachId: false }), many(box(.012, .17, .012), [[.437, .635, -.12], [.437, .635, .12]], { tone: .3, eachId: false }), many(gx(cyl(.045, .045, .04, {}, 18)), [[.43, .2, -.1], [.43, .2, .06]], { tone: .6 }),
    ...[-.1, .06].map((z, i) => tube([[.45, .2, z], [.6, .17, z], [.68, .045, z], [.86, .03, z * .8 + .015], [1.01, .03, z * .7 + .02]], .026, { tone: .15 + i * .3 }, 40, 10)));
  const pendant = group(turn(group(at(slab(.3, .03, .2, .035, { tone: .25 }), 0, 0, 0), b(.19, .006, .15, -.03, .03, 0, { kind: KIND.screen, tone: .2 }), at(cyl(.022, .022, .022, { tone: .8, accent: 1 }, 20), .115, .03, -.065), at(cyl(.016, .02, .02, { tone: .9 }, 16), .115, .03, .02), b(.03, .008, .03, .115, .03, .065, { tone: .9 })), .95, 0, 0), tube([[-.1, -.06, .1], [-.17, -.14, .13], [-.25, -.1, .06], [-.27, .03, -.02], [-.27, .035, -.1]], .009, { tone: .1 }, 40, 8), at(cyl(.02, .02, .03, { tone: .8 }, 14), -.27, .0, -.1), b(.12, .11, .025, 0, -.07, -.03, { tone: .6 }));

  const part = (n, name, note, node, pos, c, explode, on, call) => ({ n, name, note, on, call, node: at(group(pack(group(at(node, ...pos)))), -c[0], -c[1], -c[2]), at: c, explode }), O = [0, 0, 0], CX = -1.5;
  const servo = 'Six motors, one for each axis. Each one measures its own angle all the time.', gear = 'Turns the fast spin of a motor into slow and strong motion, almost without play.';
  return assembly({ id: 'robotarm', name: 'Industrial robot', dims: [2.6, 2.3, .84], parts: [
    part(1, 'Base', 'Heavy cast iron that is bolted to the floor.', base, O, [0, .2, 0], undefined),
    part(2, 'Turntable', 'Turns the whole arm about the vertical: axis 1.', column, O, [0, .5, 0], [0, .7, 0]),
    part(3, 'Servo motors', servo, motor(.068, .3), [-.1, .535, .12], [-.1, .7, .12], [0, .55, 0], 'Turntable'),
    part(3, 'Servo motors', servo, turn(motor(.075, .32), -Q, 0, 0), [...A2, -.275], [...A2, -.4], [0, 0, -.55], 'Turntable', false),
    part(4, 'Reduction gears', gear, alongZ(reducer()), [...A2, -.062], [...A2, .03], [0, 0, .5], 'Turntable'),
    part(5, 'Lower arm', 'Swings forward and back: axis 2.', lower, O, [.28, 1.3, .035], [0, 0, 1.15], 'Turntable'),
    part(4, 'Reduction gears', gear, alongZ(reducer()), [...A3, -.062], [...A3, .03], [0, 0, .42], 'Upper arm', false),
    part(3, 'Servo motors', servo, alongZ(motor(.068, .28)), [...A3, .112], [...A3, .25], [0, 0, .8], 'Upper arm', false),
    part(6, 'Upper arm', 'Lifts and lowers the wrist: axis 3.', upper, O, [.6, 1.95, ZA], [0, 1.25, 0]),
    ...[[2.035, -.25], [2.035, -.125], [1.9, -.19]].map(([y, z], i) => part(3, 'Servo motors', servo, turn(motor(.052, .26), 0, 0, Q), [.02, y, z], [-.1, y, z], [-.5, 0, 0], 'Upper arm', false)),
    part(7, 'Wrist', 'Three axes that cross close together turn the tool in any direction.', wrist, O, [1.5, W[1], ZA], [.45, 0, 0], 'Upper arm'),
    part(8, 'Gripper', 'Two fingers hold the work. Another tool fits on the same flange.', gripper, [W[0], gy, ZA], [W[0], gy - .1, ZA], [0, -.45, 0], 'Wrist'),
    part(9, 'Cable pack', 'A hose that takes power, signals and air along the arm to the tool.', hose, O, [.6, 2.2, ZA], [2.6, 0, 0]),
    part(10, 'Controller cabinet', 'Holds the computer and the drives that feed the motors.', cab, [CX, 0, .0], [CX, .5, 0], [-.7, 0, 0]),
    part(11, 'Teach pendant', 'A person shows the robot its path with this hand-held panel.', pendant, [CX - .02, 1.085, .14], [CX, 1.1, .14], [0, .5, 0], 'Controller cabinet'),
  ] });
};
