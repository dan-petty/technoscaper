// The guards of a network: those that stand in the way, and those that only watch.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 });
const base = (k, w = 1.25, d = 1.2) => k.slab(w, .05, d, .06, t(.88));
const front = (k, r, h, hint, seg = 32) => k.turn(k.cyl(r, r, h, hint, seg), H, 0, 0);
const lens = (k, R = .13) => k.group(k.turn(k.washer(R, R * .8, .05, t(.15), 36), H, 0, 0), k.at(front(k, R * .8, .01, t(.95), 36), 0, 0, .015));
/** A small computer with a screen that looks to the front. */
const screen = (k, w = .5, h = .36) => k.group(k.slab(w * .5, .03, .18, .02, t(.4)), k.at(k.box(.06, .08, .05, t(.4)), 0, .03, 0), k.at(k.slab(w, h, .05, .02, t(.3)), 0, .1, 0), k.at(k.box(w - .06, h - .06, .01, t(.97)), 0, .13, .026));
/** A flat arrow on the ground that points to +x. The middle is the origin. */
const arrow = (k, long, wide, hint) => { const a = long / 2, w = wide / 2; return k.turn(k.extrude([[-a, -w * .45], [a - w * 1.3, -w * .45], [a - w * 1.3, -w], [a, 0], [a - w * 1.3, w], [a - w * 1.3, w * .45], [-a, w * .45]], .02, hint), -H, 0, 0); };
const server = (k, accent) => k.group(k.slab(.26, .5, .3, .02, t(.7)), k.many(k.box(.2, .06, .012, t(.3)), times(4, i => [0, .08 + i * .1, .152])), k.many(k.box(.025, .025, .014, t(.6, accent)), times(4, i => [.07, .098 + i * .1, .155])));

