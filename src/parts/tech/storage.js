// Things that keep sound, pictures and data: records and tapes, discs, cards, and what may come next.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
const base = (k, w = 1.25, d = 1.2) => k.slab(w, .05, d, .06, t(.88));
/** The outline of a box with one corner cut off (top right), from y = 0 up. */
const cut = (w, h, c) => [[-w / 2, 0], [w / 2, 0], [w / 2, h - c], [w / 2 - c, h], [-w / 2, h]];
/** A disc that stands on its edge and leans back, the data side to the front. */
const lean = (k, o, r, a = .16) => k.at(k.turn(k.at(k.turn(o, H, 0, 0), 0, r, 0), -a, 0, 0), 0, .05, 0);

export default {
  // The arm rests on the disc, and the needle rides in the groove.
  'phonograph-record': k => {
    const { group, at, cyl, bar, many, washer } = k, y = .27, c = [-.1, .02], disc = r => [r, r - .008, .006];
    return k.pack(group(base(k), at(k.slab(1.16, .15, 1.0, .05, t(.45, 1)), 0, .05, 0), at(cyl(.45, .45, .03, t(.7), 64), c[0], .2, c[1]), at(cyl(.43, .43, .02, t(.1), 64), c[0], .235, c[1]),
      ...times(6, i => at(washer(...disc(.41 - i * .042), t(i === 3 ? .55 : .3), 64), c[0], .254, c[1])), at(cyl(.15, .15, .012, t(.7, 2), 40), c[0], .254, c[1]), at(cyl(.014, .014, .07, t(.95), 12), c[0], .254, c[1]),
      at(cyl(.07, .07, .1, t(.25), 24), .47, .2, -.36), at(cyl(.035, .035, .13, t(.8), 16), .47, .28, -.36), bar([.47, .39, -.36], [.47, .37, .06], .018, t(.95), 12), bar([.47, .37, .06], [.27, .32, .2], .018, t(.95), 12), bar([.47, .39, -.36], [.47, .39, -.46], .042, t(.35), 16),
      at(k.turn(k.box(.06, .045, .12, t(.15)), 0, -.95, 0), .235, .285, .222), bar([.21, .285, .24], [.205, y - .012, .244], .009, sig(k), 8), many(cyl(.035, .035, .035, {}, 18), [[.47, .2, .36], [.36, .2, .42]], t(.85))));
  },
  // Two spools and the head between them. The wire is so thin that only its path can be seen.
  'wire-recording': k => {
    const { group, at, box, cyl, many, tube, turn, washer } = k, y = .62, z = .1;
    const spool = full => turn(group(at(washer(.21, .05, .025, t(.75), 44), 0, -.075, 0), at(washer(.21, .05, .025, t(.75), 44), 0, .05, 0), at(cyl(full, full, .1, t(.45, 1), 40), 0, -.05, 0), at(cyl(.045, .045, .2, t(.2), 16), 0, -.1, 0), many(cyl(.02, .02, .01, {}, 10), times(3, i => [Math.sin(i * TAU / 3) * .13, .075, Math.cos(i * TAU / 3) * .13]), t(.2))), H, 0, 0);
    return k.pack(group(base(k), at(k.slab(1.1, .28, .8, .05, t(.5, 2)), 0, .05, 0), at(box(1.0, .66, .08, t(.25)), 0, .33, -.1), at(spool(.17), -.28, y + .06, z), at(spool(.09), .28, y + .06, z),
      at(box(.18, .16, .16, t(.85)), 0, .33, .08), at(box(.05, .06, .165, sig(k)), 0, .43, .082), tube([[-.42, y - .02, z], [-.3, .5, z + .03], [-.1, .485, z + .03], [.1, .485, z + .03], [.24, .5, z + .03], [.36, y + .02, z]], .009, sig(k), 40, 8),
      many(turn(cyl(.035, .035, .04, t(.9), 18), H, 0, 0).children[0], [[-.38, .19, .4], [-.26, .19, .4]], t(.9)), at(turn(cyl(.1, .1, .02, t(.95), 30), H, 0, 0), .3, .19, .4), k.bar([.3, .16, .425], [.34, .24, .425], .008, sig(k), 6)));
  },
  // The pencil winds the tape back without a player.
  'cassette-tape': k => {
    const { group, at, box, cyl, bar, extrude, many, turn, washer } = k, w = 1.06, h = .68, y = .4;
    const wheel = x => group(at(turn(washer(.085, .055, .03, t(.97), 28), H, 0, 0), x, y, .068), ...times(6, i => { const a = i * TAU / 6; return bar([x + Math.sin(a) * .06, y + Math.cos(a) * .06, .083], [x + Math.sin(a) * .035, y + Math.cos(a) * .035, .083], .011, t(.97), 6); }));
    const body = group(k.at(extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .12, t(.22)), 0, 0, 0), at(box(.92, .4, .012, t(.93)), 0, .2, .062), at(box(.92, .07, .014, t(.6, 1)), 0, .5, .063), many(box(.8, .008, .014), [[0, .56, .062]], t(.4)),
      at(box(.62, .2, .014, t(.12)), 0, .3, .064), at(box(.2, .12, .014, t(.45, 2)), -.06, .34, .066), wheel(-.2), wheel(.2), at(extrude([[-.38, 0], [.38, 0], [.33, .15], [-.33, .15]], .16, t(.3)), 0, 0, 0), many(turn(cyl(.022, .022, .012, {}, 14), H, 0, 0).children[0], [[-.48, .05, .06], [.48, .05, .06], [-.48, .63, .06], [.48, .63, .06]], t(.75)), many(turn(cyl(.026, .026, .012, {}, 14), H, 0, 0).children[0], [[-.17, .06, .078], [.17, .06, .078]], t(.05)));
    const pencil = group(bar([.2, y, .06], [.2, y, .12], .02, t(.1), 6), at(turn(cyl(.012, .04, .1, t(.95), 6), H, 0, 0), .2, y, .1), bar([.2, y, .2], [.2, y, .62], .04, sig(k), 6), bar([.2, y, .62], [.2, y, .7], .04, t(.7), 12));
    return k.pack(group(base(k), at(box(.9, .05, .3, t(.4)), 0, .05, -.18), at(turn(group(body, pencil), -.1, 0, 0), 0, .1, -.16)));
  },
  // A wire through a ring is a one, a wire beside it is a zero.
  'core-rope-memory': k => {
    const { group, at, box, many, tube, turn, washer } = k, x = i => -.42 + i * .21, y = .46;
    const words = [[1, 0, 1, 1, 0], [0, 1, 1, 0, 1], [1, 1, 0, 0, 1]];
    const wire = (w, r) => { const s = (r - 1) * .035; return tube([[-.6, y + s, .32], [-.53, y + s, .2], ...w.flatMap((b, i) => (b ? [[x(i) - .06, y + s, .1], [x(i) + .05, y + s, -.1]] : [[x(i) - .05, y + .24 + s * .8, .02], [x(i) + .05, y + .24 + s * .8, .02]])).map(([a, b, c], j) => [a, b, w[j >> 1] ? c : c + r * .03]), [.55, y + s, .2], [.61, y + s, .32]], .013, r === 1 ? sig(k) : t(.6, r ? 2 : 1), 120, 8); };
    return k.pack(group(base(k), many(box(.05, .74, .05), [[-.57, .05, -.24], [.57, .05, -.24]], t(.3)), many(box(1.19, .05, .05), [[0, .18, -.24], [0, .74, -.24]], t(.3)), ...times(5, i => at(turn(washer(.17, .095, .08, t(.35), 40), H, 0, 0), x(i), y, -.04)), ...times(5, i => at(box(.05, .1, .05, t(.7)), x(i), .19, 0)), at(box(1.14, .14, .16, t(.7)), 0, .05, 0),
      ...words.map(wire), ...words[1].map((b, i) => at(box(.09, .012, .09, b ? sig(k) : t(.97)), x(i), .05, .34)), ...words[1].map((b, i) => at(box(.09, .06, .09, b ? sig(k) : t(.97)), x(i), .062, .34))));
  },
  // The console has nothing of the game: it is all in the case.
  'rom-cartridge': k => {
    const { group, at, box, extrude, many, turn, tube } = k;
    const cart = group(extrude([[-.29, .06], [.29, .06], [.29, .5], [.25, .54], [-.25, .54], [-.29, .5]], .13, t(.35)), many(box(.45, .012, .135), times(3, i => [0, .43 + i * .03, 0]), t(.15)), at(box(.44, .29, .012, t(.96)), 0, .1, .066), at(box(.44, .07, .014, t(.6, 2)), 0, .32, .067), many(box(.05, .05, .014), [[-.1, .2, .067], [0, .2, .067], [.1, .2, .067], [-.05, .25, .067], [.05, .25, .067], [-.1, .15, .067], [.1, .15, .067]], sig(k)),
      at(box(.46, .12, .03, t(.55, 1)), 0, -.05, 0), many(box(.024, .085, .036), times(9, i => [-.18 + i * .045, -.05, 0]), t(.95)));
    return k.pack(group(base(k), at(k.slab(1.06, .2, .74, .06, t(.75)), 0, .05, -.12), at(box(.9, .03, .5, t(.55)), 0, .25, -.14), at(box(.66, .04, .2, t(.3)), 0, .28, -.14), at(box(.54, .008, .09, t(.03)), 0, .32, -.14), at(cart, 0, .52, -.14),
      many(box(.08, .03, .04), [[-.36, .25, .19], [-.24, .25, .19]], t(.25)), at(box(.04, .02, .04, sig(k)), .4, .25, .19), at(k.slab(.42, .07, .17, .04, t(.25)), .2, .05, .42), at(box(.11, .02, .035, t(.9)), .08, .12, .42), at(box(.035, .02, .11, t(.9)), .08, .12, .42), many(k.cyl(.027, .027, .02, {}, 16), [[.27, .12, .43], [.34, .12, .41]], sig(k)), tube([[-.01, .08, .42], [-.16, .07, .5], [-.3, .07, .36], [-.3, .12, .25]], .013, t(.2), 24, 7)));
  },
  // The drum is tilted, so each head writes a slanted track across the tape.
  vhs: k => {
    const { group, at, box, cyl, many, extrude, turn, washer } = k, y0 = .13, yb = .32, D = [0, -.24], R = .262;
    const wrap = times(25, i => { const a = -H - .25 + (Math.PI + .5) * i / 24; return [D[0] + Math.sin(a) * R, 0, D[1] - Math.cos(a) * R]; }), path = [[-.44, 0, .16], [-.4, 0, .02], ...wrap, [.4, 0, .02], [.44, 0, .16]];
    const tape = group(...path.slice(1).map((p, i) => { const q = path[i], dx = p[0] - q[0], dz = p[2] - q[2], l = Math.hypot(dx, dz); return at(turn(box(l + .006, .16, .008, t(.35, 2)), 0, -Math.atan2(dz, dx), 0), (p[0] + q[0]) / 2, yb - .02, (p[2] + q[2]) / 2); }));
    const drum = turn(group(cyl(.25, .25, .2, t(.75), 56), at(cyl(.25, .25, .16, t(.95), 56), 0, .215, 0), at(washer(.252, .2, .014, t(.1), 56), 0, .2, 0), at(cyl(.07, .07, .04, t(.4), 24), 0, .375, 0), many(cyl(.018, .018, .01, {}, 10), times(3, i => [Math.sin(i * 2.1) * .15, .375, Math.cos(i * 2.1) * .15]), t(.3)), at(box(.05, .035, .03, sig(k)), 0, .2, .245)), 0, 0, .1);
    const shell = group(at(k.slab(1.1, .15, .6, .03, t(.18)), 0, 0, 0), at(box(.44, .008, .32, t(.95)), 0, .15, .04), at(box(.44, .009, .06, t(.6, 1)), 0, .15, -.07), many(box(.34, .01, .012), [[0, .15, .05], [0, .15, .1], [0, .15, .15]], t(.5)), ...[-.38, .38].map(x => group(at(box(.24, .008, .3, t(.04)), x, .15, .04), at(cyl(x < 0 ? .11 : .07, x < 0 ? .11 : .07, .01, t(.4, 2), 28), x, .152, .04), at(washer(.05, .025, .013, t(.97), 20), x, .152, .04))));
    return k.pack(group(base(k, 1.25, 1.25), at(box(1.1, .08, .62, t(.5)), 0, .05, -.28), at(drum, ...[D[0], y0 + .03, D[1]]), tape, many(cyl(.028, .028, .24, {}, 16), [[-.42, y0, .03], [.42, y0, .03], [-.3, y0, -.02], [.3, y0, -.02]], t(.9)), at(shell, 0, .05, .3)));
  },
  // Four loops of bubbles on the garnet plate. The two coils around it make the field that turns.
  'bubble-memory': k => {
    const { group, at, box, cyl, many, tube } = k, y = .46, spots = times(4, l => times(18, i => { const u = i / 18, a = u * TAU, s = u < .5 ? 1 : -1; return [-.255 + l * .17 + s * .038, y + .036, (Math.cos(a)) * .27, (l * 5 + i * 7) % 4 > 0]; })).flat();
    const coil = (n, w, h, turn90) => group(...times(n, i => { const s = -.32 + i * .64 / (n - 1), q = Math.abs(s) < .4, p = [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]]; return q && group(...p.slice(1).map((b, j) => { const a = p[j], f = ([u, v]) => (turn90 ? [s, y + .015 + v, u] : [u, y + .015 + v, s]); return k.bar(f(a), f(b), .013, t(.6, turn90 ? 1 : 2), 8); })); }));
    const loops = times(4, l => tube([...times(25, i => { const a = i / 24 * TAU; return [-.255 + l * .17 + Math.sign(Math.sin(a) || 1) * Math.min(1, Math.abs(Math.sin(a)) * 3) * .038, y + .032, Math.cos(a) * .27]; })], .005, t(.5), 60, 5));
    return k.pack(group(base(k), at(box(1.06, .1, 1.0, t(.3)), 0, .05, 0), many(cyl(.03, .03, .2, {}, 12), [[-.44, .15, -.42], [.44, .15, -.42], [-.44, .15, .42], [.44, .15, .42]], t(.7)), at(box(.72, .03, .72, t(.96)), 0, y, 0), ...loops, many(cyl(.021, .021, .016, {}, 14), spots.filter(s => s[3]).map(s => s.slice(0, 3)), sig(k)),
      ...[-.37, .37].map(x => at(box(.05, .2, .8, t(.6, 1)), x, y - .085, 0)), ...[-.37, .37].map(z => at(box(.66, .12, .05, t(.6, 2)), 0, y - .045, z)), at(box(.95, .06, .95, t(.45)), 0, .29, 0), ...[-.44, .44].flatMap(x => [-.42, .42].map(z => k.bar([x, .35, z], [x, 1.02, z], .016, t(.7), 10))), at(k.washer(.5, .4, .07, t(.45), 56), 0, 1.0, 0), many(box(.05, .05, .07), times(9, i => [-.4 + i * .1, .06, .53]), t(.8))));
  },
  // As large as a record, but a laser reads it. The small one beside it is a CD.
  laserdisc: k => {
    const { group, at, box, cyl, washer } = k, R = .54;
    const disc = (r, hole, a) => group(washer(r, hole, .014, t(.88), 72), at(washer(r * .92, r * .4, .005, t(.7, a), 72), 0, .014, 0), ...[.55, .7, .85].map(q => at(washer(r * q, r * q - .008, .009, t(.97), 72), 0, .014, 0)), at(washer(r * .34, hole, .008, t(.95), 40), 0, .014, 0));
    const wedge = (r, a) => at(k.revolve([[r * .42, 0], [r * .9, 0], [r * .9, .012], [r * .42, .012]], { open: TAU - .42, start: a }, sig(k), 64), 0, .012, 0);
    return k.pack(group(base(k), at(box(1.0, .07, .16, t(.35)), 0, .05, -.24), at(lean(k, group(disc(R, .06, 1), wedge(R, .9)), R), -.03, .04, -.3), at(box(.4, .05, .12, t(.35)), .36, .05, .3), at(lean(k, group(disc(.215, .027, 2), wedge(.215, .9)), .215), .36, .03, .27), at(cyl(.02, .02, .01, t(.3), 10), -.5, .05, .5)));
  },
  // Heat from below, magnetism from above: only the spot where both meet is written.
  'magneto-optical-disk': k => {
    const { group, at, box, cyl, many, washer, helix } = k, y = .5, x = .22, z = .2;
    return k.pack(group(base(k), many(box(.05, y - .05, .05), [[-.5, .05, -.5], [.5, .05, -.5], [-.5, .05, .5]], t(.3)), at(washer(.5, .13, .025, t(.55, 1), 64), 0, y + .02, 0), at(washer(.51, .49, .035, t(.9), 64), 0, y + .015, 0), at(cyl(.13, .13, .05, t(.85), 32), 0, y + .01, 0), at(cyl(.04, .04, .06, t(.2), 16), 0, y + .02, 0),
      many(box(1.1, .1, .04), [[0, y - .02, -.53]], t(.25)), at(box(.04, .1, 1.1, t(.25)), -.53, y - .02, 0), at(box(.04, .1, .5, t(.25)), .53, y - .02, -.3), at(box(.5, .1, .04, t(.25)), -.3, y - .02, .53),
      many(box(.035, .012, .02), times(11, i => { const a = .3 + i * .16; return [Math.sin(a) * .36, y + .045, Math.cos(a) * .36, a]; }), t(.97)),
      at(box(.26, .13, .2, t(.2)), x, .05, z), at(cyl(.06, .05, .05, t(.8), 20), x, .18, z), at(cyl(.045, .012, y - .21, sig(k), 18), x, .23, z), at(cyl(.032, .032, .022, sig(k), 18), x, y + .044, z),
      at(cyl(.045, .03, .4, t(.75), 20), x, y + .16, z), at(helix(.075, .035, 7, .016, t(.6, 2)), x, y + .22, z), at(box(.1, .06, .1, t(.35)), x, y + .55, z), at(box(.1, .06, .78, t(.35)), x, y + .59, -.12), at(box(.1, y + .56, .08, t(.35)), x, .05, -.58)));
  },
  // A tower of floors with stairs: each floor needs a place where its wire can land.
  'flash-memory': k => {
    const { group, at, box, cyl, many } = k, n = 9, h = .078, w = i => .98 - i * .056;
    return k.pack(group(base(k), at(box(1.1, .08, .78, t(.3)), 0, .05, -.08), ...times(n, i => at(box(w(i), h * .56, .62, i === 5 ? sig(k) : t(i % 2 ? .75 : .55, 1)), -.51 + w(i) / 2, .13 + i * h, -.08)), ...times(n, i => at(box(w(i) - .012, h * .44, .6, t(.97)), -.51 + (w(i) - .012) / 2, .13 + i * h + h * .56, -.08)),
      many(cyl(.036, .036, .13, {}, 18), times(15, i => [-.42 + (i % 5) * .105, .13 + n * h, -.27 + Math.floor(i / 5) * .19]), t(.6, 2)), many(cyl(.016, .016, .14, {}, 10), times(15, i => [-.42 + (i % 5) * .105, .13 + n * h, -.27 + Math.floor(i / 5) * .19]), t(.98)),
      ...times(n - 1, i => at(cyl(.011, .011, n * h - i * h + .16, i === 5 ? sig(k) : t(.35), 8), -.51 + w(i) - .028, .13 + (i + 1) * h - .02, -.24 + (i % 3) * .14)), at(k.slab(.34, .06, .2, .02, t(.12)), .3, .05, .47), many(box(.022, .03, .04), times(6, i => [.18 + i * .048, .05, .585]), t(.85))));
  },
  // The slide is open: here the laser and the magnet reach the disc.
  minidisc: k => {
    const { group, at, box, cyl, extrude, many, turn, washer } = k, w = 1.0, h = .96, win = [[.12, .1], [.4, .1], [.4, .62], [.12, .62]], c = [0, .5];
    const body = group(extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .03, t(.6, 1), [win]), at(extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], .03, t(.35)), 0, 0, -.06), at(turn(cyl(.42, .42, .012, t(.93), 64), H, 0, 0), c[0], c[1], -.04), ...[.36, .29, .22].map(r => at(turn(washer(r, r - .01, .006, t(.5), 64), H, 0, 0), c[0], c[1], -.028)), at(turn(cyl(.03, .03, .012, sig(k), 18), H, 0, 0), .27, .4, -.028),
      at(box(.32, .64, .012, t(.9)), -.12, .06, .017), many(box(.012, .5, .016), [[-.22, .12, .018], [-.19, .12, .018], [-.16, .12, .018]], t(.45)), at(box(.8, .16, .012, t(.97)), 0, .74, .017), at(box(.5, .02, .015, t(.3)), -.1, .84, .017), at(box(.34, .02, .015, t(.3)), -.18, .79, .017), at(box(w, .05, .036, t(.2)), 0, 0, 0));
    return k.pack(group(base(k), at(box(.9, .06, .26, t(.35)), 0, .05, -.12), at(turn(body, -.14, 0, 0), 0, .1, -.08)));
  },
  // The holes are in the card and the pins are in the slot.
  compactflash: k => {
    const { group, at, box, many, turn } = k, xs = times(12, i => -.38 + i * .069);
    const card = group(box(.98, .82, .11, t(.3)), at(box(.86, .54, .012, t(.95)), 0, .2, .056), at(box(.86, .14, .014, sig(k)), 0, .56, .057), many(box(.5, .024, .014), [[-.12, .4, .057], [-.12, .34, .057]], t(.35)), at(box(.98, .07, .115, t(.75)), 0, 0, 0), many(box(.034, .02, .006), xs.flatMap(x => [[x, .012, .06], [x, .042, .06]]), t(.02)), ...[-.5, .5].map(x => at(box(.02, .6, .05, t(.7)), x, .04, 0)));
    return k.pack(group(base(k), at(k.slab(1.1, .06, .72, .04, t(.5, 1)), 0, .05, 0), at(box(1.08, .1, .34, t(.2)), 0, .11, 0), at(box(1.0, .012, .22, t(.6)), 0, .21, 0), many(box(.02, .1, .02), xs.flatMap(x => [[x, .22, -.045], [x, .22, .045]]), t(.97)), ...[-.53, .53].map(x => at(box(.05, .3, .16, t(.2)), x, .21, 0)), at(turn(card, 0, 0, 0), 0, .46, 0), many(box(.12, .04, .1), [[-.35, .11, .26], [-.15, .11, .26], [.2, .11, .26]], t(.1))));
  },
  'zip-disk': k => {
    const { group, at, box, cyl, many, washer } = k, y = .3, z = .3;
    return k.pack(group(base(k), many(box(.1, .03, .1), [[-.4, .05, -.4], [.4, .05, -.4], [-.4, .05, .16], [.4, .05, .16]], t(.15)), at(k.slab(1.04, .42, .76, .08, t(.45, 1)), 0, .08, -.14), at(k.slab(.8, .02, .5, .06, t(.6, 1)), 0, .5, -.16), at(box(.86, .1, .03, t(.04)), 0, y - .03, .235), at(box(.05, .04, .02, sig(k)), -.38, .16, .245), at(box(.1, .06, .03, t(.9)), .36, .15, .245),
      at(k.slab(.78, .07, .62, .03, t(.25)), 0, y - .015, z), at(box(.52, .008, .26, t(.96)), .06, y + .055, .43), at(box(.52, .01, .05, t(.6, 2)), .06, y + .055, .33), many(box(.36, .011, .014), [[.02, y + .055, .43], [.02, y + .055, .48]], t(.4)), at(box(.78, .02, .03, t(.75)), 0, y + .01, .605),
      at(cyl(.03, .03, .008, t(.8), 14), -.31, y + .055, .5), many(box(.34, .006, .02), times(5, i => [.14, .52, -.33 + i * .05]), t(.25))));
  },
  // The red light goes through the upper layer and ends on the lower one.
  dvd: k => {
    const { group, at, cyl, box, many, revolve, turn } = k, open = 1.9, start = Math.PI / 4 - open / 2, ring = (y, h, hint) => at(revolve([[.14, 0], [.55, 0], [.55, h], [.14, h]], { open, start }, hint, 72), 0, y, 0);
    const pits = (y, r0, tone) => many(box(.055, .014, .018), [r0, r0 + .08, r0 + .16, r0 + .24, r0 + .32].flatMap((r, j) => times(Math.round(r * 34), i => { const a = start + open + .12 + (TAU - open - .24) * i / Math.round(r * 34); return [Math.sin(a) * r, y, Math.cos(a) * r, a, (i * 5 + j * 3) % 3 ? 1 : .5, 1, 1]; })), t(tone)), a = start + open + .5, x = Math.sin(a) * .4, z = Math.cos(a) * .4;
    return k.pack(group(base(k), at(cyl(.17, .2, .13, t(.3), 32), 0, .05, 0), cyl(.05, .05, .82, t(.6), 16), ring(.3, .05, t(.6, 1)), pits(.35, .18, .97), ring(.62, .04, glass(k, .7)), pits(.66, .18, .2), many(cyl(.02, .02, .27, {}, 10), [[-.5, .35, -.1], [-.2, .35, -.47]], t(.8)),
      at(box(.26, .12, .2, t(.2)), x, 1.24, z), at(cyl(.045, .06, .06, t(.8), 20), x, 1.18, z), at(cyl(.014, .055, .84, sig(k), 20), x, .355, z), at(turn(cyl(.05, .05, .012, sig(k), 20), 0, 0, 0), x, .35, z), k.bar([x, 1.3, z], [x - .3, 1.3, z - .3], .03, t(.5), 12)));
  },
  // The three sizes of the card, from the front: only the smallest one is still in every shop.
  'sd-card': k => {
    const { group, at, box, extrude, many, turn } = k;
    const back = group(extrude(cut(.74, .98, .17), .07, t(.25, 1)), many(box(.07, .17, .012), times(8, i => [-.31 + i * .08, .77 - (i > 6 ? .05 : 0), .036]), t(.97)), many(box(.012, .2, .03), times(7, i => [-.27 + i * .08, .755, .03]), t(.1)), at(box(.6, .42, .012, t(.94)), 0, .2, .036), at(box(.6, .1, .014, sig(k)), 0, .52, .037), many(box(.36, .025, .014), [[-.08, .42, .037], [-.08, .35, .037]], t(.35)), at(box(.03, .1, .09, t(.97)), -.375, .62, 0));
    const micro = group(extrude([[-.15, 0], [.15, 0], [.15, .22], [.11, .27], [.11, .4], [-.15, .4]], .03, t(.15)), many(box(.02, .08, .012), times(7, i => [-.125 + i * .034, .3, .016]), t(.97)), at(box(.2, .1, .012, sig(k)), -.01, .07, .016));
    return k.pack(group(base(k), at(box(.86, .06, .22, t(.4)), -.12, .05, -.12), at(turn(back, -.13, 0, 0), -.12, .1, -.08), at(box(.38, .04, .14, t(.4)), .38, .05, .34), at(turn(micro, -.2, 0, 0), .38, .08, .36)));
  },
  'usb-flash-drive': k => {
    const { group, at, box, many, turn } = k, y = .3;
    const stick = group(k.slab(.4, .06, .72, .07, t(.3, 1)), at(box(.32, .022, .62, t(.55, 2)), 0, .06, 0), at(box(.22, .06, .26, t(.1)), 0, .082, .1), many(box(.03, .02, .02), times(5, i => [-.09 + i * .045, .082, .245]), t(.9)), many(box(.03, .02, .02), times(5, i => [-.09 + i * .045, .082, -.045]), t(.9)), at(box(.14, .05, .13, t(.25)), -.04, .082, -.16), at(box(.05, .03, .05, sig(k)), .1, .082, -.24), at(box(.08, .05, .05, t(.95)), .07, .082, -.13),
      ...[-1, 1].map(s => at(box(.016, .11, .3, t(.88)), s * .142, .015, -.5)), at(box(.3, .016, .3, t(.88)), 0, .01, -.5), at(box(.26, .03, .27, t(.97)), 0, .028, -.49), many(box(.034, .01, .2), times(4, i => [-.09 + i * .06, .058, -.51]), sig(k)));
    return k.pack(group(base(k), many(box(.08, y - .05, .3), [[-.33, .05, -.12], [.08, .05, -.12]], t(.6)), at(turn(stick, 0, -H, 0), -.14, y, -.12), at(turn(group(k.slab(.36, .15, .34, .05, t(.3, 1)), at(box(.03, .1, .2, t(.05)), .17, .025, 0), at(box(.2, .012, .1, t(.95)), -.02, .15, 0)), 0, 0, 0), .16, .05, .4)));
  },
  // Three pieces of the same size: smaller pits and a smaller spot make room for more.
  'blu-ray': k => {
    const { group, at, box, cyl, many } = k, kinds = [[-.4, .1, .055, .07, .42], [0, .062, .036, .046, .42], [.4, .034, .02, .026, .42]];
    const pits = (x, gap, w) => { const l = []; for (let r = 0, X = -.14; X <= .1401; X += gap, r++) for (let Z = -.42, i = 0; Z < .42;) { const s = [1.4, 2.2, 3][(i++ * 7 + r * 5) % 3] * w; if (Z + s < .44) l.push([x + X, .32, Z + s / 2, 0, w, .022, s]); Z += s + w * 1.3; } return l; };
    return k.pack(group(base(k, 1.3), ...kinds.flatMap(([x, gap, w, spot], i) => { const a = i === 2 ? sig(k) : t(.6, 2 - i); return [at(box(.35, .22, .96, i === 2 ? t(.35) : t(.55)), x, .05, 0), at(box(.35, .05, .96, t(.85)), x, .27, 0), many(box(1, 1, 1), pits(x, gap, w), t(.12)), at(cyl(spot, spot, .012, a, 28), x, .335, .08), at(cyl(spot * .75, spot * 2 + .02, .5, a, 28), x, .345, .08), at(k.washer(spot * 2 + .07, spot * 2 + .015, .06, t(.3), 32), x, .85, .08), at(box(.03, .03, .42, t(.3)), x, .86, -.24)]; }),
      at(box(1.15, .08, .06, t(.3)), 0, .84, -.44), many(box(.05, .82, .05), [[-.55, .05, -.52], [.55, .05, -.52]], t(.3)), many(box(1.15, .05, .05), [[0, .85, -.5]], t(.3))));
  },
  // Four kinds of steps, two bits for each one.
  'dna-storage': k => {
    const { group, at, ball, bar, box, cyl, many, tube } = k, n = 19, r = .25, c = [-.14, -.08], y = i => .2 + i * .062, a = i => i * .56, p = (i, s) => [c[0] + Math.sin(a(i) + s) * r, y(i), c[1] + Math.cos(a(i) + s) * r];
    const strand = s => tube(times(n * 2 - 1, i => p(i / 2, s)), .034, t(s ? .35 : .85), 150, 10), tones = [t(.6, 1), t(.6, 2), sig(k), t(.97)];
    return k.pack(group(base(k), at(cyl(.36, .36, .06, t(.4), 48), c[0], .05, c[1]), at(cyl(.02, .02, .1, t(.7), 10), c[0], .1, c[1]), strand(0), strand(2.4), ...times(n - 1, i => { const q = p(i + .5, 0), s = p(i + .5, 2.4), m = q.map((v, j) => (v + s[j]) / 2), u = (i * 5 + (i >> 2)) % 4; return group(bar(q, m, .022, tones[u], 10), bar(m, s, .022, tones[u ^ 1], 10)); }),
      // the tube with the molecules
      at(box(.3, .05, .22, t(.35)), .4, .05, .36), at(cyl(.03, .075, .12, t(.6, 1), 24), .4, .1, .36), at(cyl(.075, .075, .2, glass(k, .8), 24), .4, .22, .36), at(cyl(.09, .09, .06, t(.3), 24), .4, .42, .36), many(ball(.013, {}, 8), [[.45, .16, .43], [.37, .19, .44]], sig(k))));
  },
  // A beam ends at one point in the glass and leaves a mark there.
  'glass-storage': k => {
    const { group, at, box, cyl, many, bar } = k, y = .22, layers = 4, spots = [];
    for (let l = 0; l < layers; l++) for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i * 7 + j * 5 + l * 3 + i * j) % 5 > 1) spots.push([-.32 + i * .08, y + .06 + l * .1, -.32 + j * .08, ((i + j * 2 + l) % 4) * .8, l]);
    const X = .16, Z = .16, top = y + .36, edge = .42, up = y + layers * .1 + .04;
    return k.pack(group(base(k), at(box(1.0, .1, 1.0, t(.35)), 0, .05, 0), many(box(.1, .07, .1), [[-.38, .15, -.38], [.38, .15, -.38], [-.38, .15, .38], [.38, .15, .38]], t(.7)), at(box(.86, .015, .86, t(.9)), 0, y - .005, 0), ...times(layers, l => many(box(.045, .014, .018), spots.filter(s => s[4] === l).map(s => s.slice(0, 4)), t([.1, .45, .1, .45][l], l % 2 ? 1 : 0))),
      ...[y, up].flatMap(h => [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([a, b, c, d]) => bar([a * edge, h, b * edge], [c * edge, h, d * edge], .009, t(.6, 1), 6))), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => bar([a * edge, y, b * edge], [a * edge, up, b * edge], .009, t(.6, 1), 6)),
      at(k.ball(.032, sig(k), 18), X, top, Z), at(cyl(.006, .06, .52, sig(k), 20), X, top, Z), at(cyl(.07, .1, .1, t(.8), 28), X, 1.1, Z), at(cyl(.1, .1, .16, t(.25), 28), X, 1.2, Z), at(box(.12, .1, .74, t(.35)), X, 1.24, -.22), at(box(.12, 1.2, .1, t(.35)), X, .05, -.55)));
  },
};
