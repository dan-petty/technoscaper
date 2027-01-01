// Services: the machines and programs that companies build their own services on.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .5, accent });
/** Cylinders that lie along z or along x and start at the origin. */
const toZ = m => { m.geometry.rotateX(H); return m; }, toX = m => { m.geometry.rotateZ(-H); return m; };
/** Flat plate with round corners that stands on y = 0 and faces +z, with its back on z = 0. */
const plate = (k, w, h, d, r, hint, seg = 5) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, 0), hint);

export default {
  // The gold floors are the refrigerator. The computer is the small package below the lowest one. No post in front, so the view is free.
  'quantum-computer': k => {
    const { group, at, box, cyl, bar, tube, many, washer } = k, gold = t(.85), top = 1.38, P = .5, floors = [[1.24, .46], [.99, .4], [.77, .34], [.57, .27], [.41, .2]], a0 = Math.PI / 4;
    const on = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r], gap = i => [floors[i + 1][0] + .03, floors[i][0]], rods = floors.slice(0, -1).flatMap(([, r], i) => { const [a, b] = gap(i), R = floors[i + 1][1] - .035; return times(3, j => { const [x, , z] = on(R, a0 + Math.PI / 3 + j * TAU / 3, 0); return [x, a, z, 0, 1, b - a, 1]; }); });
    const coax = floors.slice(0, -1).flatMap(([, r], i) => { const [a, b] = gap(i), R = floors[i + 1][1] - .075; return times(7, j => { const w = a0 + (j - 3) * .2, m = (a + b) / 2; return tube([on(R, w, a), on(R, w, m - .045), on(R + .035, w, m), on(R, w, m + .045), on(R, w, b)], .0095, t(.95), 10, 5); }); });
    return k.pack(group(box(1.14, .06, 1.14, t(.25)), many(cyl(.03, .03, top - .06, {}, 10), [[-P, .06, P], [-P, .06, -P], [P, .06, -P]], t(.3)), many(box(1.06, .05, .05), [[0, top, -P], [0, top, P]], t(.45)), many(box(.05, .05, .95), [[-P, top, 0], [P, top, 0], [-.21, top, 0], [.21, top, 0]], t(.45)),
      many(cyl(.018, .018, top - floors[0][0] - .03, {}, 10), [[-.21, floors[0][0] + .03, -.21], [.21, floors[0][0] + .03, -.21], [-.21, floors[0][0] + .03, .21], [.21, floors[0][0] + .03, .21]], t(.9)), floors.map(([y, r]) => at(cyl(r, r, .03, gold, 40), 0, y, 0)), many(cyl(.014, .014, 1, {}, 8), rods, t(.4)), coax,
      at(cyl(.075, .075, .22, t(.9), 20), -.07, 1.02, -.07), at(cyl(.06, .06, .17, t(.9), 20), -.05, .8, -.05), many(cyl(.014, .014, .1, {}, 8), [[-.05, .31, -.05], [.05, .31, .05]], gold), at(cyl(.12, .12, .025, gold, 28), 0, .285, 0), at(k.turn(group(at(box(.19, .15, .05, gold), 0, .14, 0), at(box(.1, .09, .02, sig(k)), 0, .17, .03)), 0, a0, 0), 0, -.005, 0), at(washer(.2, .16, .01, t(.7), 40), 0, .06, 0)));
  },
  // Its real count: 64 blocks, and 58 connections around them. The file decided which blocks the signal passes.
  fpga: k => {
    const { group, at, box, many, bar } = k, y = .2, P = .088, at8 = i => (i - 3.5) * P, way = [[0, 6], [1, 6], [2, 6], [2, 5], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [5, 2], [6, 2], [7, 2]], lit = way.map(([a, b]) => `${a},${b}`), blocks = times(64, i => [i % 8, Math.floor(i / 8)]), side = [15, 14, 15, 14];
    const pads = side.flatMap((n, s) => times(n, i => { const u = (i - (n - 1) / 2) * .052, c = .405; return [[u, y, c, 0], [c, y, u, H], [u, y, -c, 0], [-c, y, u, H]][s]; })), legs = side.flatMap((n, s) => times(n, i => { const u = (i - (n - 1) / 2) * .058, c = .53; return [[u, .05, c, 0], [c, .05, u, H], [u, .05, -c, 0], [-c, .05, u, H]][s]; }));
    const z8 = b => at8(b);
    return k.pack(group(k.slab(1.2, .05, 1.2, .04, t(.35)), many(box(.028, .13, .05), legs, t(.95)), at(box(1.02, .11, 1.02, t(.12)), 0, .07, 0), at(box(.88, .02, .88, t(.75)), 0, .18, 0), many(box(.03, .02, .045), pads, t(.95)),
      many(box(.056, .05, .056), blocks.filter(([a, b]) => !lit.includes(`${a},${b}`)).map(([a, b]) => [at8(a), y, z8(b)]), t(.5)), many(box(.056, .08, .056), way.map(([a, b]) => [at8(a), y, z8(b)]), sig(k)),
      way.slice(1).map(([a, b], i) => bar([at8(way[i][0]), y + .035, z8(way[i][1])], [at8(a), y + .035, z8(b)], .014, sig(k))), bar([at8(0), y + .012, z8(6)], [-.405, y + .012, z8(6)], .012, sig(k)), bar([at8(7), y + .012, z8(2)], [.405, y + .012, z8(2)], .012, sig(k))));
  },
  // Back on the ship, on its own legs. The sizes of the tube are right: eleven times as high as wide.
  'reusable-rocket': k => {
    const { group, at, box, cyl, bar, many, turn, washer, tube, KIND } = k, y = .15, foot = .1, R = .064, h = 1.27, Y = y + foot, a = i => i * H + Math.PI / 4;
    const leg = i => turn(group(k.extrude([[R - .005, Y + .1], [R + .012, Y + .1], [.27, y + .028], [.27, y + .008], [.24, y + .008], [R - .005, Y + .03]], .045, t(.12)), at(cyl(.034, .034, .012, t(.2), 14), .262, y, 0), bar([R - .004, Y + .27, 0], [.2, y + .06, 0], .009, t(.3))), 0, a(i), 0);
    const grid = i => turn(group([0, .5, 1].map(v => at(box(.085, .014, .02, t(.3)), R + .06, Y + h - .085, (v - .5) * .08)), [0, .5, 1].map(v => at(box(.012, .014, .1, t(.3)), R + .02 + v * .08, Y + h - .085, 0))), 0, a(i), 0);
    return k.pack(group(box(1.2, .05, 1.0, { kind: KIND.water, tone: .5 }), at(box(1.14, .1, .74, t(.3)), 0, .05, 0), many(box(.06, .012, .74), [[-.54, y, 0], [.54, y, 0]], t(.75)), at(washer(.33, .305, .006, t(.95), 56), 0, y, 0), at(washer(.17, .15, .006, t(.95), 40), 0, y, 0), many(box(.14, .13, .1), [[-.46, y + .012, -.28], [.46, y + .012, -.28]], t(.7)),
      at(cyl(R, R, .4, t(.55), 32), 0, Y, 0), at(cyl(R, R, .67, t(.97), 32), 0, Y + .4, 0), at(cyl(R, R, .2, t(.1), 32), 0, Y + 1.07, 0), many(cyl(.017, .01, .032, {}, 10), [[0, Y - .032, 0], ...times(8, i => [Math.sin(i * TAU / 8) * .043, Y - .032, Math.cos(i * TAU / 8) * .043])], t(.35)),
      times(4, leg), times(4, grid)));
  },
  // A digit goes in on the left. The weights are thick and thin lines, and one answer of five glows.
  'neural-network': k => {
    const { group, at, box, ball, bar, many, turn } = k, digit = ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'], c = .052, layer = [[-.08, 5, .2], [.2, 5, .2], [.48, 5, .2]], y = (n, s, i) => .72 + (i - (n - 1) / 2) * s, spot = layer.map(([x, n, s]) => times(n, i => [x, y(n, s, i), 0])), heavy = [[[2, 3], [3, 1]], [[3, 3], [1, 3]]];
    const lines = [0, 1].flatMap(l => spot[l].flatMap((a, i) => spot[l + 1].map((b, j) => (heavy[l].some(([p, q]) => p === i && q === j) ? bar(a, b, .017, sig(k)) : (i * 3 + j * 5 + l) % 4 < 3 ? bar(a, b, [.0045, .008, .011][(i * 2 + j + l) % 3], t(.45), 5) : null))));
    const px = digit.flatMap((row, r) => [...row].map((v, q) => [v, -.42 + (q - 2) * c, .72 + (3 - r) * c, .035])), feed = spot[0].map(([x, b], i) => bar([-.255, .72 + (i - 2) * .07, 0], [x, b, 0], i === 2 || i === 3 ? .014 : .007, i === 2 || i === 3 ? sig(k) : t(.45), 5));
    return k.pack(turn(group(k.slab(1.2, .07, .42, .05, t(.35)), many(box(.03, .5, .03), [[-.53, .07, 0], [-.31, .07, 0]], t(.6)), at(box(.33, .44, .05, t(.95)), -.42, .5, 0), many(box(c, c, .02), px.filter(p => p[0] === '#').map(([, a, b, z]) => [a, b, z - .012]), { ...sig(k), eachId: false }),
      layer.map(([x]) => bar([x, .07, 0], [x, 1.12, 0], .01, t(.7), 8)), many(ball(.055, {}, 18), [...spot[0], ...spot[1]].filter((_, i) => ![2, 3, 6, 8].includes(i)), t(.8)), many(ball(.055, {}, 18), [spot[0][2], spot[0][3], spot[1][1], spot[1][3]], t(.6, 1)), many(ball(.06, {}, 18), spot[2].filter((_, i) => i !== 3), t(.8)), at(ball(.085, sig(k), 20), ...spot[2][3]), lines, feed), 0, Math.PI / 4, 0));
  },
  // The first meaning of the word: a wall that holds back a fire. This one has a gate and a list.
  firewall: k => {
    const { group, at, box, bar, cyl, many, extrude, turn } = k, y = .06, B = .1, rows = 7, W = 1.12, gate = .17, D = .13;
    const bricks = times(rows, r => times(6, i => { const w = .2, x0 = -W / 2 + (r % 2 ? -.1 : 0) + i * w, a = Math.max(-W / 2, x0), b = Math.min(W / 2, x0 + w); return [a, b, r]; })).flat().concat(times(3, i => [-W / 2 + (2 * i + 1) * .2 + 1 - .1 - .4 * i, W / 2, 2 * i + 1]).filter(([a, b]) => b - a > .02 && a > W / 2 - .13)).flatMap(([a, b, r]) => (r >= 4 ? [[a, b, r]] : [[a, Math.min(b, -gate + .12), r], [Math.max(a, gate + .12), b, r]])).filter(([a, b]) => b - a > .025).map(([a, b, r]) => [(a + b) / 2, y + r * B, 0, 0, b - a - .008, B - .008, 1]);
    const curve = pts => new k.T.SplineCurve(pts.map(p => new k.T.Vector2(...p))).getPoints(12).map(p => [p.x, p.y]), tongue = [...curve([[0, 0], [-.08, .02], [-.12, .1], [-.09, .2], [-.13, .32]]), ...curve([[-.05, .25], [-.04, .33], [0, .46]]), ...curve([[.03, .33], [.06, .24], [.12, .33]]), ...curve([[.12, .22], [.12, .1], [.08, .02], [0, 0]])];
    const flame = (s, hint, d = .05) => turn(extrude(tongue.map(([a, b]) => [a * s, Math.max(0, b) * s]), d, hint), 0, .6, 0), crate = (paint, mark) => group(box(.15, .15, .15, t(.85)), at(box(.155, .035, .155, paint), 0, .06, 0), mark && at(box(.06, .02, .06, paint), 0, .15, 0));
    return k.pack(group(box(1.2, y, 1.14, t(.4)), many(box(1, 1, D), bricks, t(.72)), at(box(W / 2 + .12 - gate, rows * B - .004, D - .03, t(.9)), (-W / 2 - gate + .12) / 2, y, 0), at(box(W / 2 - .12 - gate, rows * B - .004, D - .03, t(.9)), (W / 2 + gate + .12) / 2, y, 0), at(box(gate * 2, .3 - .004, D - .03, t(.9)), .12, y + .4, 0), at(box(W + .04, .04, D + .05, t(.75)), 0, y + rows * B, 0),
      at(box(.24, .02, 1.12, t(.65)), .12, y, 0), at(crate(sig(k), true), .12, y + .02, .04), at(crate(t(.2), true), .12, y + .02, .4), [[-.42, 1.15], [-.18, .8]].map(([x, s]) => group(at(flame(s, t(.65, 3)), x, y + .05, .27), at(flame(s * .55, t(.6, 1), .09), x, y + .05, .27))).flat(), many(toX(cyl(.032, .032, .5, {}, 12)), [[-.55, y + .032, .22], [-.55, y + .032, .32]], t(.3)),
      at(box(.05, .3, .05, t(.95)), .33, y, .22), bar([.33, y + .27, .22], [-.02, y + .27, .22], .016, t(.6, 1), 8), at(box(.34, .92, .26, t(.8)), -.2, y, -.36), many(box(.26, .05, .02), times(8, i => [-.2, y + .1 + i * .1, -.23]), t(.2)), many(box(.02, .05, .19), times(8, i => [-.03, y + .1 + i * .1, -.36]), t(.2)), many(box(.05, .03, .06), [[-.1, y + .92, -.3]], sig(k))));
  },
  // All requests come in at the top. The gate to the broken server is closed, so its tray stays empty.
  'load-balancer': k => {
    const { group, at, box, cyl, bar, ball, many, turn, revolve } = k, X = [-.4, 0, .4], y = .06, top = 1.02, zs = .3, bh = .44, r = .042, drop = .3;
    const trough = (x, bad) => { const A = new k.T.Vector3(x * .22, top - .1, -.16), B = new k.T.Vector3(x, y + bh + .16, zs - .13), d = B.clone().sub(A), L = d.length(), g = group(box(.12, .015, L, t(.6)), many(box(.014, .055, L), [[-.06, 0, 0], [.06, 0, 0]], t(.8)), bad ? at(box(.125, .11, .02, t(.55, 1)), 0, 0, -L * .3) : many(ball(r, {}, 14), [[0, .015 + r, -L * .22], [0, .015 + r, L * .22]], sig(k))); g.position.copy(A).add(B).multiplyScalar(.5); g.lookAt(B); return group(g); };
    const server = (x, bad) => at(group(box(.3, bh, .34, t(bad ? .35 : .85)), many(box(.22, .04, .02), times(4, i => [0, .07 + i * .075, .17]), t(bad ? .1 : .2)), at(box(.05, .035, .02, bad ? t(.55, 1) : sig(k)), .08, .375, .17), many(box(.3, .08, .015), [[0, bh, .1625], [0, bh, -.1625]], t(.7)), many(box(.015, .08, .31), [[-.1425, bh, 0], [.1425, bh, 0]], t(.7)), bad ? null : many(ball(r, {}, 14), [[-.08, bh + r, .09], [.03, bh + r, .1], [.09, bh + r, .01], [-.05, bh + r, 0]], sig(k))), x, y, zs);
    return k.pack(group(box(1.2, y, 1.1, t(.45)), at(box(.3, top - .16 - y, .22, t(.55)), 0, y, -.36), at(box(.34, .16, .4, t(.3)), 0, top - .16, -.32), at(cyl(.05, .05, .05, t(.4), 16), 0, top, -.32), at(revolve([[.05, 0], [.24, .22], [.24, .27], [.22, .27], [.22, .235], [.03, .02], [.03, 0]], {}, t(.75), 36), 0, top + .04, -.32), many(ball(r, {}, 14), [[0, top + .29, -.32], ...times(6, i => [Math.sin(i * TAU / 6) * .1, top + .265, -.32 + Math.cos(i * TAU / 6) * .1]), ...times(11, i => [Math.sin(i * TAU / 11) * .175, top + .25, -.32 + Math.cos(i * TAU / 11) * .175])], sig(k)),
      X.map((x, i) => trough(x, i === 2)), X.map((x, i) => server(x, i === 2))));
  },
  // Near and small against far and large. The answer that is kept at hand never needs the long way.
  'memory-cache': k => {
    const { group, at, box, cyl, many, tube, washer } = k, y = .06, mz = .22, disks = 4;
    const chips = times(6, i => [-.4 + i * .16, .19, .035]), item = [t(.6, 1), t(.35, 2), t(.7, 3)];
    const module = group(box(1.06, .4, .04, t(.45)), many(box(.022, .05, .05), times(24, i => [-.5 + i * .0435, .0, 0]), t(.95)), many(box(.125, .17, .03), chips, t(.12)));
    return k.pack(group(box(1.2, y, 1.14, t(.7)), times(disks, i => at(group(cyl(.29, .29, .17, t(.35), 44), at(cyl(.27, .27, .03, t(.15), 44), 0, .17, 0)), -.16, y + i * .2, -.24)), at(cyl(.29, .29, .05, t(.5), 44), -.16, y + disks * .2, -.24),
      at(box(1.14, .07, .11, t(.15)), 0, y, mz), many(box(.05, .2, .1), [[-.565, y, mz], [.565, y, mz]], t(.9)), at(module, 0, y + .055, mz), at(box(.125, .17, .035, sig(k)), .08, y + .245, mz + .035), at(box(.2, .1, .14, t(.9)), .08, y, .46), at(box(.09, .06, .09, sig(k)), .08, y + .1, .46), tube([[.08, y + .15, .46], [.08, y + .27, .46], [.08, y + .33, .38], [.08, y + .33, mz + .07]], .017, sig(k), 20, 8),
      tube([[.18, y + .05, .46], [.45, y + .03, .47], [.53, y + .03, .3], [.53, y + .03, -.1], [.42, y + .05, -.24], [.13, y + .06, -.24]], .013, t(.25), 40, 7)));
  },
  // The bucket is the real name. It takes everything, and each thing has its own tag.
  'object-storage': k => {
    const { group, at, box, cyl, ball, turn, tube, many, revolve, extrude, ring } = k, rim = .72, R = .48;
    const tag = (x, y, z, a, tilt = 0) => at(turn(group(extrude([[-.055, 0], [.055, 0], [.055, .12], [.025, .155], [-.025, .155], [-.055, .12]], .014, t(.97)), many(box(.07, .012, .006), [[0, .035, .009], [0, .065, .009]], t(.2))), 0, a, tilt), x, y, z);
    const reel = turn(group(toZ(cyl(.19, .19, .025, t(.25), 32)), at(toZ(cyl(.12, .12, .07, t(.5), 28)), 0, 0, .025), at(toZ(cyl(.19, .19, .025, t(.25), 32)), 0, 0, .09), many(toZ(cyl(.035, .035, .012, {}, 12)), times(5, i => [Math.sin(i * TAU / 5) * .12, Math.cos(i * TAU / 5) * .12, .112]), t(.9))), -.2, .5, 0);
    const photo = turn(group(box(.3, .26, .02, t(.97)), at(box(.24, .16, .01, { kind: k.KIND.screen, tone: .4 }), 0, .07, .015)), -.12, .15, .16);
    return k.pack(group(cyl(.58, .58, .05, t(.4), 48), at(revolve([[0, 0], [.34, 0], [R, rim], [R + .03, rim], [R + .03, rim + .03], [R - .025, rim + .03], [R - .025, rim - .04], [.32, .04], [0, .04]], {}, t(.75), 56), 0, .05, 0), at(ring(.413, .013, t(.55), 56), 0, .38, 0), at(cyl(.44, .44, .02, t(.2), 40), 0, .62, 0),
      tube(times(13, i => { const a = Math.PI * i / 12; return [Math.cos(a) * .52, .72 - Math.sin(a) * .42, Math.sin(a) * .53 + .01]; }), .016, t(.3), 48, 8), many(toX(cyl(.045, .045, .03, {}, 14)), [[-.535, .72, 0], [.505, .72, 0]], t(.3)),
      at(turn(box(.27, .27, .27, t(.6, 1)), .12, .35, .18), -.14, .66, .12), at(ball(.15, t(.35, 2), 24), .2, .75, .17), at(reel, .17, .88, -.17), at(photo, -.14, .72, -.2), at(turn(cyl(.075, .075, .34, t(.65, 3), 20), .25, 0, -.35), .02, .64, .02),
      [-.02, .72, 1.4].map((a, i) => at(turn(group(tag(0, -.24, .01, 0), tube([[0, -.1, .012], [0, .03, .012], [0, .055, -.03], [0, .04, -.1], [0, .0, -.17]], .007, t(.2), 16, 5), i === 1 ? at(box(.05, .03, .02, sig(k)), 0, -.13, .016) : null), 0, a, 0), Math.sin(a) * .525, .72, Math.cos(a) * .525))));
  },
  // Rows of boxes by kind. The question needs one kind only, so one column glows from the floor to the top.
  'data-warehouse': k => {
    const { group, at, box, bar, cyl, many, extrude, turn, side } = k, y = .06, n = 5, P = .21, X = i => -.42 + i * P, shelf = [0, 1, 2, 3], sh = .215, z = -.3, paint = [t(.75), t(.35, 2), null, t(.9), t(.4)];
    const lift = group(box(.17, .09, .24, t(.6, 1)), at(box(.17, .1, .08, t(.6, 1)), 0, .09, -.08), at(box(.1, .06, .07, t(.15)), 0, .09, .0), [[-.07, -.1], [.07, -.1], [-.07, .08], [.07, .08]].map(([a, b]) => bar([a, .09, b], [a, .33, b], .009, t(.2))), at(box(.17, .015, .22, t(.2)), 0, .33, -.01), many(toX(cyl(.045, .045, .03, {}, 14)), [[-.1, .015, -.07], [.07, .015, -.07], [-.1, .015, .08], [.07, .015, .08]], t(.1)), many(box(.018, .4, .018), [[-.05, 0, -.13], [.05, 0, -.13]], t(.3)), many(box(.022, .012, .17), [[-.045, .1, -.215], [.045, .1, -.215]], t(.3)), at(box(.15, .13, .13, sig(k)), 0, .112, -.215));
    return k.pack(group(box(1.2, y, 1.14, t(.55)), at(box(1.18, 1.0, .04, t(.85)), 0, y, -.53), at(box(.04, 1.0, .74, t(.85)), -.57, y, -.18), at(extrude([[-.59, 0], [.59, 0], [0, .22]], .04, t(.85)), 0, y + 1, -.53), [-.25, .05].map(q => [bar([-.57, y + 1, q], [0, y + 1.22, q], .014, t(.4)), bar([0, y + 1.22, q], [0, y + 1.22, -.53], .014, t(.4)), bar([-.57, y + 1, q], [-.57, y + 1, -.53], .014, t(.4))]).flat(),
      many(box(.02, .92, .02), times(n + 1, i => [-.525 + i * P, y, z + .15]), t(.2, 1)), many(box(.02, .92, .02), times(n + 1, i => [-.525 + i * P, y, z - .15]), t(.2, 1)), many(box(n * P + .02, .018, .32), shelf.map(s => [0, y + .03 + s * sh, z]), t(.35)), times(n, i => many(box(.15, .15, .26), shelf.map(s => [X(i), y + .048 + s * sh, z]), i === 2 ? sig(k) : paint[i])), at(turn(lift, 0, -.35, 0), .12, y, .33)));
  },
  // Two gates and two lava lamps. The red one is cold, so the next version can go out.
  'continuous-delivery': k => {
    const { group, at, box, cyl, ball, many, turn, washer, revolve, KIND } = k, y = .06, by = .3, z = .2, gateX = [-.25, .19];
    const roll = toZ(cyl(.03, .03, .3, {}, 12)); const arch = (x, lamp) => at(group(many(box(.07, .5, .05), [[0, 0, -.205], [0, 0, .205]], t(.35)), at(box(.07, .13, .46, t(.35)), 0, .5, 0), at(box(.02, .05, .3, t(.9)), .036, .54, 0), at(cyl(.032, .028, .05, lamp, 16), 0, .63, 0)), x, y, z);
    const lamp = (x, hint, on) => at(group(cyl(.1, .06, .13, t(.8), 24), at(cyl(.06, .075, .02, t(.6), 24), 0, .13, 0), at(revolve([[.075, 0], [.1, .16], [.05, .46], [.042, .46], [.09, .16], [.067, 0]], { open: 2.5 }, { kind: KIND.glass, tone: .6 }, 40), 0, .15, 0), at(cyl(.052, .035, .08, t(.8), 24), 0, .61, 0), on ? [[0, .215, 0, .064], [.012, .335, .01, .052], [-.008, .445, 0, .038], [.004, .53, 0, .026]].map(([a, b, c, r]) => at(ball(r, hint, 16), a, b, c)) : at(ball(.066, hint, 16), 0, .22, 0)), x, y + .3, -.32);
    const parcel = group(box(.17, .15, .19, t(.9)), at(box(.174, .154, .04, sig(k)), 0, 0, 0), at(box(.04, .154, .194, sig(k)), 0, 0, 0), many(box(.07, .035, .035), [[.035, .15, 0], [-.035, .15, 0]], sig(k)));
    return k.pack(group(box(1.2, y, 1.06, t(.5)), many(box(.04, by - y - .06, .34), [[-.5, y, z], [-.03, y, z], [.48, y, z]], t(.3)), many(roll, times(15, i => [-.53 + i * .0757, by - .03, z - .15]), t(.6)), many(box(1.14, .05, .02), [[0, by - .055, z - .165], [0, by - .055, z + .165]], t(.75)), at(box(1.12, .012, .27, t(.15)), 0, by, z),
      at(turn(group(at(ball(.075, t(.5), 7), 0, .06, 0), at(box(.09, .06, .1, t(.45)), .03, 0, .02)), 0, .4, 0), -.45, by + .012, z), at(box(.15, .14, .16, t(.7)), -.01, by + .012, z), at(parcel, .43, by + .012, z), arch(gateX[0], sig(k, 2)), arch(gateX[1], sig(k, 2)), at(box(.6, .3, .26, t(.7)), -.02, y, -.32), lamp(-.17, t(.45, 1), false), lamp(.14, sig(k, 2), true)));
  },
  // The same pieces in three qualities. The player takes the large one when the network is fast and a small one when it is slow.
  'video-streaming': k => {
    const { group, at, box, many, turn, extrude, bar, KIND } = k, y = .06, n = 6, P = .185, X = i => -.46 + i * P, lane = [[.0, .16, .19], [.24, .125, .135], [.43, .09, .085]], pick = [0, 0, 1, 2, 1, 0];
    const piece = (l, on) => { const [, w, h] = lane[l]; return group(box(w, h, .03, on ? sig(k) : t(.3)), many(box(w * .1, h * .12, .036), times(4, i => [-w * .36 + i * w * .24, h * .06, 0]).concat(times(4, i => [-w * .36 + i * w * .24, h * .82, 0])), t(.97)), at(box(w * .84, h * .5, .036, t(on ? .97 : .6)), 0, h * .25, 0)); };
    return k.pack(group(box(1.2, y, 1.14, t(.45)), lane.map(([z]) => at(box(1.14, .02, .07, t(.7)), 0, y, z)), times(n, i => group(lane.map(([z], l) => at(piece(l, pick[i] === l), X(i), y + .02, z)))),
      at(box(.36, .03, .2, t(.25)), 0, y, -.33), at(box(.07, .2, .05, t(.25)), 0, y + .03, -.36), at(plate(k, 1.14, .7, .06, .04, t(.12)), 0, y + .22, -.38), at(plate(k, 1.06, .6, .012, .02, { kind: KIND.screen, tone: .35 }), 0, y + .28, -.32), at(extrude([[-.1, -.14], [.16, 0], [-.1, .14]], .03, t(.97)), 0, y + .61, -.295), at(box(.94, .022, .014, t(.6)), 0, y + .33, -.302), at(box(.34, .022, .016, sig(k)), -.3, y + .33, -.297), at(box(.03, .05, .02, t(.97)), -.12, y + .316, -.292)));
  },
  // Five equal computers and no server in the middle. Each screen shows which of the four pieces of a file it already has; single pieces are on their way.
  'peer-to-peer': k => {
    const { group, at, box, cyl, bar, slab } = k, R = .46, y = .04, P = times(5, i => { const a = -3 * Math.PI / 4 + i * TAU / 5; return [Math.sin(a) * R, Math.cos(a) * R]; }), has = ['1111', '1010', '0111', '1100', '0001'];
    const pc = s => group(slab(.27, .035, .2, .03, t(.55)), at(box(.07, .05, .05, t(.35)), 0, .035, -.03), at(plate(k, .33, .29, .05, .025, t(.3)), 0, .075, -.05), at(plate(k, .285, .245, .008, .01, t(.97)), 0, .0975, 0), ...[...s].map((c, i) => at(plate(k, .115, .095, .012, .008, c === '1' ? t(.55, 1) : t(.3)), (i % 2 - .5) * .132, .228 - (i >> 1) * .115, .006)));
    const wire = (a, b) => bar([P[a][0], y + .012, P[a][1]], [P[b][0], y + .012, P[b][1]], .012, t(.35), 6), mid = (a, b, f) => at(box(.085, .06, .085, t(.55, 1)), P[a][0] + (P[b][0] - P[a][0]) * f, y, P[a][1] + (P[b][1] - P[a][1]) * f);
    return k.pack(group(cyl(.68, .68, y, t(.9), 64), ...times(5, i => [wire(i, (i + 1) % 5), wire(i, (i + 2) % 5)]), mid(0, 2, .5), mid(0, 3, .62), mid(1, 4, .5), mid(2, 3, .5), ...P.map(([x, z], i) => at(pc(has[i]), x, y, z))));
  },
};
