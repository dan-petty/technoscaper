// A humanoid robot of about 1.7 metres that carries a box. It looks to the front (+z). No single model: the form that several makers use. One joint stands beside it, four times as large, with its pieces on one axis.
export const meta = {
  id: 'humanoid', name: 'Humanoid robot', tier: 'Interior',
  caption: 'A robot with two arms and two legs, for places made for people. One of its joints also stands beside it, enlarged, with its pieces in a row.',
  source: ['https://en.wikipedia.org/wiki/Humanoid_robot', 'https://en.wikipedia.org/wiki/Strain_wave_gearing', 'https://en.wikipedia.org/wiki/Atlas_(robot)'],
  view: { target: [.22, 1.0, .1], height: 2.7, radius: 1.8 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, ball, tube, many, extrude, washer, revolve, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0), V = p => new T.Vector3(...p);
  const shell = { tone: .85 }, dark = { tone: .22 }, black = { tone: .1 }, steel = { tone: .9 }, drive = { tone: .6, accent: 1 };
  /** A limb between two points: a tapered body with a round end at each side. The numbers are the radii at both ends. */
  const limb = (a, c, r0, r1, hint = shell) => { const d = V(c).sub(V(a)), l = d.length(), o = revolve([[0, -r0 * .6], [r0 * .7, -r0 * .45], [r0, 0], [r0 * 1.06, l * .25], [r1 * 1.04, l * .75], [r1, l], [r1 * .7, l + r1 * .45], [0, l + r1 * .6]], {}, hint, 32); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return at(group(o), ...a); };
  /** A joint drive, its axis along x, its middle at 0: a housing with a bright rim and a cover with screws. */
  const joint = (r, w) => group(at(alongX(cyl(r, r, w, drive, 40)), -w / 2, 0, 0), ...xs.map(s => at(alongX(washer(r * 1.03, r * .8, w * .08, steel, 40)), s * w / 2 - (s < 0 ? w * .08 : 0), 0, 0)), ...xs.map(s => at(alongX(cyl(r * .62, r * .62, w * .06, dark, 32)), s * w / 2 - (s < 0 ? w * .06 : 0), 0, 0)));

  const HIP = .92, KNEE = .5, ANK = .1, LX = .115, SH = 1.4, legJ = { hip: [LX, HIP, 0], knee: [LX, KNEE, .06], ankle: [LX, ANK, -.01] }, side = (s, [x, y, z]) => [s * x, y, z];
  const leg = s => group(limb([s * LX, HIP - .07, .01], [s * LX, KNEE + .06, .055], .07, .052), limb([s * LX, KNEE - .06, .052], [s * LX, ANK + .05, -.002], .052, .036), b(.05, .18, .012, s * LX, .22, .046, dark), b(.06, .2, .012, s * LX, .62, .105, dark));
  const foot = s => group(at(slab(.105, .022, .27, .04, black, 5), s * LX, 0, .045), at(slab(.098, .03, .255, .038, shell, 5), s * LX, .022, .045), at(slab(.08, .025, .13, .03, shell, 5), s * LX, .052, -.01), many(cyl(.014, .014, .006, {}, 16), xs.flatMap(i => [-.05, .14].map(z => [s * LX + i * .032, -.004, z])), { kind: KIND.signal, tone: .5 }));

  const frame = group(at(slab(.2, .11, .15, .04, dark, 5), 0, HIP - .055, 0), at(cyl(.055, .055, .1, drive, 32), 0, HIP + .055, 0), b(.05, .4, .05, 0, 1.07, -.01, steel), b(.4, .06, .07, 0, SH - .03, -.01, steel), b(.24, .04, .1, 0, 1.08, -.01, dark), ...xs.map(s => b(.02, .32, .05, s * .13, 1.1, -.01, steel)), at(cyl(.032, .036, .09, dark, 28), 0, SH + .03, -.01));
  const chest = group(extrude([[-.19, .02], [-.13, -.33], [.13, -.33], [.19, .02], [.15, .07], [.07, .085], [-.07, .085], [-.15, .07]], .05, shell), at(extrude([[-.15, .0], [-.1, -.28], [.1, -.28], [.15, 0], [.06, .05], [-.06, .05]], .025, { tone: .72 }), 0, 0, .05), b(.12, .012, .006, 0, -.04, .076, { kind: KIND.signal, tone: .5 }));
  const battery = group(b(.24, .3, .075, 0, 0, 0, { tone: .5, accent: 2 }), many(cyl(.0095, .0095, .27, {}, 12), each(20, i => [-.1 + (i % 10) * .022, .015, -.042 - Math.floor(i / 10) * .002]), { tone: .8, accent: 2, eachId: false }), b(.1, .02, .05, 0, .3, 0, black), b(.05, .02, .02, .06, -.012, 0, steel));
  const computer = group(b(.2, .22, .012, 0, 0, 0, { tone: .45, accent: 2 }), b(.07, .07, .012, 0, .1, .012, black), many(box(.005, .09, .022), each(11, i => [-.045 + i * .009, .09, .024]), steel), many(box(.022, .012, .008), each(8, i => [-.075 + (i % 4) * .05, .02 + Math.floor(i / 4) * .03, .012]), black));
  const inertia = group(b(.05, .02, .05, 0, 0, 0, drive), b(.03, .008, .03, 0, .02, 0, black), many(cyl(.004, .004, .004, {}, 8), xs.flatMap(i => xs.map(j => [i * .02, .02, j * .02])), steel));

  // The head: a smooth shell, a dark face with two cameras, a ring on top that measures distances.
  const skull = ball(.1, shell, 40); skull.scale.set(.82, 1.12, .98); const head = group(skull, (() => { const f = ball(.1, { kind: KIND.screen, tone: .15 }, 40); f.scale.set(.7, .86, .9); return at(f, 0, .004, .021); })(), ...xs.map(s => group(at(alongZ(cyl(.017, .017, .014, steel, 24)), s * .033, .02, .098), at(alongZ(cyl(.011, .011, .006, { kind: KIND.glass, tone: .2 }, 20)), s * .033, .02, .112))), at(cyl(.036, .036, .03, black, 32), 0, .108, 0), at(cyl(.037, .037, .008, { kind: KIND.signal, tone: .5 }, 32), 0, .118, 0));

  const S = [.245, SH, -.01], E = [.29, 1.13, -.02], W = [.215, 1.08, .24], arm = s => group(limb(side(s, [S[0] + .01, S[1] - .05, S[2]]), side(s, [E[0], E[1] + .05, E[2]]), .05, .04), limb(side(s, [E[0] - .012, E[1] - .01, E[2] + .045]), side(s, W), .042, .03));
  /** A hand with its palm to the middle: four fingers with three links each, and a thumb. */
  const hand = s => { const X = s * .2, f = (y, l, z0) => group(...each(3, i => b(.019, .017, l * .92, X - s * i * .002, y, z0 + l / 2 + i * l, i === 1 ? steel : dark)), ...each(2, i => at(alongX(cyl(.0105, .0105, .024, drive, 16)), X - .012 - s * i * .002, y + .0085, z0 + l * (i + 1)))); return group(at(alongZ(cyl(.026, .026, .03, steel, 24)), X + s * .008, 1.075, .25), b(.03, .1, .085, X + s * .004, 1.025, .28, shell), ...each(4, i => f(1.03 + i * .024, i === 3 || !i ? .026 : .03, .366)), turn(b(.019, .055, .02, 0, 0, 0, dark), 0, 0, 0).translateX(X - s * .002).translateY(1.125).translateZ(.31)); };
  const load = group(b(.35, .22, .3, 0, 0, 0, { tone: .7, accent: 3 }), b(.352, .003, .05, 0, .22, 0, { tone: .9 }), b(.1, .07, .002, .08, .06, .151, { tone: .95 }));

  // A joint, enlarged: its pieces stand in a row on one axis, from the back (motor) to the front (gear). r, w in metres.
  const teeth = (r, n, h, w, inner) => many(box(.011, h, w), each(n, i => { const a = i * 2 * P / n; return [r * Math.cos(a), r * Math.sin(a), 0, a]; }), steel), ringZ = (R, r, w, hint, seg = 72) => at(alongZ(washer(R, r, w, hint, seg)), 0, 0, 0);
  const cog = (R, h, n, squash) => each(n * 4, i => { const a = i / (n * 4) * 2 * P, r = R + ([0, 1, 1, 0][i % 4]) * h; return [r * Math.cos(a) * (1 + squash), r * Math.sin(a) * (1 - squash)]; });
  const oval = (r, sq, n = 72) => each(n, i => [r * Math.cos(i / n * 2 * P) * (1 + sq), r * Math.sin(i / n * 2 * P) * (1 - sq)]), SQ = .045;
  const stator = group(ringZ(.24, .2, .1, drive), ...each(12, i => turn(b(.045, .055, .085, 0, .142, .05 - .0425 + .0425, { tone: .7, accent: 3 }), 0, 0, i * P / 6)));
  const rotor = group(ringZ(.128, .09, .08, dark), ...each(16, i => turn(b(.034, .01, .076, 0, .126, .04, i % 2 ? steel : { tone: .4 }), 0, 0, i * P / 8)), at(alongZ(cyl(.03, .03, .2, steel, 24)), 0, 0, -.05), ...each(4, i => turn(b(.018, .07, .02, 0, .025, .03, dark), 0, 0, i * Q)));
  const outer = extrude(oval(.24, 0), .07, drive, [cog(.17, .012, 42, 0)]), cup = group(extrude(cog(.158, .011, 40, SQ), .06, { tone: .75, accent: 2 }, [oval(.146, SQ)]), at(extrude(oval(.15, SQ * .5), .08, { tone: .75, accent: 2 }, [oval(.142, SQ * .5)]), 0, 0, -.08), at(alongZ(washer(.146, .05, .012, { tone: .75, accent: 2 }, 48)), 0, 0, -.092)), plug = group(extrude(oval(.108, SQ * 1.4), .05, { kind: KIND.signal, tone: .5 }, [oval(.032, 0, 32)]), many(ball(.0125, {}, 14), each(24, i => [.1245 * Math.cos(i * P / 12) * (1 + SQ * 1.2), .1245 * Math.sin(i * P / 12) * (1 - SQ * 1.2), .025]), steel), extrude(oval(.144, SQ), .044, { tone: .9 }, [oval(.137, SQ)]));
  const row = group(at(stator, 0, 0, -.5), at(rotor, 0, 0, -.28), at(plug, 0, 0, .4), at(cup, 0, 0, .2), at(outer, 0, 0, -.04), at(alongZ(cyl(.007, .007, 1.05, steel, 10)), 0, 0, -.55), b(.12, .02, 1.05, 0, -.3, -.02, dark), ...[-.45, -.005].map(z => b(.05, .06, .05, 0, -.285, z, dark)));

  /** c: the middle of the part. */
  const part = (n, name, note, node, c, explode, on, call) => ({ n, name, note, on, call, node: group(at(pack(group(node)), ...c.map(q => -q))), at: c, explode }), pair = (n, name, note, make, c, explode, on) => [1, -1].map(s => part(n, name, note, make(s), side(s, c), side(s, explode), on, s > 0 ? undefined : false));
  const drives = 'A motor, a gear and sensors in one round case. The large joints of the body are built like this.', J = (r, w, p, explode) => pair(6, 'Joints', drives, s => at(joint(r, w), ...side(s, p)), p, explode);
  const joints = [J(.072, .1, [LX + .012, HIP - .005, 0], [.3, .04, 0]), J(.058, .115, legJ.knee, [.42, 0, 0]), J(.042, .09, legJ.ankle, [.42, 0, 0]), J(.062, .1, S, [.26, .1, 0]), J(.046, .09, E, [.5, .04, 0])].flat().map((p, i) => (i ? { ...p, call: false } : p));
  return assembly({ id: 'humanoid', name: 'Humanoid robot', dims: [.6, 1.72, .6], parts: [
    part(1, 'Head', 'Two cameras see in depth, and the ring on top measures distances with a laser.', at(head, 0, 1.6, 0), [0, 1.6, 0], [0, .3, 0]),
    part(2, 'Chest', 'A light cover. It protects what is inside, and it keeps fingers out.', at(chest, 0, SH, .04), [0, 1.28, .1], [0, .12, .85]),
    part(3, 'Computer', 'Turns pictures and measurements into the next movement of each joint.', at(computer, 0, 1.12, .022), [0, 1.23, .03], [0, .1, .52]),
    part(4, 'Battery', 'Many cells in one pack, close to the middle of the body.', at(battery, 0, 1.09, -.115), [0, 1.24, -.12], [0, .1, -.55]),
    part(5, 'Motion sensor', 'Feels each turn and each push, like the inner ear of a person.', at(inertia, 0, HIP + .056, .055), [0, HIP + .07, .055], [0, 0, .42]),
    ...joints,
    part(7, 'Joint, in pieces', 'Enlarged. From the back: the motor with its coils, its turning part, the ring with teeth, the thin cup and the oval disc.', at(row, .95, .34, -.25), [.95, .34, -.25], [.4, 0, -.25]),
    ...pair(8, 'Arms', 'Upper arm and forearm. Cables run inside.', arm, [.28, 1.2, .05], [.3, 0, 0]),
    ...pair(9, 'Hands', 'Fingers with small joints. They hold the box and feel how hard they press.', hand, [.2, 1.07, .36], [.3, 0, .28]),
    part(10, 'Frame', 'The spine, the shoulders and the hips: every other part hangs on it.', frame, [0, 1.15, 0], undefined),
    ...pair(11, 'Legs', 'Thigh and shin. The knees stay a little bent, ready for the next push.', leg, [LX, .5, .05], [.12, -.06, 0]),
    ...pair(12, 'Feet', 'Sensors in the sole feel where the weight is.', foot, [LX, .03, .05], [.12, -.16, .1]),
    part(13, 'Box', 'Work of today: such robots carry boxes in warehouses.', at(load, 0, .98, .4), [0, 1.09, .4], [0, -.1, 1.0]),
  ] });
};
