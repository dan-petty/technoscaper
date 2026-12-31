// Small parts that feel the world: light, sound, heat, a finger, motion, air and magnets, and one that makes sound. The chips are drawn much larger than they are.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 });

export default {
  // The zigzag track of cadmium sulfide lies on a ceramic disc. The disc leans back, so that its face looks up at the light.
  'light-sensor': k => {
    const { group, at, turn, cyl, slab, tube, bar, box } = k, R = .46, rows = 7, path = times(rows, i => { const y = -.33 + i * .11, w = Math.sqrt(.4 ** 2 - y * y) * .86, s = i % 2 ? -1 : 1; return [[-s * w, y, 0], [s * w, y, 0]]; }).flat();
    const track = path.slice(1).map((p, i) => bar(path[i], p, .026, sig(k), 8));
    const disc = group(turn(cyl(R, R, .1, t(.93), 48), H, 0, 0), at(group(...track), 0, 0, .115), ...[-1, 1].map(s => at(turn(cyl(.04, .04, .03, t(.4), 16), H, 0, 0), s * .41, 0, .09)));
    return k.pack(group(slab(1.2, .06, 1, .05, t(.7, 2)), ...[-.16, .16].map(x => tube([[x, .05, .02], [x, .2, .02], [x, .34, -.06]], .028, t(.45), 20, 10)), at(turn(disc, -.5, 0, 0), 0, .72, -.06)));
  },
  microphone: k => {
    const { group, at, turn, cyl, ring, bar, slab, many, box } = k, face = o => turn(o, H, 0, 0), y = .92, R = .42, r = .27;
    const holes = [[0, 0], ...times(6, i => [Math.cos(i * TAU / 6) * .09, Math.sin(i * TAU / 6) * .09]), ...times(12, i => [Math.cos(i * TAU / 12) * .175, Math.sin(i * TAU / 12) * .175])];
    return k.pack(group(cyl(.42, .36, .1, t(.35), 48), at(cyl(.3, .12, .08, t(.5), 48), 0, .1, 0), at(cyl(.045, .045, .36, t(.8), 20), 0, .16, 0), at(face(ring(R, .035, t(.75), 56)), 0, y, 0),
      at(group(face(at(cyl(r, r, .2, t(.55, 1), 48), 0, -.1, 0)), at(face(cyl(r * .86, r * .86, .02, t(.96), 48)), 0, 0, .1), at(face(ring(r, .025, t(.3), 48)), 0, 0, .1), face(many(cyl(.024, .024, .012, {}, 12), holes.map(([a, b]) => [a, .12, b]), t(.12)))), 0, y, 0),
      ...times(4, i => { const a = TAU / 8 + i * TAU / 4, c = Math.cos(a), s = Math.sin(a); return bar([c * r, y + s * r, 0], [c * R, y + s * R, 0], .024, sig(k), 8); })));
  },
  thermistor: k => {
    const { group, at, cyl, ball, slab, tube, box, many, extrude } = k, drop = extrude(times(40, i => { const a = i * TAU / 40; return [Math.cos(a) * .27, Math.sin(a) * .27 - (Math.sin(a) < -.7 ? .05 : 0)]; }), .15, t(.6, 1));
    return k.pack(group(slab(1.25, .06, 1, .05, t(.88)), ...[-1, 1].map(s => tube([[s * .15 - .24, .05, .2], [s * .15 - .24, .3, .2], [s * .11 - .24, .5, .2]], .027, t(.4), 20, 10)), at(drop, -.24, .7, .2),
      at(box(.34, 1.36, .06, t(.97)), .32, .06, -.26), at(cyl(.05, .05, 1.04, t(.75), 20), .3, .28, -.2), at(cyl(.03, .03, .66, sig(k), 16), .3, .28, -.165), at(ball(.095, sig(k), 28), .3, .25, -.18), many(box(.07, .016, .012), times(9, i => [.42, .44 + i * .1, -.225]), t(.2))));
  },
  // The lines of the finger are arches, one in the other.
  'fingerprint-reader': k => {
    const { group, at, turn, slab, tube, box, KIND } = k, arch = r => tube([[-r, .0, r * 1.05 + .08], [-r, 0, .02], ...times(9, i => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * r, 0, -Math.sin(a) * r * 1.15]; }), [r, 0, .02], [r, 0, r * 1.05 + .08]], .02, sig(k), 44, 8);
    const plate = group(slab(.9, .1, 1.02, .08, t(.35)), at(box(.72, .02, .84, t(.95)), 0, .1, 0), ...[.05, .12, .19, .26].map(r => at(arch(r), 0, .135, .02)));
    return k.pack(group(slab(1.2, .22, 1.2, .1, t(.6, 1)), at(box(.96, .3, .5, t(.5)), 0, .2, -.26), at(turn(plate, .5, 0, 0), 0, .42, .04), at(box(.12, .02, .05, t(.9, 2)), .4, .22, .5)));
  },
  // The plate in the middle hangs on two folded springs. Its fingers stand between those of two fixed combs.
  'motion-sensor': k => {
    const { group, at, slab, box, many, tube } = k, n = 7, z = i => -.27 + i * .09, y = .2;
    const spring = s => tube([[0, y + .03, s * .34], [0, y + .03, s * .39], [.16, y + .03, s * .39], [.16, y + .03, s * .43], [-.16, y + .03, s * .43], [-.16, y + .03, s * .47], [0, y + .03, s * .47], [0, y + .03, s * .52]], .016, t(.35), 90, 8);
    return k.pack(group(slab(1.4, .1, 1.4, .05, t(.25)), ...[0, 1].flatMap(a => [-1, 1].map(s => many(box(a ? .09 : .2, .05, a ? .2 : .09), times(5, i => (a ? [-.46 + i * .23, 0, s * .76] : [s * .76, 0, -.46 + i * .23])), t(.85)))), at(slab(1.18, .06, 1.18, .02, t(.93)), 0, .1, 0),
      at(box(.2, .07, .68, sig(k)), 0, y, 0), many(box(.24, .06, .026), [-1, 1].flatMap(s => times(n, i => [s * .21, y, z(i)])), sig(k)), ...[-1, 1].map(s => at(box(.09, .13, .74, t(.55, 1)), s * .46, .16, .02)), many(box(.24, .06, .026), [-1, 1].flatMap(s => times(n, i => [s * .31, y, z(i) + .045])), t(.55, 1)), spring(1), spring(-1), ...[-1, 1].map(s => at(box(.12, .12, .07, t(.4)), 0, .16, s * .54))));
  },
  // The driver leans back, so that the view goes into its cone. The magnet sits behind the frame.
  loudspeaker: k => {
    const { group, at, turn, cyl, ball, ring, bar, box, slab, revolve, many } = k, face = o => turn(o, H, 0, 0), R = .52;
    const cone = face(revolve([[.13, -.2], [.43, .06], [.46, .06], [.15, -.23]], {}, t(.93), 64)), cap = at(ball(.15, sig(k), 32), 0, 0, -.17);
    const frame = group(face(ring(R, .05, t(.45), 64)), face(ring(.45, .035, t(.6, 1), 64)), at(face(cyl(.29, .29, .2, t(.35), 48)), 0, 0, -.5), at(face(cyl(.2, .2, .1, t(.6), 40)), 0, 0, -.32), ...times(8, i => { const a = TAU / 16 + i * TAU / 8, c = Math.cos(a), s = Math.sin(a); return bar([c * R, s * R, -.02], [c * .2, s * .2, -.3], .028, t(.45), 8); }), face(many(cyl(.03, .03, .03, {}, 12), times(8, i => [Math.cos(i * TAU / 8) * R, .04, Math.sin(i * TAU / 8) * R]), t(.9))));
    return k.pack(group(slab(1.1, .08, .9, .06, t(.7, 2)), ...[-1, 1].map(s => at(box(.07, .56, .12, t(.5)), s * .56, .06, 0)), at(turn(group(frame, cone, cap), -.32, 0, 0), 0, .68, 0)));
  },
  // The magnet of Gauss on its thread. The ring under it has a mark for each 15 degrees.
  magnetometer: k => {
    const { group, at, turn, cyl, slab, box, bar, ring, many } = k, half = (s, h) => at(box(.42, .12, .13, h), s * .21, 0, 0);
    return k.pack(group(slab(1.35, .08, 1, .06, t(.85)), at(cyl(.46, .46, .05, t(.95), 64), 0, .08, 0), at(ring(.46, .02, t(.4), 64), 0, .13, 0), many(box(.09, .012, .018), times(24, i => { const a = i * TAU / 24; return [Math.cos(a) * .39, .13, Math.sin(a) * .39, -a]; }), t(.2)),
      ...[-1, 1].map(s => at(cyl(.045, .035, 1.24, t(.55, 1), 20), s * .6, .08, -.12)), at(box(1.32, .08, .1, t(.55, 1)), 0, 1.32, -.12), at(cyl(.06, .06, .06, t(.4), 20), 0, 1.4, -.12), at(cyl(.05, .05, .08, t(.4), 20), 0, .57, -.12), bar([0, .6, -.12], [0, 1.34, -.12], .014, t(.25), 8),
      at(turn(group(half(-1, t(.96)), half(1, sig(k))), 0, .5, 0), 0, .46, -.12)));
  },
  // The mercury in the tube stands higher than in the bowl, because the space above it is empty.
  barometer: k => {
    const { group, at, cyl, ball, box, slab, revolve, many, KIND } = k, x = -.12, z = .14;
    return k.pack(group(slab(1.15, .08, .95, .06, t(.7, 2)), at(revolve([[0, 0], [.34, 0], [.38, .22], [.33, .22], [.3, .05], [0, .05]], {}, t(.93), 56), x, .08, z), at(cyl(.32, .32, .03, sig(k), 48), x, .22, z),
      at(cyl(.065, .065, .8, sig(k), 28), x, .24, z), at(cyl(.07, .07, .34, { kind: KIND.glass, tone: .9 }, 28), x, 1.04, z), at(ball(.07, { kind: KIND.glass, tone: .9 }, 24), x, 1.38, z),
      at(box(.3, 1.36, .07, t(.6, 1)), .3, .08, -.2), at(box(.24, 1.2, .02, t(.97)), .3, .18, -.16), many(box(.1, .014, .012), times(11, i => [.24, .28 + i * .1, -.145]), t(.2)), many(box(.17, .02, .012), times(3, i => [.275, .28 + i * .5, -.144]), t(.2)), at(box(.52, .05, .05, t(.4)), .08, .98, -.02 ), at(box(.05, .05, .26, t(.4)), .3, .98, -.12)));
  },
};
