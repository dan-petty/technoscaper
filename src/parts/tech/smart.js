// Smart things: the house that listens to its wires, the meter, the wrist, the speaker, and the small computers near all of them.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sig = k => ({ kind: k.KIND.signal, tone: .6 }), screen = k => ({ kind: k.KIND.screen, tone: .3 });
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint, seg = 5) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, -d / 2), hint);
/** Cylinder along z, centred on the origin. */
const rod = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** A bulb on a lamp foot. */
const lamp = (k, lit) => k.group(k.cyl(.13, .13, .03, { tone: .2 }, 24), k.cyl(.018, .018, .42, { tone: .3 }, 8), k.at(k.cyl(.21, .12, .22, lit ? { tone: .9, accent: 2 } : { tone: .9 }, 28), 0, .42, 0));

export default {
  // The code dials: one letter for the house, one number for the lamp.
  'x10-home': k => {
    const { group, at, box, many, tube, turn } = k, module = (x, z) => at(group(plate(k, .26, .34, .16, .04, { tone: .92 }), at(rod(k, .055, .03, { tone: .3, accent: 1 }, 20), -.055, .2, .085), at(rod(k, .055, .03, { tone: .3 }, 20), .062, .2, .085), ...[-.055, .062].map(q => at(box(.012, .045, .02, { tone: .95 }), q, .205, .1)), at(box(.16, .03, .02, { tone: .4 }), 0, .08, .08)), x, .05, z);
    return k.pack(group(at(box(1.18, .04, .9, { tone: .75 }), 0, 0, 0), at(turn(group(box(.58, .14, .4, { tone: .35 }), at(box(.52, .02, .34, { tone: .85 }), 0, .14, 0), many(box(.09, .03, .05), times(12, i => [-.18 + (i % 4) * .12, .155, -.1 + Math.floor(i / 4) * .085]), { tone: .2 })), .18, .25, 0), -.25, .07, .2),
      module(.14, -.24), module(.46, -.24), at(lamp(k, true), .4, .04, .2), tube([[-.54, .06, -.12], [-.3, .06, -.36], [.1, .06, -.38], [.55, .06, -.38], [.56, .06, .1], [.44, .06, .2]], .018, { tone: .2 }, 40, 6), ...[-.36, -.2, -.04].map(x => many(box(.022, .06, .022), times(4, i => [x + i * .026, .07 + (i % 2) * .03, -.38]), sig(k)))));
  },
  'smart-meter': k => {
    const { group, at, box, many, washer, turn } = k, ring = (r, w, z) => at(turn(washer(r, r - w, .05, { tone: .55 }, 40), H, 0, 0), 0, .72, z);
    return k.pack(group(box(1, .05, .6, { tone: .4 }), at(plate(k, .84, 1.26, .1, .06, { tone: .75 }), 0, .05, -.16), at(rod(k, .37, .2, { tone: .92 }, 44), 0, .72, -.01), ring(.4, .05, -.02), ring(.36, .03, .1), at(box(.42, .17, .03, screen(k)), 0, .73, .09), many(box(.045, .1, .02), times(5, i => [-.14 + i * .07, .765, .105]), sig(k)), at(box(.28, .05, .02, { tone: .4 }), 0, .6, .095), many(box(.012, .035, .012), times(10, i => [-.1 + i * .022, .607, .108]), { tone: .95 }),
      ...[-.24, .24].map(x => k.bar([x, .05, -.1], [x, .32, -.1], .035, { tone: .3 }, 10)), k.bar([.3, 1.3, -.16], [.3, 1.5, -.16], .014, { tone: .3 }), ...[.09, .16].map(r => at(turn(k.tube(times(7, i => { const a = -.8 + i * .267; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }), .012, sig(k), 16, 6), 0, 0, -.6), .3, 1.44, -.16))));
  },
  smartwatch: k => {
    const { group, at, box, cyl, turn, many, washer } = k, strap = s => { const p = times(7, i => { const a = i / 6 * 1.25; return [s * (.3 + Math.sin(a) * .16 + a * .1), -.02 - (1 - Math.cos(a)) * .42]; }); return p.slice(1).map((q, i) => { const o = p[i], L = Math.hypot(q[0] - o[0], q[1] - o[1]) + .02; return at(turn(at(box(.36, .055, L, { tone: .35, accent: 2 }), 0, 0, 0), Math.atan2(-(q[1] - o[1]), q[0] - o[0]), 0, 0), 0, (o[1] + q[1]) / 2, (o[0] + q[0]) / 2); }); };
    return k.pack(group(cyl(.42, .46, .05, { tone: .8 }, 36), cyl(.09, .09, .48, { tone: .5 }, 16), at(turn(group(...[-1, 1].flatMap(strap), at(turn(at(plate(k, .56, .64, .17, .14, { tone: .25 }, 8), 0, -.32, 0), -H, 0, 0), 0, .05, 0), at(turn(at(plate(k, .47, .55, .02, .1, screen(k), 8), 0, -.275, 0), -H, 0, 0), 0, .14, 0),
      ...[.16, .115].map((r, i) => at(washer(r, r - .028, .02, i ? { tone: .95, accent: 1 } : { tone: .95, accent: 2 }, 32), 0, .15, -.07)), ...[[-.18, .16, -.09, .16], [-.09, .16, -.05, .08], [-.05, .08, 0, .23], [0, .23, .04, .16], [.04, .16, .18, .16]].map(([a, b, c, d]) => k.bar([a, .158, b], [c, .158, d], .011, sig(k))), at(k.turn(cyl(.045, .045, .05, { tone: .6 }, 16), 0, 0, -H), .28, .05, -.1), many(box(.05, .03, .12), [[.29, .035, .1]], { tone: .5 })), .85, 0, 0), 0, .82, 0)));
  },
  // The machine for drinks was the first of them. The box in the middle speaks with all.
  'internet-of-things': k => {
    const { group, at, box, cyl, many, ball, bar, turn } = k, hub = [0, .2, .06], join = (x, y, z) => bar(hub, [x, y, z], .011, sig(k));
    return k.pack(group(box(1.2, .04, 1.1, { tone: .75 }), at(group(cyl(.13, .13, .09, { tone: .95 }, 28), at(ball(.03, sig(k), 8), 0, .13, 0)), 0, .04, .06),
      at(group(box(.36, .82, .3, { tone: .5, accent: 1 }), at(box(.22, .56, .02, { tone: .92 }), -.04, .2, .15), many(cyl(.026, .026, .1, {}, 10), times(9, i => [-.1 + (i % 3) * .06, .24 + Math.floor(i / 3) * .17, .17]), { tone: .3 }), at(box(.24, .07, .03, { tone: .1 }), -.02, .06, .15), at(box(.045, .12, .02, { tone: .9 }), .13, .42, .155)), -.36, .04, -.34),
      at(lamp(k, true), .38, .04, -.32), at(group(bar([-.24, .12, 0], [.24, .12, 0], .055, { tone: .6 }, 14), ...[-.12, .12].map(x => at(turn(cyl(.085, .085, .03, { tone: .4 }, 18), 0, 0, -H), x, .12, 0)), bar([0, .14, 0], [0, .3, 0], .025, { tone: .4 }), at(cyl(.1, .1, .03, { tone: .4, accent: 1 }, 20), 0, .3, 0)), .32, .04, .36),
      at(group(at(plate(k, .16, .46, .06, .07, { tone: .95 }), 0, 0, 0), at(box(.025, .26, .02, sig(k)), 0, .1, .035), at(rod(k, .04, .03, sig(k), 14), 0, .1, .035)), -.4, .04, .34), join(-.3, .6, -.18), join(.38, .52, -.3), join(.32, .36, .36), join(-.4, .4, .34)));
  },
  'edge-computing': k => {
    const { group, at, box, many, turn, ball, bar, washer } = k, server = y => group(at(box(.36, .12, .3, { tone: .3 }), 0, y, 0), many(box(.05, .06, .02), times(5, i => [-.12 + i * .055, y + .03, .152]), { tone: .8 }), at(box(.03, .03, .02, sig(k)), .15, y + .045, .152));
    return k.pack(group(box(1.2, .05, 1.05, { tone: .6 }), at(group(at(k.lattice(.24, .08, 1.24, 5, .015, { tone: .4 }), 0, 0, 0), ...times(3, i => at(turn(group(box(.13, .3, .04, { tone: .95 })), 0, i * 2.094 + .4, 0), Math.sin(i * 2.094 + .4) * .12, .98, Math.cos(i * 2.094 + .4) * .12)), at(ball(.025, sig(k), 8), 0, 1.27, 0)), -.34, .05, -.28),
      at(group(at(box(.5, .05, .42, { tone: .85 }), 0, 0, 0), at(box(.54, .05, .46, { tone: .6, accent: 1 }), 0, .67, 0), ...[-.235, .235].map(x => at(box(.03, .62, .42, { tone: .85 }), x, .05, 0)), at(box(.44, .62, .03, { tone: .5 }), 0, .05, -.19), server(.1), server(.28), server(.46)), .1, .05, .12),
      bar([-.34, .09, -.28], [-.14, .09, .02], .018, { tone: .2 }), at(group(...[[0, 0, .11], [-.12, -.02, .08], [.12, -.02, .085], [.03, .05, .09]].map(([x, y, r]) => at(ball(r, { tone: .95 }, 14), x, y, 0))), .4, 1.16, -.42), k.tube([[.1, .74, .05], [.2, .95, -.1], [.36, 1.08, -.36]], .009, sig(k), 20, 5)));
  },
  'smart-speaker': k => {
    const { group, at, cyl, many, washer, ball, tube } = k, holes = times(7 * 30, i => { const a = (i % 30 + (Math.floor(i / 30) % 2) / 2) / 30 * 2 * Math.PI, y = .12 + Math.floor(i / 30) * .07; return [Math.sin(a) * .296, y, Math.cos(a) * .296, a]; });
    return k.pack(group(cyl(.33, .31, .04, { tone: .5 }, 40), at(cyl(.3, .3, 1.02, { tone: .2 }, 48), 0, .04, 0), many(k.box(.026, .026, .02), holes, { tone: .75 }), at(cyl(.302, .302, .03, { tone: .6 }, 48), 0, .7, 0), at(washer(.3, .235, .03, sig(k), 48), 0, 1.06, 0), at(cyl(.235, .235, .02, { tone: .3 }, 40), 0, 1.06, 0), many(cyl(.014, .014, .012, {}, 8), [[0, 1.08, 0], ...times(6, i => [Math.sin(i * H * 2 / 3) * .17, 1.08, Math.cos(i * H * 2 / 3) * .17])], { tone: .95 }),
      ...[.42, .5, .58].map((r, i) => tube(times(9, j => { const a = H / 2 - .5 + j * .125; return [Math.sin(a) * r, .62 + i * .02, Math.cos(a) * r]; }), .011, sig(k), 20, 6))));
  },
  // Three makers, three colors, one sign between them: three arms that meet and do not touch.
  matter: k => {
    const { group, at, box, cyl, turn, bar } = k, arm = i => at(turn(group(bar([0, .035, .07], [0, .035, .2], .034, sig(k), 10), bar([-.12, .035, .14], [0, .035, .2], .034, sig(k), 10), bar([.12, .035, .14], [0, .035, .2], .034, sig(k), 10)), 0, i * 2.094 + Math.PI / 4, 0), .02, .05, .1);
    return k.pack(group(box(1.2, .05, 1.1, { tone: .85 }), ...[0, 1, 2].map(arm), at(lamp(k, true), -.36, .05, -.3),
      at(group(plate(k, .3, .66, .1, .06, { tone: .5, accent: 1 }), ...times(6, i => at(rod(k, .028, .03, { tone: .95 }, 12), -.05 + (i % 2) * .1, .36 + Math.floor(i / 2) * .09, .055)), at(rod(k, .055, .06, { tone: .3 }, 20), 0, .16, .07), bar([0, .16, .11], [-.13, .16, .11], .02, { tone: .3 }, 8)), .38, .05, -.34),
      at(group(cyl(.17, .17, .05, { tone: .5 }, 36), at(cyl(.15, .15, .09, { tone: .25 }, 36), 0, .05, 0), at(cyl(.12, .12, .012, screen(k), 36), 0, .14, 0), ...[-.035, .035].map(x => at(box(.03, .012, .09, sig(k)), x, .152, 0))), -.36, .05, .34)));
  },
};
