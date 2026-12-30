// Small parts that feel the world: light, sound, heat, a finger and motion. All are drawn much larger than they are.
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
};
