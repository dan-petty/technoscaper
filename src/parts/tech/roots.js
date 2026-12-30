// The things that other machines are built on: lens, magnet, motor, crystal and diode. And two machines that were built on them.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 });

export default {
  telescope: k => {
    const { group, at, turn, cyl, bar, ball } = k, tube = group(cyl(.075, .075, .34, t(.35), 32), at(cyl(.095, .095, .4, t(.55, 1), 32), 0, .3, 0), at(cyl(.125, .125, .5, t(.75), 36), 0, .66, 0), ...[[.1, .3, .04], [.14, .66, .05], [.145, 1.12, .06]].map(([r, y, h]) => at(cyl(r, r, h, t(.25), 36), 0, y, 0)), at(cyl(.115, .115, .012, t(.97), 36), 0, 1.18, 0), at(cyl(.05, .05, .05, sig(k), 24), 0, -.05, 0));
    return k.pack(group(cyl(.56, .6, .05, t(.85), 48), ...times(3, i => { const a = i * TAU / 3 + .5; return bar([Math.sin(a) * .42, .05, Math.cos(a) * .42], [0, .72, 0], .03, t(.4), 8); }), at(ball(.075, t(.3), 24), 0, .74, 0), at(turn(at(tube, 0, -.6, 0), .95, .25, 0), 0, .82, 0)));
  },
  // Sturgeon's horseshoe hangs from a frame. The wire goes around 18 times.
  electromagnet: k => {
    const { group, at, box, cyl, tube, bar, ring, many } = k, R = .24, top = .98, coil = ring(.105, .02, {}, 28);
    const shoe = tube([[-R, .5, 0], [-R, .8, 0], ...times(9, i => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * R, top + Math.sin(a) * R, 0]; }), [R, .8, 0], [R, .5, 0]], .075, t(.3), 60, 20);
    const nail = (x, z, a) => bar([x, .3, z], [x + a, .06, z + .06], .014, t(.5), 8);
    return k.pack(group(box(1.2, .05, .8, t(.88)), ...[-.52, .52].map(x => at(box(.07, 1.4, .1, t(.7)), x, .05, 0)), at(box(1.2, .08, .12, t(.7)), 0, 1.42, 0), bar([0, 1.42, 0], [0, 1.28, 0], .02, t(.3), 8), shoe,
      many(coil, [-R, R].flatMap(x => times(9, i => [x, .56 + i * .049, 0])), t(.55, 1)), at(box(.72, .12, .2, sig(k)), 0, .38, 0), nail(-.28, .02, -.06), nail(-.18, .04, .05), nail(.2, .03, -.04), nail(.3, .02, .07),
      at(cyl(.1, .1, .22, t(.8, 2), 28), -.32, .05, .27), at(cyl(.03, .03, .03, t(.3), 16), -.32, .27, .27), tube([[-.35, .56, .08], [-.46, .42, .2], [-.4, .33, .27], [-.32, .3, .27]], .016, t(.55, 1), 24, 8)));
  },
  'electric-motor': k => {
    const { group, at, turn, box, cyl, extrude, many, slab } = k, circle = (r, n = 48, back = false) => times(n, i => { const a = (back ? -i : i) / n * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const spin = (o, a) => turn(o, 0, 0, a), y = .6, tooth = (r, w, h, d, hint, z) => times(6, i => spin(at(box(w, h, d, hint), 0, r, z), i * TAU / 6)), shaft = (r, l, z, hint) => at(turn(cyl(r, r, l, hint, 28), H, 0, 0), 0, 0, z);
    const poles = [...tooth(.3, .12, .14, .62, t(.6), 0), ...tooth(.315, .23, .085, .7, t(.55, 1), 0)];
    const rotor = group(shaft(.2, .66, -.33, t(.35)), ...times(4, i => spin(at(box(.17, .045, .62, i % 2 ? t(.95) : sig(k)), 0, .195, 0), i * TAU / 4 + .3)), shaft(.055, 1.1, -.4, t(.9)), at(box(.03, .03, .16, t(.2)), 0, .04, .6));
    return k.pack(group(slab(1.1, .05, 1.1, .05, t(.88)), ...[-1, 1].map(s => at(box(.16, .1, .7, t(.4)), s * .34, .05, -.05)), at(group(extrude(circle(.54), .7, t(.72), [circle(.43, 48, true)]), many(box(.05, .06, .66), times(9, i => { const a = Math.PI * (i / 8); return [Math.cos(a) * .55, Math.sin(a) * .55 - .02, 0]; }), t(.5)), ...poles, rotor), 0, y + .04, -.05), at(box(.24, .14, .26, t(.45)), 0, y + .56, -.1)));
  },
  'piezoelectric-crystal': k => {
    const { group, at, turn, cyl, box, extrude, slab } = k, six = (r, h, tip, hint) => group(cyl(r, r * .97, h, hint, 6), at(cyl(r * .97, .004, tip, hint, 6), 0, h, 0));
    const fork = extrude([[-.15, 0], [.15, 0], [.15, .56], [.045, .56], [.045, .2], [-.045, .2], [-.045, .56], [-.15, .56]], .05, t(.97));
    return k.pack(group(slab(1.2, .06, 1.1, .06, t(.55)), at(six(.24, .82, .3, t(.9)), -.12, .06, -.22), at(turn(six(.13, .5, .18, t(.78)), .1, .3, .32), -.4, .04, -.1), at(turn(six(.11, .4, .15, t(.82)), 0, .1, -.34), .16, .04, -.16),
      at(group(at(cyl(.21, .21, .05, t(.35), 32), 0, 0, 0), at(fork, 0, .07, 0), ...[-1, 1].flatMap(s => [at(box(.05, .3, .02, s < 0 ? t(.55, 1) : sig(k)), s * .098, .3, .03), at(box(.05, .1, .02, s < 0 ? t(.55, 1) : sig(k)), s * .098, .09, .03)])), .3, .06, .28)));
  },
  'light-emitting-diode': k => {
    const { group, at, cyl, ball, box, bar, many, KIND } = k, lamp = (x, z, h, hint) => { const dome = ball(.17, hint, 36); return at(group(...[-.06, .06].map(s => bar([s, .05, 0], [s, h, 0], .018, t(.35), 6)), at(cyl(.2, .2, .05, hint, 36), 0, h, 0), at(cyl(.17, .17, .2, hint, 36), 0, h + .05, 0), at(dome, 0, h + .25, 0)), x, 0, z); };
    return k.pack(group(box(1.3, .05, .9, t(.7, 2)), many(cyl(.035, .035, .012, {}, 14), times(24, i => [-.5 + (i % 8) * .143, .05, [-.32, .3, .38][i / 8 | 0]]), t(.95)), lamp(-.4, .06, .42, t(.6, 1)), lamp(0, -.04, .62, { kind: KIND.signal, tone: .6 }), lamp(.4, .06, .42, t(.6, 2))));
  },
  // The digits are the name of the chip that came from such a calculator.
  'pocket-calculator': k => {
    const { group, at, turn, box, slab, many } = k, SEG = { 4: 'fgbc', 0: 'abcdef' }, bar = { a: [0, .15, 1], d: [0, -.15, 1], g: [0, 0, 1], b: [.05, .075, 0], c: [.05, -.075, 0], f: [-.05, .075, 0], e: [-.05, -.075, 0] };
    const all = [...'4004'].flatMap((d, i) => [...SEG[d]].map(s => ({ x: -.285 + i * .19 + bar[s][0], z: -.42 - bar[s][1] * .85, flat: bar[s][2] }))), lit = flat => many(flat ? box(.085, .014, .026) : box(.024, .014, .105), all.filter(s => !!s.flat === flat).map(s => [s.x, .135, s.z]), sig(k));
    const keys = times(20, i => ({ x: -.29 + (i % 4) * .193, z: -.1 + (i / 4 | 0) * .148, last: i % 4 === 3 }));
    return k.pack(group(slab(1.1, .05, 1.3, .05, t(.9)), at(box(.7, .3, .1, t(.6)), 0, .05, -.42), at(turn(group(slab(.94, .12, 1.36, .07, t(.4)), at(box(.82, .014, .34, t(.06)), 0, .12, -.42), lit(true), lit(false), many(box(.14, .06, .1), keys.filter(q => !q.last).map(q => [q.x, .12, q.z]), t(.96)), many(box(.14, .06, .1), keys.filter(q => q.last).map(q => [q.x, .12, q.z]), t(.6, 1))), .28, 0, 0), 0, .24, .02)));
  },
  'dna-sequencing': k => {
    const { group, at, box, slab, bar, tube, many } = k, n = 15, R = .2, y = i => .14 + i * .085, a = i => i * .52, p = (i, s) => [Math.cos(a(i)) * R * s, y(i), Math.sin(a(i)) * R * s], hue = [t(.55, 1), t(.6, 2), sig(k), t(.25)], pair = i => [[0, 1], [2, 3], [1, 0], [3, 2]][(i * 7 + (i >> 1)) % 4];
    const strand = s => tube(times(n * 2 - 1, i => p(i / 2, s)), .038, t(s > 0 ? .9 : .6), 90, 10), steps = times(n, i => pair(i).map((c, j) => bar([0, y(i), 0], p(i, j ? 1 : -1), .026, hue[c], 8))).flat();
    const rows = times(20, i => ({ lane: (i * 7 + (i >> 1)) % 4, y: .2 + i * .056 }));
    return k.pack(group(slab(1.3, .06, .95, .06, t(.82)), at(box(1.0, 1.32, .05, t(.97)), 0, .06, -.34), ...hue.map((h, l) => many(box(.17, .026, .02), rows.filter(r => r.lane === l).map(r => [-.33 + l * .22, r.y, -.305]), h)), at(group(strand(1), strand(-1), ...steps), -.32, 0, .24)));
  },
};
