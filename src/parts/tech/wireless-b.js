// Wireless, second half: from the first digital phones to satellites that call a normal phone.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sig = k => ({ kind: k.KIND.signal, tone: .6 }), glass = (k, tone = .3) => ({ kind: k.KIND.glass, tone }), land = (k, tone = .6) => ({ kind: k.KIND.ground, tone });
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint, seg = 4) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, -d / 2), hint);
/** Cylinder along z (or x), centred on the origin. */
const rod = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
const rodX = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateZ(-H); return m; };
const keys = (k, w, h, dx, dy, x, y, z, rows, cols = 3, hint = { tone: .95 }) => k.many(k.box(w, h, .025), times(rows * cols, i => [x + (i % cols - (cols - 1) / 2) * dx, y + Math.floor(i / cols) * dy, z]), hint);
/** Solar wing in the x-y plane, middle at the origin: a light frame with dark cells. */
const wing = (k, w, h, nx, ny) => k.group(k.at(k.box(w, h, .02, { tone: .9 }), 0, -h / 2, -.006), k.many(k.box(w / nx - .018, h / ny - .018, .02), times(nx * ny, i => [(i % nx - (nx - 1) / 2) * w / nx * .97, (Math.floor(i / nx) - (ny - 1) / 2) * h / ny * .97 - (h / ny - .018) / 2, .006]), glass(k)));
/** Narrow beam from a to b that opens from r1 to r2. */
const cone = (k, a, b, r1, r2, hint) => { const A = new k.T.Vector3(...a), d = new k.T.Vector3(...b).sub(A), m = k.cyl(r1, r2, d.length(), hint, 10); m.geometry.applyQuaternion(new k.T.Quaternion().setFromUnitVectors(new k.T.Vector3(0, 1, 0), d.normalize())).translate(...a); return m; };
const pine = k => k.weld(k.group(k.cyl(.02, .02, .08, {}, 6), k.at(k.cyl(.1, .03, .16, {}, 7), 0, .06, 0), k.at(k.cyl(.075, 0, .18, {}, 7), 0, .19, 0)));