export default {
  // Letters go through a gate on a belt. The bad one lies in front.
  waf: k => {
    const { group, at, box, many, slab, cyl, turn } = k, y = .24, page = (red, lines = 3) => group(box(.2, .014, .25, t(.98)), many(box(.13, .006, .02), times(lines, i => [0, .014, -.07 + i * .05]), t(.35)), ...(red ? [at(box(.15, .01, .035, sig(k)), 0, .014, .085)] : []));
    const belt = group(at(slab(1.2, .07, .34, .03, t(.35)), 0, y - .07, 0), many(cyl(.022, .022, y - .1, {}, 10), [-.52, .52].flatMap(x => [-.12, .12].map(z => [x, .05, z])), t(.5)));
    const gate = group([-.25, .25].map(z => at(box(.2, .74, .09, t(.6, 1)), .02, .05, z)), at(box(.24, .15, .6, t(.6, 1)), .02, .72, 0));
    const shield = k.extrude([[0, -.15], [.09, -.08], [.12, .02], [.12, .12], [0, .16], [-.12, .12], [-.12, .02], [-.09, -.08]], .05, t(.55, 2));
    return k.pack(group(base(k), at(belt, 0, 0, -.14), at(gate, 0, 0, -.14), at(turn(shield, 0, H, 0), .17, .82, -.14), at(page(false), -.46, y, -.14), at(page(true), -.2, y, -.14), at(page(false), .3, y, -.14), at(page(false), .52, y + .001, -.14),
      at(group(slab(.42, .03, .36, .02, t(.5)), [-1, 1].map(s => at(box(.02, .08, .36, t(.4)), s * .2, .03, 0)), at(box(.42, .08, .02, t(.4)), 0, .03, -.17)), .02, .05, .38), at(turn(page(true), 0, .3, 0), .02, .085, .39), at(turn(arrow(k, .3, .16, t(.5, 3)), 0, -H, 0), .02, .055, .13)));
  },
  // One cable passes through. The third one carries the copy.
  'port-mirroring': k => {
    const { group, at, box, many, slab, tube } = k, z = -.24, h = .16, bits = (n, f, hint) => many(box(.05, .05, .05), times(n, f), hint);
    const box3 = group(slab(.34, .2, .26, .03, t(.55, 1)), at(box(.12, .012, .03, t(.95)), 0, .2, 0), at(box(.09, .09, .02, t(.15)), 0, .06, .13), [-1, 1].map(s => at(box(.02, .1, .1, t(.15)), s * .17, .06, 0)));
    const show = screen(k, .54, .38), wave = many(box(.03, 1, .012), times(9, i => [-.18 + i * .045, .17, .035, 0, 1, [.06, .14, .22, .1, .18, .24, .08, .16, .1][i], 1]), t(.55, 2));
    return k.pack(group(base(k), at(server(k, 2), -.47, .05, z), at(server(k, 2), .47, .05, z), at(box3, 0, .05, z), tube([[-.34, h, z], [-.17, h, z]], .024, t(.2), 8, 12), tube([[.17, h, z], [.34, h, z]], .024, t(.2), 8, 12), tube([[0, .15, z + .14], [0, .13, z + .22], [0, .075, z + .32], [0, .075, .24]], .024, t(.55, 2), 24, 12),
      bits(2, i => [-.29 + i * .07, h + .04, z], t(.6, 1)), bits(2, i => [.22 + i * .07, h + .04, z], t(.6, 1)), bits(2, i => [0, .11, .02 + i * .09], t(.75, 2)), at(group(show, wave), 0, .05, .36)));
  },
  // The packets run past, the lens looks at each one, and the lamp is on.
  'intrusion-detection': k => {
    const { group, at, box, many, slab, cyl, bar, ball, turn, dish } = k, z = .24, X = times(7, i => -.51 + i * .17), bad = 4;
    const post = group(cyl(.1, .12, .05, t(.3), 28), bar([0, .05, 0], [0, .92, 0], .03, t(.35), 14), bar([0, .74, 0], [0, .74, .28], .024, t(.35), 12)), lamp = group(cyl(.09, .09, .04, t(.25), 28), at(cyl(.07, .07, .1, sig(k), 28), 0, .04, 0), at(ball(.07, sig(k), 20), 0, .14, 0));
    return k.pack(group(base(k), at(slab(1.22, .05, .26, .02, t(.4)), 0, .05, z), many(box(.12, .12, .12), X.filter((_, i) => i !== bad).map(x => [x, .1, z]), t(.7, 1)), at(box(.12, .12, .12, sig(k)), X[bad], .1, z), at(post, X[bad], .05, -.18), at(lamp, X[bad], .97, -.18), at(turn(lens(k, .15), -.75, 0, 0), X[bad], .62, .13),
      [1, 2].map(i => at(turn(k.washer(.1 + i * .06, .085 + i * .06, .014, t(.5, 3), 36), 0, 0, 0), X[bad], 1.03, -.18)), at(group(slab(.5, .04, .34, .03, t(.6)), many(box(.36, .008, .025), times(5, i => [0, .04, -.11 + i * .055]), t(.25))), -.32, .05, -.3)));
  },
  // The shelf is near the readers. The globe is far.
  'web-proxy': k => {
    const { group, at, box, many, slab, tube, ball, ring, cyl } = k;
    const shelf = group(at(box(.03, .74, .26, t(.5, 1)), -.29, 0, 0), at(box(.03, .74, .26, t(.5, 1)), .29, 0, 0), at(box(.58, .74, .02, t(.65, 1)), 0, 0, -.12), times(4, i => at(box(.58, .025, .26, t(.5, 1)), 0, i * .238, 0)), many(box(.03, .17, .18), times(3, r => times(11, c => [-.235 + c * .046, .025 + r * .238, .01]).filter((_, c) => (r * 5 + c * 3) % 7)).flat(), t(.96)), many(box(.03, .17, .18), [[-.05, .025, .03], [.13, .263, .03], [-.144, .501, .03]], t(.6, 2)));
    const globe = group(cyl(.12, .12, .04, t(.4), 28), at(cyl(.02, .02, .08, t(.4), 10), 0, .04, 0), at(ball(.2, t(.8, 2), 32), 0, .3, 0), [-.1, 0, .1].map(y => at(cyl(Math.sqrt(.0408 - y * y) + .003, Math.sqrt(.0408 - y * y) + .003, .008, t(.3), 40), 0, .3 + y, 0)));
    return k.pack(group(base(k), at(shelf, .26, .05, -.3), at(globe, -.42, .05, -.2), tube([[-.31, .08, -.2], [-.16, .08, -.2], [-.03, .08, -.24]], .012, t(.25), 20, 8), [-.3, .32].map(x => group(at(screen(k, .36, .27), x, .05, .42), many(box(.22, .02, .01), times(4, i => [x, .22 + i * .045, .452]), t(.4)))), [-.22, .28].map(x => at(k.turn(arrow(k, .22, .17, t(.55, 1)), 0, -H, 0), x, .055, .18))));
  },
  // Many red balls and a few blue ones go in. Only the blue ones come out.
  'ddos-filter': k => {
    const { group, at, box, many, slab, revolve, tube, ball } = k, y = .5, wall = revolve([[.1, 0], [.12, 0], [.36, .3], [.36, .34], [.33, .34], [.1, .03]], {}, t(.6, 1), 48), x = -.16, z = -.2;
    const pile = times(26, i => { const a = i * 2.4, r = .055 * Math.sqrt(i + .5); return [x + r * Math.cos(a), y + .3 + .05 * ((i * 7) % 3) + (.28 - r) * .22, z + r * Math.sin(a)]; }), fall = [[.1, 1.06, -.1], [-.2, 1.1, .05], [-.34, 1.12, -.25], [-.02, 1.2, -.3], [-.22, 1.25, -.12]], good = i => i % 9 === 4;
    const bin = group(slab(.52, .02, .36, .02, t(.4)), [-1, 1].map(s => at(box(.02, .16, .36, t(.5)), s * .25, .02, 0)), at(box(.52, .16, .02, t(.5)), 0, .02, -.17), at(box(.52, .07, .02, t(.5)), 0, .02, .17));
    return k.pack(group(base(k), at(wall, x, y, z), k.cyl && at(k.cyl(.11, .11, y - .1, t(.45, 1), 32), x, .1, z), many(k.bar([0, 0, 0], [0, y + .16, 0], .018, {}, 10), [[-.44, .05, -.44], [.12, .05, -.44], [-.44, .05, .06], [.12, .05, .06]], t(.35)), many(ball(.045, {}, 14), [...pile.filter((_, i) => !good(i)), ...fall.slice(1)], sig(k)), many(ball(.045, {}, 14), [...pile.filter((_, i) => good(i)), fall[0]], t(.75, 2)),
      at(bin, x, .05, .33), many(ball(.045, {}, 14), times(12, i => [x - .17 + (i % 5) * .085, .115 + (i > 9 ? .07 : 0), .24 + (Math.floor(i / 5) % 2) * .09]), sig(k)), at(k.turn(box(.16, .03, .3, t(.45, 1)), .5, 0, 0), x, .2, .02), tube([[x + .1, .2, z], [.12, .2, z], [.3, .2, z]], .05, t(.45, 1), 12, 16), at(server(k, 2), .44, .05, z), many(ball(.035, {}, 12), [[.44, .59, z]], t(.7, 2))));
  },
  // Four machines write, one funnel collects, and one bar is red.
  siem: k => {
    const { group, at, box, many, slab, tube, revolve, bar } = k, z = -.3, funnel = revolve([[.05, 0], [.07, 0], [.07, .1], [.27, .26], [.27, .29], [.24, .29], [.05, .11]], {}, t(.6, 1), 44), X = [-.48, -.27, .27, .48];
    const tall = [.1, .16, .08, .2, .13, .27, .11], show = group(screen(k, .78, .46), many(box(.06, 1, .012), tall.map((h, i) => [-.27 + i * .09, .16, .035, 0, 1, h, 1]).filter((_, i) => i !== 5), t(.6, 2)), at(box(.06, tall[5], .012, sig(k)), .18, .16, .035));
    const strip = (x, d) => tube([[x, .5, d], [x * .9, .84, d], [x * .5, 1, (d + z) / 2], [x * .3, .92, z], [x * .22, .8, z]], .016, t(.96), 32, 8);
    return k.pack(group(base(k), X.map((x, i) => group(at(slab(.17, .42, .24, .02, t([.6, .75, .75, .6][i])), x, .05, -.42 + (i % 3 ? .02 : .2)), many(box(.11, .02, .012), times(4, j => [x, .14 + j * .08, -.42 + (i % 3 ? .02 : .2) + .124]), t(.3)))), X.map((x, i) => strip(x, -.42 + (i % 3 ? .02 : .2))), at(funnel, 0, .56, z), bar([0, .3, z], [0, .58, z], .045, t(.45, 1), 16), tube([[0, .32, z], [0, .3, -.12], [0, .3, .12]], .03, t(.45, 1), 16, 10), at(show, 0, .05, .3)));
  },
  // The lamp shines one way. There is no lamp on the other side.
  'data-diode': k => {
    const { group, at, box, many, slab, cyl, bar, turn } = k, y = .42, half = (s, accent) => group(slab(.36, .62, .52, .03, t(.65, accent)), many(box(.2, .02, .012), times(3, i => [0, .12 + i * .06, .262]), t(.2)), at(turn(cyl(.1, .1, .05, t(.2), 32), 0, 0, H), s < 0 ? .23 : -.18, y - .05, 0));
    return k.pack(group(base(k), at(half(-1, 1), -.41, .05, -.1), at(half(1, 2), .41, .05, -.1), at(turn(cyl(.07, .055, .05, sig(k), 28), 0, 0, -H), -.18, y, -.1), many(cyl(.02, .02, .055, {}, 12), [[-.1, y - .0275, -.1], [-.01, y - .0275, -.1], [.08, y - .0275, -.1]].map(([a, b, c]) => [a, b, c]), sig(k)), at(arrow(k, .62, .26, t(.55, 3)), 0, .06, .36),
      at(turn(k.extrude([[-.1, -.09], [.07, 0], [-.1, .09]], .03, t(.3)), 0, 0, 0), -.01, .82, -.1), at(box(.025, .18, .03, t(.3)), .075, .73, -.1), bar([-.26, .82, -.1], [-.1, .82, -.1], .012, t(.3), 10), bar([.08, .82, -.1], [.26, .82, -.1], .012, t(.3), 10), many(cyl(.012, .012, .16, {}, 10), [[-.26, .66, -.1], [.26, .66, -.1]], t(.3))));
  },
};