export default {
  // The rock is the antenna: the line ends in the ground at both ends, and the current closes its loop deep below.
  'elf-submarine-radio': k => {
    const { group, at, box, bar, tube, many } = k, X = [-.45, -.15, .15, .45], G = .4, T = .98, z = .3, trees = times(18, i => [-.46 + (i % 6) * .184 + (i > 5 && i < 12 ? .05 : 0), G, -.4 + Math.floor(i / 6) * .17, i, 1, .85 + (i * 7 % 5) * .1, 1]);
    return k.pack(group(box(1.12, G - .05, .96, { kind: k.KIND.cut, tone: .6 }), at(box(1.12, .05, .96, land(k)), 0, G - .05, 0), many(pine(k), trees, { tone: .3, accent: 2 }),
      many(box(.045, .62, .045), X.map(x => [x, G, z]), { tone: .3 }), many(box(.05, .04, .26), X.map(x => [x, G + .52, z]), { tone: .3 }), many(box(.03, .05, .03), X.flatMap(x => [-.1, .1].map(d => [x, G + .56, z + d])), { tone: .95 }),
      ...[-.1, .1].flatMap(d => X.slice(1).map((x, i) => tube([[X[i], T + .02, z + d], [x - .15, T - .02, z + d], [x, T + .02, z + d]], .012, { tone: .95 }, 6, 5))), ...[-1, 1].map(s => bar([s * .45, T, z + .1], [s * .45, G - .06, .488], .016, sig(k))),
      tube([[-.45, G - .04, .488], [-.43, .2, .488], [-.3, .09, .488], [0, .06, .488], [.3, .09, .488], [.43, .2, .488], [.45, G - .04, .488]], .018, sig(k), 28, 6)));
  },
  'cellular-2g': k => {
    const { group, at, box, cyl, many, turn, extrude } = k, sim = extrude([[-.21, -.14], [.21, -.14], [.21, .06], [.13, .14], [-.21, .14]], .03, { tone: .97 }); sim.geometry.rotateX(-H);
    return k.pack(group(at(turn(group(plate(k, .46, .94, .18, .1, { tone: .3 }), at(cyl(.05, .045, .19, { tone: .12 }, 14), .15, .91, 0), at(plate(k, .38, .28, .03, .04, { tone: .9 }), 0, .56, .095), at(box(.3, .18, .02, { kind: k.KIND.screen, tone: .3 }), 0, .61, .11), at(box(.14, .025, .02, { tone: .9 }), 0, .87, .09), keys(k, .1, .068, .13, .105, 0, .09, .097, 4)), 0, -.12, 0), -.27, 0, .08),
      at(group(box(.36, .06, .36, { tone: .5 }), at(k.lattice(.24, .1, 1.32, 5, .016, { tone: .5 }), 0, .06, 0), ...[0, 1, 2].map(i => turn(group(k.bar([0, 1.22, 0], [0, 1.22, .13], .016, { tone: .4 }), many(box(.055, .4, .04), [[-.05, 1.03, .15], [.05, 1.03, .15]], { tone: .97 })), 0, .26 + i * 2.094, 0)), at(cyl(.016, .016, .1, sig(k), 6), 0, 1.38, 0)), .36, 0, -.34),
      // The first cards had the size of a bank card. The small one came out of it along a cut line.
      at(turn(group(sim, at(box(.17, .012, .16, { accent: 2, tone: .5 }), -.07, .015, 0), many(box(.17, .008, .012), [[-.07, .025, -.027], [-.07, .025, .027]], { tone: .2 }), at(box(.012, .008, .16, { tone: .2 }), -.07, .025, 0)), 0, .3, 0), .24, .015, .38)));
  },
  // The white cone of a timing receiver is the hub of the clock that it sets.
  gps: k => {
    const { group, at, box, cyl, many, washer, turn } = k, ray = (a, r) => [Math.sin(a) * r, .06, Math.cos(a) * r, a];
    return k.pack(group(cyl(.54, .54, .06, { tone: .15 }, 48), at(washer(.56, .5, .09, { tone: .8 }, 48), 0, 0, 0), many(box(.04, .014, .1), times(12, i => ray(i * H / 3, .41)), { tone: .95 }), turn(at(box(.045, .02, .28, { tone: .95 }), 0, .06, .2), 0, 2.4, 0), turn(at(box(.03, .02, .36, sig(k)), 0, .06, .22), 0, .52, 0),
      cyl(.09, .09, .12, { tone: .4 }, 20), at(cyl(.12, .1, .03, { tone: .95 }, 20), 0, .12, 0), at(cyl(.1, .02, .2, { tone: .95 }, 20), 0, .15, 0), many(cyl(.016, .016, .055, {}, 6), [.42, .53, .64].map(y => [0, y, 0]), sig(k)),
      at(group(box(.28, .28, .26, { tone: .55, accent: 2 }), at(box(.32, .035, .3, { tone: .9 }), 0, -.03, 0), many(cyl(.026, .02, .15, {}, 10), [-.1, 0, .1].flatMap(x => [-.1, 0, .1].map(z => [x, -.17, z])), { tone: .95 }), k.bar([-.25, .14, 0], [.25, .14, 0], .016, { tone: .4 }), ...[-1, 1].map(s => at(turn(wing(k, .36, .3, 3, 2), -.25, 0, 0), s * .4, .14, 0)), at(box(.1, .06, .1, { tone: .3 }), 0, .28, 0)), 0, .96, 0)));
  },
  wifi: k => {
    const { group, at, box, cyl, many, turn } = k;
    return k.pack(group(at(group(box(.64, .1, .5, { tone: .3 }), many(box(.055, .02, .05), times(21, i => [-.24 + (i % 7) * .08, .095, -.12 + Math.floor(i / 7) * .075]), { tone: .8 }), at(box(.18, .02, .11, { tone: .8 }), 0, .09, .16), at(turn(group(box(.64, .5, .06, { tone: .3 }), at(box(.52, .38, .02, { kind: k.KIND.screen, tone: .3 }), 0, .07, .028)), -.22, 0, 0), 0, .09, -.23),
      at(box(.2, .035, .17, { tone: .95 }), .4, .03, .04), at(box(.05, .02, .05, sig(k)), .46, .065, .04)), -.2, 0, .16),
      at(group(box(.5, .12, .32, { tone: .95 }), ...[-.17, .17].map(x => group(at(cyl(.03, .03, .05, { tone: .4 }, 10), x, .12, -.1), at(cyl(.028, .022, .34, { tone: .15 }, 10), x, .16, -.1))), many(box(.04, .035, .02), times(5, i => [-.16 + i * .08, .045, .162]), { kind: k.KIND.signal, accent: 2 })), .28, 0, -.36)));
  },
  // The three doors at the foot are the antennas. They shone like mirrors, and people went outside to see the flash.
  iridium: k => {
    const { group, at, box, cyl, turn, many, bar, extrude } = k, gold = { tone: .55, accent: 2 }, door = i => turn(at(turn(group(at(box(.29, .5, .03, { tone: .6 }), 0, -.5, 0), many(box(.012, .5, .012), [-.05, .05].map(x => [x, -.5, .014]), { tone: .9 }), i === 0 && at(extrude(times(8, n => { const a = n * Math.PI / 4, r = n % 2 ? .034 : .15; return [Math.sin(a) * r, Math.cos(a) * r]; }), .03, sig(k)), .02, -.2, .03)), -.8, 0, 0), 0, .74, .1), 0, H * .5 + i * 2.094, 0);
    return k.pack(group(at(group(cyl(.17, .13, .04, { tone: .3 }, 24), bar([0, 0, 0], [0, .76, 0], .024, { tone: .3 }), at(turn(cyl(.2, .2, .5, gold, 3), 0, H * .5 + Math.PI, 0), 0, .7, 0), at(cyl(.07, .05, .06, { tone: .3 }, 12), 0, 1.2, 0), ...times(3, door),
      bar([-.3, 1.12, 0], [.3, 1.12, 0], .018, { tone: .4 }), ...[-1, 1].map(s => at(turn(wing(k, .34, .3, 3, 2), -.25, 0, 0), s * .4, 1.14, 0))), .02, 0, -.15),
      at(turn(group(plate(k, .27, .56, .16, .05, { tone: .15 }), at(box(.18, .1, .02, { kind: k.KIND.screen, tone: .3 }), 0, .41, .08), keys(k, .055, .045, .075, .07, 0, .07, .083, 4), at(turn(group(cyl(.058, .058, .5, { tone: .4 }, 16), at(cyl(.062, .062, .035, sig(k), 16), 0, .43, 0)), 0, 0, .28), -.09, .5, -.03)), 0, .1, 0), -.2, 0, .42)));
  },
  // A map of time and channel: the link never stays in one lane.
  bluetooth: k => {
    const { group, at, box, many, tube, bar } = k, hop = [4, 1, 5, 2, 6, 0, 3], X = i => .28 - i * .125, Z = i => .02 + i * .08;
    return k.pack(group(at(box(1.14, .05, .62, { tone: .8 }), 0, 0, .26), many(box(1.1, .015, .06), times(7, i => [0, .05, Z(i)]), { tone: .15 }),
      ...hop.map((h, i) => at(box(.16, .035, .036, sig(k)), X(i), .065, Z(h))), ...hop.slice(1).map((h, i) => at(box(.036, .035, Math.abs(h - hop[i]) * .08, sig(k)), X(i) - .062, .065, (Z(h) + Z(hop[i])) / 2)),
      at(group(box(.24, .05, .24, { tone: .15 }), at(box(.17, .05, .17, { tone: .95 }), 0, .05, 0), many(box(.03, .03, .03), times(14, i => i < 8 ? [i % 2 ? .13 : -.13, 0, -.09 + (i >> 1) * .06] : [-.09 + (i - 8 >> 1) * .09, 0, i % 2 ? .13 : -.13]), { tone: .95 })), .43, .05, Z(4)),
      at(group(at(rod(k, .17, .1, { tone: .9 }), 0, .68, 0), at(rod(k, .125, .07, { tone: .15 }), 0, .68, .075), bar([-.04, .64, 0], [-.44, .3, .05], .06, { tone: .9 }, 10), at(k.ball(.075, { tone: .15 }, 12), -.45, .29, .052), tube([[-.1, .8, -.03], [0, .99, -.03], [.2, 1.05, -.03], [.37, .93, -.03], [.41, .7, -.03], [.31, .5, -.03]], .036, { tone: .3 }, 24, 7), at(k.ball(.055, glass(k), 10), -.22, .52, .055), bar([0, 0, -.02], [0, .6, -.02], .022, { tone: .3 }), k.cyl(.12, .1, .03, { tone: .3 }, 20)), -.02, 0, -.28)));
  },
  'cellular-3g': k => {
    const { group, at, box, cyl, turn } = k, arm = i => turn(group(k.bar([0, 1.26, 0], [0, 1.26, .15], .016, { tone: .4 }), k.bar([-.16, 1.26, .15], [.16, 1.26, .15], .013, { tone: .4 }), at(box(.19, .36, .045, { tone: .95 }), 0, 1.06, .175)), 0, .3 + i * 2.094, 0);
    return k.pack(group(at(turn(group(plate(k, .4, .46, .08, .1, { tone: .75 }), keys(k, .085, .045, .11, .07, 0, .05, .04, 4, 3, { tone: .25 }), at(rod(k, .05, .02, { tone: .95 }, 16), 0, .375, .045)), -.62, 0, 0), -.22, .02, .42), at(rodX(k, .052, .4, { tone: .3 }, 16), -.22, .4, .15),
      at(turn(group(plate(k, .4, .52, .07, .1, { tone: .75 }), at(box(.31, .36, .02, { kind: k.KIND.water }), 0, .06, .032), at(rod(k, .062, .02, { tone: .95 }, 16), 0, .27, .046), at(plate(k, .2, .12, .02, .06, { accent: 1 }), 0, .06, .046), at(rod(k, .03, .03, { tone: .1 }, 12), 0, .468, .04)), -.08, 0, 0), -.22, .41, .15),
      at(group(box(.3, .06, .3, { tone: .5 }), cyl(.05, .035, 1.4, { tone: .6 }, 14), ...[0, 1, 2].map(arm), at(k.ball(.03, sig(k), 8), 0, 1.42, 0)), .22, 0, -.3)));
  },
  // The beam goes over the curve of the Earth, from a satellite that is high to one that is low.
  'laser-crosslink': k => {
    const { T, group, at, box, mesh, turn, bar } = k, cap = (r, a, h, n = 14) => mesh(new T.SphereGeometry(r, n, 7, 0, 7, 0, a), h), isle = (...l) => at(k.weld(group(...l.map(([a, tilt, size]) => turn(turn(cap(.806, size), tilt, 0, 0), 0, a, 0))), land(k)), 0, -.6, 0);
    const a = [-.33, .8, .33], b = [.32, 1.08, -.32], d = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(), on = (p, s) => p.map((v, i) => v + d.getComponent(i) * s), drum = (p, s, r) => group(bar(on(p, s * .1), on(p, s * .28), r, { tone: .1 }, 16), bar(on(p, s * .28), on(p, s * .295), r * .7, sig(k), 16));
    const sat = (p, w, h) => at(group(at(box(w, w * 1.2, w, { tone: .9 }), 0, -w * .6, 0), at(box(w * 1.12, .03, w * 1.12, { tone: .4 }), 0, -.015, 0), ...[-1, 1].map(s => group(bar([0, s * w * .5, 0], [0, s * (w * .6 + .06), 0], .014, { tone: .4 }), at(wing(k, w * 1.25, h, 2, 3), 0, s * (w * .6 + .05 + h / 2), 0)))), ...p);
    return k.pack(group(at(cap(.8, .72, { kind: k.KIND.water }, 40), 0, -.6, 0), isle([.5, .3, .13], [.9, .42, .15], [.75, .56, .08], [1.3, .3, .1], [1.75, .2, .06]), isle([-.35, .5, .09], [-.6, .56, .07]), isle([3.4, .35, .16], [2.9, .5, .12], [3.9, .52, .1]), sat(a, .22, .33), sat(b, .16, .24), drum(a, 1, .065), drum(b, -1, .055), bar(on(a, .29), on(b, -.29), .017, sig(k))));
  },
  // The radio units moved up from the hut to the back of the panels, so a thick bundle of fiber and power goes up the pole.
  'cellular-4g': k => {
    const { group, at, box, cyl, many, turn, tube } = k, icons = f => many(box(.065, .065, .015), times(20, i => [-.138 + (i % 4) * .092, .12 + (i >> 2) * .102, .034]).filter((_, i) => f(i)), {});
    const sector = i => turn(group(...[.84, 1.28].map(y => k.bar([0, y, 0], [0, y, .22], .018, { tone: .4 })), at(box(.17, .68, .06, { tone: .97 }), 0, .72, .25), at(box(.15, .26, .1, { accent: 1, tone: .5 }), 0, .93, .14), many(box(.15, .016, .115), times(4, n => [0, .965 + n * .06, .14]), { tone: .2 }), tube([[.03, .93, .14], [.03, .8, .12], [.02, .68, .07], [.015, .55, .06]], .018, { tone: .1 }, 10, 6)), 0, .12 + i * 2.094, 0);
    const app = icons(i => i % 5 !== 2), hot = icons(i => i % 5 === 2); app.userData.tone = .97; Object.assign(hot.userData, { accent: 1, tone: .5 });
    return k.pack(group(at(group(cyl(.13, .13, .04, { tone: .5 }, 20), cyl(.05, .05, 1.46, { tone: .55 }, 14), ...times(3, sector), ...[-.055, 0, .055].map((x, i) => tube([[x * .5, .62, .06], [x, .5, .07], [x, .14, .07], [x - .02, .05, .12], [x - .1, .04, .26 + i * .02], [-.14, .05, .36 + i * .04]], .026, { tone: .1 }, 22, 7))), -.1, 0, -.27),
      at(group(box(.36, .34, .3, { tone: .8 }), at(box(.38, .03, .32, { tone: .35 }), 0, .34, 0), many(box(.12, .022, .02), times(4, i => [-.08, .1 + i * .05, .15]), { tone: .2 }), at(box(.035, .035, .02, sig(k)), .11, .24, .15)), -.38, 0, .25),
      at(turn(group(plate(k, .44, .84, .06, .06, { tone: .08 }), at(box(.39, .64, .01, { kind: k.KIND.water }), 0, .1, .028), app, hot, at(box(.1, .018, .02, { tone: .6 }), 0, .785, .024)), -.24, .12, 0), .28, .015, .36)));
  },
  // Two ways between the same two cities: the dishes go straight, the fiber in the ground does not.
  'microwave-trading': k => {
    const { group, at, box, many, bar, tube } = k, G = .24, drum = (x, y, s) => at(group(rodX(k, .125, .1, { tone: .95 }, 24), at(rodX(k, .07, .06, { tone: .3 }, 16), -s * .07, 0, 0), at(rodX(k, .1, .015, { tone: .8 }, 24), s * .052, 0, 0)), x, y, 0);
    const mast = x => at(group(k.lattice(.12, .07, 1.2, 7, .012, { tone: .5 }), at(box(.2, .03, .2, { tone: .7 }), 0, 0, 0), drum(.1, 1.02, 1), drum(-.1, 1.02, -1), at(k.ball(.025, sig(k), 8), 0, 1.23, 0)), x, G, -.12), rows = times(40, i => [-.5 + (i % 10) * .111, G, [.1, .23, .36, -.4][Math.floor(i / 10)], .5 + i * 2.4 % .7, 1.15]), leaves = [[.01, .05], [.055, .11], [.014, .095], [.012, .12], [.05, .175], [.01, .16]], corn = k.extrude([[.01, 0], ...leaves, [0, .21], ...leaves.map(([x, y]) => [-x, y]).reverse(), [-.01, 0]], .018);
    return k.pack(group(box(1.15, G - .04, .94, { kind: k.KIND.cut, tone: .4 }), at(box(1.15, .04, .94, land(k)), 0, G - .04, 0), many(corn, rows, { tone: .3, accent: 2 }), many(box(.03, .055, .03), rows.filter((_, i) => i % 2).map(([x, y, z]) => [x + .01, y + .1, z + .015]), { tone: .95 }), mast(-.4), mast(.4), bar([-.24, G + 1.02, -.12], [.24, G + 1.02, -.12], .014, sig(k)),
      tube([[-.575, .12, .475], [-.45, .16, .475], [-.35, .06, .475], [-.2, .05, .475], [-.12, .15, .475], [.02, .16, .475], [.1, .06, .475], [.24, .05, .475], [.32, .14, .475], [.45, .15, .475], [.575, .08, .475]], .018, sig(k), 44, 6)));
  },
  // One dish follows the satellite that leaves, the other waits for the next one.
  'o3b-meo': k => {
    const { group, at, box, cyl, bar, turn, tube, extrude } = k, leaf = k.weld(group(...times(7, i => turn(at(extrude([[0, 0], [.13, .07], [.27, .01], [.35, -.15], [.24, -.06], [.12, 0]], .06), 0, 0, 0), 0, i * .9 + .2, 0))));
    const dish = (x, z, a) => at(group(cyl(.1, .1, .05, { tone: .7 }, 20), cyl(.045, .035, .26, { tone: .4 }, 14), at(turn(turn(group(k.dish(.25, .09, .018, { tone: .95 }, 32), ...[0, 2.1, 4.2].map(t => bar([Math.cos(t) * .2, .05, Math.sin(t) * .2], [0, .24, 0], .01, { tone: .3 }, 4)), bar([0, .25, 0], [0, .57, 0], .014, sig(k))), .72, 0, 0), 0, a, 0), 0, .32, 0)), x, .1, z);
    return k.pack(group(box(1.15, .05, 1.15, { kind: k.KIND.water }), at(k.revolve([[0, 0], [.52, 0], [.44, .05], [0, .06]], { crease: .9 }, land(k, .8), 28), 0, .045, 0), dish(-.2, .22, -Math.PI / 4), dish(.22, -.2, H * 1.5),
      at(group(tube([[0, 0, 0], [.03, .3, .02], [-.03, .62, 0]], .028, { tone: .55 }, 12, 7), at(k.weld(leaf, { tone: .3, accent: 2 }), -.03, .62, 0)), -.27, .09, -.27)));
  },
  lora: k => {
    const { group, at, box, many, bar } = k, P = [-.36, -.3], tooth = i => { const x = P[0] + .18 + i * .23; return [bar([x, .7, P[1]], [x + .23, 1.14, P[1]], .018, sig(k)), i < 2 && bar([x + .23, .7, P[1]], [x + .23, 1.14, P[1]], .018, sig(k))]; };
    return k.pack(group(box(1.12, .06, 1.12, land(k)), at(k.cyl(.025, .025, .9, { tone: .4 }, 10), P[0], .06, P[1]), at(box(.17, .22, .1, { tone: .8 }), P[0], .7, P[1] + .05), at(k.cyl(.016, .012, .22, { tone: .1 }, 8), P[0], .92, P[1] + .05), ...times(3, tooth).flat(),
      at(group(box(.5, .24, .22, { tone: .95 }), many(box(.055, .22, .055), [[-.2, -.2, -.07], [-.2, -.2, .07], [.2, -.2, -.07], [.2, -.2, .07]], { tone: .95 }), at(box(.17, .18, .23, { tone: .1 }), -.05, .065, 0), at(box(.09, .1, .23, { tone: .1 }), .2, .01, 0), at(box(.17, .15, .14, { tone: .95 }), .33, .16, 0), at(box(.05, .09, .15, { accent: 1 }), .42, .15, 0), many(box(.03, .07, .03), [[.29, .31, -.05], [.29, .31, .05]], { tone: .3 }), at(box(.05, .06, .03, sig(k)), .29, .2, .085), bar([-.25, .21, 0], [-.3, .02, 0], .016, { tone: .1 })), .02, .26, .2)));
  },
  'cellular-5g': k => {
    const { group, at, box, cyl, many, turn } = k, eye = [0, 1.08, -.13], to = [[-.45, .36], [-.14, .47], [.2, .43], [.46, .14]];
    return k.pack(group(box(1.18, .04, 1.18, { tone: .15 }), at(group(box(.3, .06, .3, { tone: .6 }), cyl(.05, .04, 1.5, { tone: .55 }, 14), many(box(.12, .07, .16), [[0, .82, .07], [0, 1.26, .07]], { tone: .3 }), at(box(.48, .74, .12, { tone: .97 }), 0, .7, .22), many(box(.02, .68, .07), times(9, i => [-.2 + i * .05, .73, .13]), { tone: .45 })), 0, 0, -.38),
      ...to.map(([x, z]) => group(at(turn(group(plate(k, .18, .31, .04, .025, { tone: .85 }, 2), at(box(.14, .22, .01, { tone: .05 }), 0, .045, .02)), -.35, Math.atan2(x, z + .4) * .6, 0), x, .05, z), cone(k, eye, [x, .38, z - .1], .01, .044, sig(k))))));
  },
  // No motor: the balloon goes up or down into the wind that it needs. The ribs are the seams of its gores.
  loon: k => {
    const { T, group, at, box, cyl, bar, turn, many } = k, N = 14, A = Math.PI / N, V = 14, U = 5, pos = [], idx = [], tree = (x, z, s) => at(group(cyl(.012, .016, .15 * s, { tone: .3 }, 6), at(cyl(.1 * s, .06 * s, .045 * s, { tone: .25 }, 9), 0, .13 * s, 0)), x, .06, z);
    for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) { const a = v / V * Math.PI, f = (u / U * 2 - 1) * A, r = .48 * Math.sin(a) ** .8 * (.92 + .08 * Math.cos(f * N / 2)); pos.push(Math.sin(f) * r, -Math.cos(a) * .29, Math.cos(f) * r); if (v && u) { const i = v * (U + 1) + u; idx.push(i - U - 2, i - U - 1, i, i - U - 2, i, i - 1); } }
    const gore = new T.BufferGeometry(); gore.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gore.setIndex(idx); gore.computeVertexNormals();
    return k.pack(group(cyl(.5, .5, .06, land(k), 40), tree(-.3, .1, 1.2), tree(-.12, .3, .9), tree(.3, -.2, 1), at(turn(plate(k, .1, .19, .025, .015, { tone: .08 }, 2), -.3, 0, 0), .2, .06, .28), at(box(.03, .03, .03, sig(k)), .2, .2, .25),
      many(gore, times(N, i => [0, 1.18, 0, i * 2 * A]), { tone: .95 }), at(cyl(.07, .05, .03, { tone: .3 }, 16), 0, 1.46, 0), at(cyl(.05, .08, .04, { tone: .3 }, 16), 0, .86, 0), ...[-1, 1].map(s => bar([s * .03, .88, 0], [s * .07, .5, 0], .012, { tone: .3 })),
      at(box(.2, .12, .14, { tone: .8 }), 0, .39, 0), ...[-1, 1].map(s => at(turn(wing(k, .2, .24, 2, 3), -.5, 0, 0), s * .23, .45, .02)), at(cyl(.05, .02, .07, { tone: .3 }, 12), 0, .32, 0)));
  },
  // A train of satellites passes a house that asks each of them in turn.
  'starlink-leo': k => {
    const { group, at, box, bar, turn, many, extrude } = k, P = [[-.4, .68, .02], [0, .8, -.18], [.4, .92, -.38]];
    const sat = p => at(group(box(.34, .035, .2, { tone: .9 }), many(box(.07, .012, .15), [-.12, -.04, .04, .12].map(x => [x, -.01, 0]), { tone: .15 }), at(box(.09, .03, .1, { tone: .3 }), .09, .035, .02), at(turn(wing(k, .2, .52, 2, 5), -.1, 0, 0), -.02, .31, -.09)), ...p);
    return k.pack(group(...P.map(sat), ...[0, 1].map(i => bar([P[i][0] + .17, P[i][1] + .02, P[i][2]], [P[i + 1][0] - .17, P[i + 1][1] + .02, P[i + 1][2]], .012, sig(k))),
      at(group(box(.62, .2, .4, { tone: .8 }), at(turn(extrude([[-.24, 0], [.24, 0], [0, .17]], .7, { tone: .3 }), 0, H, 0), 0, .2, 0), at(box(.1, .15, .02, { tone: .3 }), .12, 0, .2), many(box(.09, .08, .02), [[-.19, .08, .2], [-.05, .08, .2]], { tone: .95, accent: 1 }), bar([0, .33, 0], [0, .5, 0], .024, { tone: .5 }, 10), at(turn(plate(k, .42, .3, .035, .03, { tone: .95 }), -1.1, 0, 0), 0, .44, .14)), .05, 0, .3)));
  },
  // The river has a capital on each bank. The monkey on the box is in the log of the company.
  'free-space-optics': k => {
    const { group, at, box, bar, ball, tube, many, extrude, cyl } = k, Y = .98, X = .4, eye = s => at(group(box(.27, .3, .25, { tone: .95 }), at(box(.36, .03, .3, { tone: .6 }), s * .04, .3, 0), at(rodX(k, .125, .05, { tone: .3 }, 28), s * .15, .15, 0), at(rodX(k, .095, .02, glass(k, .3), 24), s * .175, .15, 0), at(box(.08, .09, .08, { tone: .3 }), 0, -.09, 0)), s * -X, Y - .15, 0);
    const fur = { tone: .25 }, skin = { tone: .8 }, monkey = group(at(ball(.085, fur, 14), 0, .08, 0), at(ball(.058, skin, 12), -.03, .075, .045), at(ball(.075, fur, 14), -.02, .215, .02), at(ball(.05, skin, 12), -.045, .205, .06), many(ball(.03, {}, 10), [[-.1, .235, .0], [.06, .235, .01]], skin), many(cyl(.011, .011, .012, {}, 8), [[-.075, .215, .1], [-.035, .215, .112]], { tone: .02 }), tube([[-.06, .11, .04], [-.13, .06, .07], [-.15, -.03, .06]], .022, fur, 10, 6), tube([[.05, .02, .05], [.09, .03, .13], [.07, -.08, .165]], .025, fur, 10, 6), tube([[.07, .03, -.02], [.17, .03, .05], [.19, -.14, .09], [.16, -.29, .1], [.1, -.27, .11]], .017, fur, 22, 6));
    return k.pack(group(box(1.16, .05, .9, { kind: k.KIND.water }), ...[-1, 1].map(s => at(box(.36, .11, .92, land(k)), s * .41, 0, 0)), at(box(.27, .36, .4, { tone: .8 }), -X, .11, 0), many(box(.055, .07, .02), times(6, i => [-X - .065 + (i % 2) * .13, .17 + (i >> 1) * .1, .2]), { tone: .2 }), many(box(1, 1, 1), [[.33, .11, .33, 0, .16, .17, .16], [.51, .11, .3, 0, .12, .28, .16], [.38, .11, -.31, 0, .2, .24, .18]], { tone: .75 }),
      bar([-X, .47, 0], [-X, Y - .2, 0], .034, { tone: .35 }, 12), bar([X, .11, 0], [X, Y - .2, 0], .034, { tone: .35 }, 12), eye(1), eye(-1), bar([-X + .18, Y, 0], [X - .18, Y, 0], .016, sig(k)), at(monkey, X + .01, Y + .18, .02),
      at(extrude([[-.07, .06], [-.045, .01], [.045, .01], [.07, .06]], .3, { tone: .85 }), 0, .045, .2)));
  },
  // Almost only antenna, unfolded like a paper map, and one person below.
  'direct-to-phone': k => {
    const { group, at, box, cyl, bar, ball, turn, many } = k, W = .2, F = .13, n = 5, strip = i => { const s = i % 2 ? 1 : -1; return at(turn(group(box(W, .018, 1, { tone: .95 }), many(box(W - .05, .012, .125), times(6, j => [0, .014, (j - 2.5) * .163]), { tone: .12 })), 0, 0, s * F), (i - 2) * W * .985, 0, 0); };
    return k.pack(group(at(turn(group(...times(n, strip), at(box(.2, .1, .2, { tone: .6 }), 0, -.1, 0)), .12, 0, -.12), 0, 1.27, 0), cyl(.36, .36, .04, land(k), 32),
      at(group(many(box(.055, .2, .07), [[-.04, 0, 0], [.04, 0, 0]], { tone: .25 }), at(plate(k, .17, .2, .09, .03, { tone: .8, accent: 3 }), 0, .19, 0), at(ball(.062, { tone: .85 }, 16), 0, .455, 0), bar([-.095, .36, 0], [-.13, .2, .02], .024, { tone: .85 }, 8), bar([.095, .36, 0], [.17, .45, .04], .024, { tone: .85 }, 8), bar([.17, .45, .04], [.17, .56, .06], .022, { tone: .85 }, 8), at(plate(k, .085, .16, .025, .015, { tone: .1 }, 2), .17, .55, .08), at(box(.06, .11, .012, sig(k)), .17, .575, .09)), -.02, .04, .1),
      many(cyl(.013, .013, .05, {}, 6), times(4, i => [.15, .79 + i * .085, .18]), sig(k))));
  },
  // The new trick: one laptop on three bands at the same time, and the newest band has the widest channel.
  'wifi-7': k => {
    const { group, at, box, cyl, revolve, extrude, turn } = k, N = 26, lamp = { tone: .5 };
    const band = (a, top, x, w, hint) => { const p = times(N + 1, i => { const t = i / N, q = [[-.36, a], [0, top], [x, top], [x, .35]], e = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], d = [(1 - t) ** 2, 2 * t * (1 - t), t * t], P = [0, 1].map(j => e.reduce((s, v, n) => s + v * q[n][j], 0)), D = [0, 1].map(j => d.reduce((s, v, n) => s + v * (q[n + 1][j] - q[n][j]), 0)), l = Math.hypot(...D); return [P, [-D[1] / l * w / 2, D[0] / l * w / 2]]; }); return at(extrude([...p.map(([[x, y], [u, v]]) => [x + u, y + v]), ...p.map(([[x, y], [u, v]]) => [x - u, y - v]).reverse()], .06, hint), 0, 0, -.1); };
    return k.pack(turn(group(at(group(cyl(.19, .17, .03, { tone: .25 }, 36), at(revolve([[0, 0], [.16, 0], [.175, .03], [.175, .92], [.16, .98], [.11, 1.02], [0, 1.03]], { crease: .6 }, { tone: .95 }, 44), 0, .03, 0), at(box(.07, .03, .02, sig(k)), 0, .16, .17)), -.42, 0, 0),
      band(.42, .56, .27, .05, { ...lamp, accent: 3 }), band(.6, .86, .38, .085, { ...lamp, accent: 2 }), band(.83, 1.28, .54, .15, sig(k)),
      at(group(box(.42, .035, .3, { tone: .35 }), at(box(.34, .012, .13, { tone: .85 }), 0, .035, -.04), at(box(.12, .008, .07, { tone: .6 }), 0, .035, .09), at(turn(group(box(.42, .29, .025, { tone: .35 }), at(box(.37, .24, .012, { kind: k.KIND.screen, tone: .3 }), 0, .03, .014)), -.28, 0, 0), 0, .03, -.15)), .4, 0, .1)), 0, H / 2, 0));
  },
};
