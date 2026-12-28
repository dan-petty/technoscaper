// Hardware: the machines, chips and plants that the other pages mention often.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone }), polar = (r, a, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), glass = (k, tone = .3) => ({ kind: k.KIND.glass, tone }), gold = t(.55, 2);
const grid = (nx, ny, f) => times(nx * ny, i => f(i % nx, Math.floor(i / nx)));
/** Turn a part that stands on y so that it points along z or along x. It starts at the origin. */
const toZ = m => { m.geometry.rotateX(H); return m; }, toX = m => { m.geometry.rotateZ(-H); return m; };
/** Side view [[z, y], ...] drawn out along x. */
const side = (k, pts, w, hint) => { const m = k.extrude(pts, w, hint); m.geometry.rotateY(-H); return m; };
/** Smooth outline of a vessel wall: outer points [[r, y], ...] from the bottom to the top, wall w. */
const vessel = (k, pts, w, cut, hint, seg = 44) => { const c = new k.T.SplineCurve(pts.map(p => new k.T.Vector2(...p))).getPoints(18).map(p => [Math.max(0, p.x), p.y]); return k.revolve([...c, ...c.map(([r, y]) => [Math.max(0, r - w), y]).reverse()], { ...cut, crease: .3 }, hint, seg); };

export default {
  // Four computers and one switch. The lid is half open: the frame of one computer crosses the chip and leaves on one port only.
  'network-switch': k => {
    const { group, at, box, many, tube } = k, z = -.24, W = 1.12, D = .56, y = .1, h = .2, f = z + D / 2, X = [-.49, -.21, .21, .49], on = i => i === 0 || i === 2;
    const pc = i => at(group(box(.2, .03, .14, t(.35)), at(box(.2, .15, .025, t(.2)), 0, .03, -.055), at(box(.165, .11, .012, on(i) ? sig(k) : t(.75)), 0, .05, -.038)), X[i], .05, .44);
    const path = i => { const s = Math.sign(X[i]); return tube([[X[i], y + .07, f - .035], [X[i], y + .15, f - .1], [X[i] * .6 + s * .03, y + .15, z + .06], [s * .08, y + .085, z + .02]], .016, sig(k), 18, 6); };
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.8)), many(box(.1, .05, .1), [[-.45, .05, z - .18], [.45, .05, z - .18], [-.45, .05, z + .18], [.45, .05, z + .18]], t(.1)),
      at(box(W, .02, D, t(.3, 2)), 0, y, z), at(box(W, h, .03, t(.4)), 0, y, z - D / 2 + .015), ...[-1, 1].map(s => at(box(.03, h, D - .06, t(.4)), s * (W / 2 - .015), y, z)), at(box(W, h, .04, t(.25)), 0, y, f - .02), at(box(W, .02, .2, t(.5)), 0, y + h, z - D / 2 + .1),
      many(box(.075, .062, .014), grid(8, 2, (x, r) => [-.49 + x * .14, y + .035 + r * .08, f + .004]), t(.95)), many(box(.05, .036, .012), grid(8, 2, (x, r) => [-.49 + x * .14, y + .045 + r * .08, f + .01]), t(.05)), many(box(.02, .012, .012), times(8, x => [-.49 + x * .14, y + .182, f + .004]), sig(k, 2)),
      at(box(.24, .03, .2, t(.95)), 0, y + .02, z), at(box(.17, .05, .14, t(.12)), 0, y + .05, z), at(box(.07, .02, .06, sig(k)), 0, y + .1, z), many(box(.09, .035, .06), [[-.42, y + .02, z - .04], [-.29, y + .02, z - .04], [.32, y + .02, z - .04], [.45, y + .02, z - .04]], t(.1)), path(0), path(2),
      ...X.map((x, i) => at(box(.05, .036, .05, on(i) ? sig(k) : t(.35)), x, y + .045, f + .03)), ...X.map((x, i) => tube([[x, y + .062, f + .05], [x, y + .055, f + .1], [x, .085, f + .17], [x, .07, f + .24], [x, .07, .38]], .017, on(i) ? sig(k) : t(.35), 16, 7)), ...times(4, pc)));
  },
  // Air falls from the filters in the ceiling through the holes in the floor. A carrier with wafers rides on the rail.
  'wafer-fab': k => {
    const { group, at, box, cyl, ball, many, bar, KIND } = k, S = .58, fl = .2, top = 1.16, w = .035;
    const worker = group(many(cyl(.04, .035, .18, {}, 12), [[-.045, 0, 0], [.045, 0, 0]], t(.98)), at(cyl(.095, .07, .2, t(.98), 18), 0, .17, 0), at(ball(.066, t(.98), 18), 0, .42, 0), at(box(.08, .035, .03, t(.1)), 0, .41, .05), bar([-.08, .34, 0], [-.11, .21, .1], .028, t(.98), 8), bar([.08, .34, 0], [.11, .21, .1], .028, t(.98), 8), at(cyl(.1, .1, .014, t(.15), 24), 0, .2, .15), at(cyl(.085, .085, .01, sig(k), 24), 0, .214, .15));
    const tool = (h, d) => group(box(.32, h, d, t(.9)), at(box(.2, .1, .02, { kind: KIND.screen, tone: .3 }), 0, h - .16, d / 2), at(box(.26, .13, .05, t(.35)), 0, .1, d / 2 + .02), at(box(.32, .025, d + .004, t(.55, 1)), 0, h - .045, .002));
    return k.pack(group(box(2 * S, .04, 2 * S, t(.35)), many(cyl(.025, .025, fl - .08, {}, 8), grid(4, 4, (x, z) => [-.5 + x * .333, .04, -.5 + z * .333]), t(.5)), many(box(2 * S, .04, .055), times(13, i => [0, fl - .04, -.55 + i * .0917]), t(.75)), many(box(.04, .03, 2 * S - .06), [-.5, -.167, .167, .5].map(x => [x, fl - .07, 0]), t(.4)),
      at(box(2 * S, top - fl, w, t(.95)), 0, fl, -S + w / 2), at(box(w, top - fl, 2 * S - w, t(.95)), -S + w / 2, fl, w / 2),
      many(box(.24, .06, .24), [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]].map(([a, b]) => [-.41 + a * .28, top - .06, -.41 + b * .28]), t(.98)), many(box(.17, .02, .17), [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]].map(([a, b]) => [-.41 + a * .28, top, -.41 + b * .28]), t(.45)), ...times(4, i => at(box(.03, .05, .27, t(.4)), -.27 + i * .28, top - .055, -.41)), ...times(3, i => at(box(.27, .05, .03, t(.4)), -.41, top - .055, -.27 + i * .28)),
      at(group(tool(.52, .3)), -.2, fl, -.39), at(tool(.46, .3), .2, fl, -.39), at(k.turn(tool(.5, .3), 0, H, 0), -.39, fl, .02),
      many(box(.02, .16, .02), [-.4, .05, .5].map(x => [x, .93, -.4]), t(.3)), at(box(1.08, .035, .05, t(.25)), .02, .9, -.4), at(box(.14, .05, .1, t(.6, 3)), .3, .85, -.4), many(box(.012, .06, .03), [[.25, .79, -.4], [.35, .79, -.4]], t(.2)), at(box(.16, .12, .14, t(.55, 2)), .3, .68, -.4),
      at(worker, .2, fl, .22)));
  },
  // The optics in vacuum: tin plasma in front of the round collector mirror, then one mirror after another, the mask above and the wafer below.
  'euv-lithography': k => {
    const { group, at, box, cyl, ball, bar, many, turn, tube, dish, KIND } = k, Z = .06, p = [[-.33, .28], [-.09, .69], [-.03, .98], [.27, .72], [-.02, .46], [.36, .42], [.3, .17]];
    const P = ([x, y]) => [x, y, Z], beam = p.slice(1).map((q, i) => bar(P(p[i]), P(q), .017 - i * .0012, sig(k), 8));
    /** A mirror at point i: its normal halves the angle between the beams. */
    const mirror = (i, r, th = .05) => { const [x, y] = p[i], u = [p[i - 1], p[i + 1]].map(([a, b]) => { const l = Math.hypot(a - x, b - y); return [(a - x) / l, (b - y) / l]; }), n = [u[0][0] + u[1][0], u[0][1] + u[1][1]], a = Math.atan2(n[1], n[0]) - H; return at(turn(group(at(cyl(r, r, th * .45, t(.98), 28), 0, -th * .45 - .012, 0), at(cyl(r * 1.12, r * .95, th, t(.3, 2), 28), 0, -th * 1.45 - .012, 0)), 0, 0, a), x, y, Z); };
    const hold = (x, y, z = -.3) => bar([x, y, Z - .05], [x, y, z], .022, t(.35), 8), aim = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) - H;
    return k.pack(group(k.slab(1.2, .07, .86, .03, t(.35)), at(box(1.16, 1.06, .05, t(.9)), 0, .07, -.36), at(box(.05, 1.06, .62, t(.9)), -.555, .07, -.03), at(box(1.16, .06, .36, t(.75)), 0, 1.13, -.205), at(box(1.0, .1, .26, t(.6, 1)), 0, 1.19, -.215), many(box(.035, 1.06, .012), [-.3, .1, .45].map(x => [x, .07, -.33]), t(.6)),
      at(turn(at(dish(.16, .075, .025, t(.95, 2), 40), 0, -.1, 0), 0, 0, aim), ...P(p[0])), at(ball(.045, sig(k, 1), 18), ...P(p[0])), bar([-.36, .07, Z - .1], [-.4, .19, Z - .02], .035, t(.3), 10), tube([[-.33, .07, .22], [-.33, .16, .2], [-.33, .225, .12]], .028, t(.2), 14, 8), hold(-.4, .2),
      ...beam, mirror(1, .065), mirror(3, .07), mirror(4, .055), mirror(5, .075), hold(-.13, .72), hold(.32, .765), hold(-.065, .435), hold(.415, .435),
      at(box(.24, .025, .2, t(.1)), -.02, .985, Z), at(box(.32, .055, .28, t(.45)), -.02, 1.01, Z), at(box(.2, .04, .3, t(.35)), -.02, 1.015, -.2), many(box(.04, .07, .2), [[-.14, 1.062, Z], [.1, 1.062, Z]], t(.3)),
      at(box(.56, .035, .56, t(.2)), .28, .07, .08), at(box(.4, .04, .4, t(.6)), .32, .105, .08), at(cyl(.175, .175, .018, t(.97), 44), .32, .145, .08), many(box(.042, .008, .042), grid(7, 7, (x, z) => [(x - 3) * .048, .163, (z - 3) * .048]).filter(([x, , z]) => Math.hypot(x, z) < .15 && Math.hypot(x - .02, z + .02) > .03).map(([x, y, z]) => [x + .32, y, z + .08]), t(.4, 3))));
  },
  // Behind, two modules in their slots. In front, the cells as buckets: a full one is a 1, and all of them leak.
  dram: k => {
    const { group, at, box, cyl, many, washer } = k, nx = 7, nz = 3, cx = x => -.48 + x * .16, cz = z => .1 + z * .19, full = (x, z) => [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1][x + z * nx], cells = grid(nx, nz, (x, z) => [x, z]), yes = cells.filter(c => full(...c));
    const stick = group(at(box(1.06, .4, .026, t(.35, 2)), 0, .03, 0), many(box(.02, .05, .034), times(24, i => [-.49 + i * .0405 + (i > 13 ? .045 : 0), .035, 0]), gold), many(box(.095, .19, .022), times(8, i => [-.455 + i * .13, .15, .023]), t(.08)), many(box(.06, .012, .006), times(8, i => [-.455 + i * .13, .29, .036]), t(.7)), many(box(.03, .025, .014), times(16, i => [-.485 + i * .0647, .105, .018]), t(.85)));
    const slot = z => group(at(box(1.16, .09, .085, t(.12)), 0, .06, z), many(box(.045, .2, .07), [[-.575, .06, z], [.575, .06, z]], t(.9)), at(stick.clone(), 0, .1, z));
    return k.pack(group(k.slab(1.22, .06, 1.2, .04, t(.45, 3)), slot(-.47), slot(-.25), at(box(1.16, .03, .6, t(.85)), 0, .06, .29),
      many(box(1.1, .02, .03), times(nz, z => [0, .09, cz(z)]), t(.55, 1)), many(cyl(.028, .028, .05, {}, 10), cells.map(([x, z]) => [cx(x), .09, cz(z)]), t(.3)), many(cyl(.045, .062, .012, {}, 20), cells.map(([x, z]) => [cx(x), .138, cz(z)]), t(.7)), many(washer(.066, .054, .13, {}, 22), cells.map(([x, z]) => [cx(x), .148, cz(z)]), t(.7)), many(cyl(.054, .054, .1, {}, 20), yes.map(([x, z]) => [cx(x), .15, cz(z)]), sig(k))));
  },
  // The height of the stack is drawn many times too large. A corner is cut away, so the copper posts through the chips show.
  'high-bandwidth-memory': k => {
    const { group, at, box, cyl, many, extrude } = k, s = .27, c = .06, n = 8, y0 = .185, dy = .088, X = -.2, Z = -.26, post = grid(5, 5, (x, z) => [-.2 + x * .1, 0, -.2 + z * .1]);
    const die = (h, hint) => { const m = extrude([[-s, -s], [s, -s], [s, -c], [c, -c], [c, s], [-s, s]].map(([x, z]) => [x, -z]), h, hint); m.geometry.rotateX(-H).translate(0, h / 2, 0); return m; }, inside = post.filter(([x, , z]) => !(x > c && z > c)), open = post.filter(([x, , z]) => x > c && z > c);
    // In the cut corner the posts stay as bare columns.
    const stack = group(at(box(2 * s + .05, .06, 2 * s + .05, t(.4, 1)), 0, 0, 0), ...times(n, i => at(die(.055, t(i % 2 ? .3 : .22)), 0, .093 + i * dy, 0)), ...times(n, i => many(cyl(.026, .026, .034, {}, 10), inside.map(([x, , z]) => [x, .0595 + i * dy, z]), gold)), many(cyl(.022, .022, n * dy + .01, {}, 10), open.map(([x, , z]) => [x, .06, z]), gold));
    const wires = times(9, i => at(box(.016, .012, .2, sig(k)), X - .24 + i * .06, y0 - .005, .09));
    return k.pack(group(many(k.ball(.03, {}, 8), grid(8, 8, (x, z) => [-.49 + x * .14, .03, -.49 + z * .14]), t(.95)), at(box(1.16, .07, 1.16, t(.35, 2)), 0, .045, 0), at(box(1.06, .07, 1.06, t(.65)), 0, .115, 0), at(stack, X, y0, Z), at(box(.98, .05, .36, t(.9)), 0, y0, .32), at(box(.9, .012, .3, t(.55)), 0, y0 + .05, .32), many(box(.085, .014, .07), grid(8, 3, (x, z) => [-.378 + x * .108, y0 + .062, .225 + z * .095]), t(.15)), ...wires,
      at(box(.3, .3, .46, t(.25)), .33, y0, -.26), many(box(.306, .012, .466), times(7, i => [.33, y0 + .04 + i * .037, -.26]), t(.75)), ...times(5, i => at(box(.016, .012, .2, sig(k)), .21 + i * .06, y0 - .005, .09))));
  },
  // The camera of a phone, cut open: lenses above, and the chip below with its mosaic of green, red and blue filters.
  'image-sensor': k => {
    const { group, at, box, cyl, many, revolve, washer, bar } = k, cut = { open: 2.5 }, n = 8, d = .064, q = .33, top = q + .02, cell = grid(n, n, (x, z) => [x, z]), put = f => cell.filter(([x, z]) => f(x & 1, z & 1)).map(([x, z]) => [(x - (n - 1) / 2) * d, top, (z - (n - 1) / 2) * d]), px = box(.056, .02, .056);
    const lens = (r, a, b, y) => { const o = times(9, i => [r * i / 8, y + a * (1 - (i / 8) ** 2)]), u = times(9, i => [r * (8 - i) / 8, y - .035 - b * (1 - ((8 - i) / 8) ** 2)]); return revolve([...o, ...u], { crease: .3 }, glass(k, .8), 40); }, R = .43;
    return k.pack(group(k.slab(1.18, .05, 1.18, .06, t(.4, 3)), at(box(1.0, .17, 1.0, t(.2)), 0, .05, 0), many(box(.03, .1, .02), [-1, 1].flatMap(s => times(11, i => [-.4 + i * .08, .06, s * .505])), gold), many(box(.02, .1, .03), [-1, 1].flatMap(s => times(11, i => [s * .505, .06, -.4 + i * .08])), gold),
      at(box(.72, .05, .72, t(.7)), 0, .22, 0), at(box(.6, .08, .6, t(.1)), 0, q - .06, 0), many(px, put((x, z) => x !== z), t(.5, 2)), many(px, put((x, z) => !x && !z), t(.55, 1)), many(px, put((x, z) => x && z), t(.45, 3)),
      revolve([[R, .22], [R + .055, .22], [R + .055, 1.18], [R - .13, 1.18], [R - .13, 1.12], [R, 1.12]], cut, t(.3), 56), ...[1.02, .84].map(y => revolve([[R - .06, y - .03], [R, y - .03], [R, y + .01], [R - .06, y + .01]], cut, t(.7), 48)), lens(.37, .1, .02, 1.02), lens(.37, -.02, .05, .84),
      ...[-.16, 0, .16].map(x => bar([x, 1.36, -x], [x, 1.12 - x * x * 1.46, -x], .014, sig(k), 6)), ...[-.16, 0, .16].map(x => bar([x, .757 + x * x * .73, -x], [0, top + .02, 0], .014, sig(k), 6))));
  },
  // A round cell with its can cut away: two metal foils with their coats and a separator between them, rolled up like a carpet.
  'lithium-ion-battery': k => {
    const { group, at, cyl, washer, revolve, extrude, slab } = k, R = .3, y0 = .06, h = 1.06, turns = 4, a0 = .7, X = -.12, Z = -.12;
    // Each sheet is a spiral that leaves the roll towards the right front, one below the other in height.
    const sheet = (off, th, lo, hi, tail, hint) => { const N = 90, r = i => .06 + (i / N) * .185 + off, a = i => a0 + (i / N) * turns * 4 * H, e = [Math.sin(a(N)), Math.cos(a(N))], T0 = [Math.cos(a(N)), -Math.sin(a(N))], pt = d => [...times(N + 1, i => [Math.sin(a(i)) * (r(i) + d), Math.cos(a(i)) * (r(i) + d)]), [e[0] * (r(N) + d) + T0[0] * tail, e[1] * (r(N) + d) + T0[1] * tail]];
      const m = extrude([...pt(0), ...pt(th).reverse()].map(([x, z]) => [x, -z]), hi - lo, hint); m.geometry.rotateX(-H).translate(0, (lo + hi) / 2, 0); return m; };
    const cell = (x, z, s, acc) => { const g = group(cyl(.15, .15, .62, t(.6, acc), 36), at(cyl(.125, .125, .014, t(.95), 30), 0, .62, 0), at(cyl(.06, .06, .035, t(.8), 20), 0, .634, 0), at(washer(.153, .148, .035, t(.95), 36), 0, .03, 0)); g.scale.setScalar(s); return at(g, x, y0, z); };
    return k.pack(group(slab(1.2, y0, 1.2, .08, t(.45)), at(group(at(cyl(R, R, .1, t(.6, 1), 48), 0, y0, 0), at(revolve([[R - .022, 0], [R, 0], [R, h - .1], [R - .022, h - .1]], { open: 3.4, start: H / 2 - 1.55 }, t(.6, 1), 48), 0, y0 + .1, 0), at(cyl(.03, .03, h - .08, t(.95), 12), 0, y0 + .1, 0),
      at(sheet(0, .012, y0 + .1, y0 + .7, .48, t(.5, 2)), 0, 0, 0), at(sheet(.012, .011, y0 + .1, y0 + .82, .36, t(.99)), 0, 0, 0), at(sheet(.023, .012, y0 + .1, y0 + .76, .24, t(.1)), 0, 0, 0)), X, 0, Z), cell(-.02, .46, .8, 3), cell(-.32, .42, .8, 3)));
  },
  // The first one of 1961: a long arm out of a drum on a heavy cabinet. It takes a hot casting out of the machine and dips it in the bath.
  'industrial-robot': k => {
    const { group, at, box, cyl, many, turn, tube, washer } = k, y = .74, x0 = -.28, z0 = -.26, dir = -.12;
    const arm = group(at(toX(cyl(.17, .17, .4, t(.85), 32)), -.2, 0, 0), at(toX(cyl(.185, .185, .05, t(.3), 32)), -.21, 0, 0), at(toX(cyl(.185, .185, .05, t(.3), 32)), .16, 0, 0), many(toX(cyl(.042, .042, .34, {}, 14)), [[.18, 0, -.065], [.18, 0, .065]], t(.98)), at(toX(cyl(.03, .03, .1, t(.4), 10)), -.3, .06, 0), at(box(.05, .15, .24, t(.35)), .32, -.075, 0), at(box(.12, .17, .23, t(.6, 1)), .53, -.085, 0),
      at(toX(cyl(.05, .05, .09, t(.3), 16)), .59, 0, 0), at(box(.05, .06, .22, t(.2)), .695, -.03, 0), many(box(.17, .05, .03), [[.77, -.025, -.085], [.77, -.025, .085]], t(.7)), at(box(.11, .15, .14, sig(k, 1)), .795, -.075, 0));
    return k.pack(group(k.slab(1.22, .05, 1.22, .06, { kind: k.KIND.ground, tone: .6 }), at(group(at(box(.62, .34, .46, t(.5, 1)), -.04, 0, 0), at(box(.64, .03, .48, t(.2)), -.04, .34, 0), many(box(.014, .24, .16), [[.272, .05, -.11], [.272, .05, .11]], t(.7, 1)), many(box(.18, .014, .02), times(5, i => [-.18, .1 + i * .04, .23]), t(.15)), at(box(.18, .16, .02, t(.9)), .09, .1, .23), many(toZ(cyl(.022, .022, .03, {}, 12)), [[.04, .21, .24], [.09, .21, .24], [.14, .21, .24]], t(.15)),
      at(cyl(.2, .2, .05, t(.75), 36), 0, .37, 0), at(cyl(.13, .15, .13, t(.35), 28), 0, .42, 0)), x0, .05, z0), at(turn(arm, 0, dir, 0), x0, y, z0), tube([[x0 - .24, .4, z0 - .1], [x0 - .3, .62, z0 - .16], [x0 - .22, .78, z0 - .14], [x0 - .06, .8, z0 - .06]], .024, t(.12), 18, 7),
      at(group(box(.5, .03, .42, t(.35)), many(box(.5, .26, .03), [[0, .03, -.195], [0, .03, .195]], t(.35)), many(box(.03, .26, .36), [[-.235, .03, 0], [.235, .03, 0]], t(.35)), at(box(.44, .18, .36, { kind: k.KIND.water, tone: .4 }), 0, .03, 0), many(washer(.09, .075, .008, {}, 24), [[-.04, .21, .02]], t(.95))), .33, .05, -.1),
      many(box(.09, .07, .11), [[-.3, .09, .38, .3], [-.12, .09, .43, 1.1], [-.2, .16, .41, .7], [.06, .09, .36, .2], [.2, .09, .44, .8]], t(.8)), at(box(.78, .04, .34, t(.45)), -.03, .05, .4)));
  },
  // A card for the slot of a server. The heat sink is off: one chip in the middle does the network work, and light comes in on the left.
  'smart-nic': k => {
    const { group, at, box, cyl, many, tube, extrude } = k, x0 = -.4, x1 = .54, y0 = .17, y1 = .82, z = -.1, f = z + .02, cy = .5, cx = .08;
    const board = extrude([[x0, y0], [-.2, y0], [-.2, .07], [.0, .07], [.0, .12], [.03, .12], [.03, .07], [.42, .07], [.42, y0], [x1, y0], [x1, y1], [x0, y1]], .035, t(.35, 2));
    const cage = y => group(at(box(.36, .15, .13, t(.95)), x0 + .12, y, f + .063), many(box(.05, .012, .02), [[x0 + .06, y + .15, f + .06], [x0 + .16, y + .15, f + .06]], t(.4)), at(box(.14, .1, .09, t(.2)), x0 - .12, y + .025, f + .063), at(box(.05, .06, .06, sig(k)), x0 - .2, y + .045, f + .063)), Y = [.26, .56];
    const fan = (n, a, b) => times(n, i => { const u = (i + .5) / n - .5; return a + u * b; });
    return k.pack(at(group(k.slab(1.22, .05, .84, .05, t(.45, 3)), at(box(.78, .06, .1, t(.1)), .11, .05, z), many(box(.05, .11, .09), [[.53, .05, z]], t(.85)), at(board, 0, 0, z), many(box(.013, .075, .044), [...times(6, i => [-.185 + i * .031, .08, z]), ...times(12, i => [.05 + i * .031, .08, z])], gold),
      at(box(.03, .89, .27, t(.8)), x0 - .015, .05, f + .02), many(box(.036, .035, .035), [0, 1, 2].flatMap(i => [-.06, .1, .0].map((q, j) => [x0 - .017, .77 + i * .055, f + q - .01 + j * 0])).filter((_, i) => i % 3 !== 1), t(.15)), at(box(.12, .03, .27, t(.8)), x0 - .06, .94, f + .02), ...Y.map(cage), ...Y.map((y, i) => tube([[x0 - .22, y + .075, f + .063], [x0 - .25, y + .07, f + .1], [x0 - .235, y - .08, f + .22], [x0 - .15, .075 + i * .01, f + .34], [x0 + .1, .075, .3 + i * .05], [.2, .075, .27 + i * .06], [.44, .085, .28 + i * .06]], .018, sig(k), 30, 7)),
      at(box(.36, .36, .025, t(.3)), cx + .02, cy - .18, f + .01), at(box(.27, .27, .03, t(.92)), cx + .02, cy - .135, f + .035), at(box(.12, .12, .014, sig(k)), cx + .02, cy - .06, f + .056), many(box(.09, .13, .03), [.23, .385, .54, .69].map(y => [.36, y - .03, f + .012]), t(.1)), many(box(.09, .13, .03), [.23, .385, .54, .69].map(y => [.475, y - .03, f + .012]), t(.1)), many(box(.075, .08, .05), [[-.02, .72, f + .02], [.1, .72, f + .02], [.22, .72, f + .02]], t(.7)),
      at(box(.12, .1, .2, t(.75)), .5, .05, .31), many(box(.03, .05, .045), Y.map((_, i) => [.43, .06, .28 + i * .06]), t(.2)), ...Y.map(y => at(box(.05, .02, .012, sig(k)), -.095, y + .065, f + .004)), many(box(.014, .1, .01), fan(9, cx + .02, .3).map(x => [x, .21, f + .002]), gold)), .06, 0, -.02));
  },
  // An Enigma: a wooden box with an open lid, and on the sloping plate the rims of three rotors, the round lamps and the round keys. One lamp glows.
  'cipher-machine': k => {
    const { group, at, turn, box, cyl, many, tube } = k, tilt = .2, rows = [9, 8, 9], spots = (z, y) => rows.flatMap((n, r) => times(n, i => [(i - (n - 1) / 2) * .092, y, z + r * .085]));
    const lamps = spots(-.06, .012), lit = 5, plate = turn(group(at(box(.9, .02, .86, t(.18)), 0, -.01, .01), many(cyl(.034, .034, .012, {}, 18), lamps.filter((_, i) => i !== lit), t(.75)), many(cyl(.036, .036, .016, {}, 18), [lamps[lit]], t(1, 1)), many(cyl(.008, .008, .06, {}, 6), spots(.22, 0), t(.8)), many(cyl(.037, .037, .018, {}, 20), spots(.22, .055), t(.92)), many(cyl(.027, .027, .003, {}, 18), spots(.22, .073), t(.1)),
      many(toX(cyl(.115, .115, .03, {}, 26)), [-.2, -.07, .06].map(x => [x, -.055, -.27]), t(.6)), at(box(.1, .03, .1, t(.1)), .29, 0, -.25)), tilt);
    return k.pack(at(group(side(k, [[-.48, 0], [.48, 0], [.48, .2], [-.48, .4]], .98, t(.55, 3)), at(plate, 0, .325, 0), at(turn(group(at(box(.98, .92, .12, t(.62, 3)), 0, 0, 0), at(box(.88, .82, .02, t(.35)), 0, .05, .062), at(box(.5, .36, .01, t(.97)), 0, .3, .074)), -.14), 0, .4, -.42),
      ...times(4, i => tube([[-.3 + i * .17, .13, .485], [-.27 + i * .17, .05, .56], [-.2 + i * .17, .05, .56], [-.17 + i * .17, .13, .485]], .014, sig(k), 18, 6)), many(box(.045, .06, .04), times(8, i => [-.3 + Math.floor(i / 2) * .17 + (i % 2) * .13, .11, .49]), t(.08))), 0, 0, .02));
  },
  // The sign of a power station from far away: the cooling tower with its cloud. The round dome is open and shows the reactor.
  'nuclear-power': k => {
    const { group, at, box, cyl, ball, bar, many, tube, lattice, revolve } = k, cut = { open: 2.2 }, arc = times(9, i => i / 8 * H), D = [-.2, .22], r = .25, hs = .3;
    const shell = [[r, 0], [r, hs], ...arc.slice(1).map(a => [r * Math.max(0, Math.cos(a) - 1e-9), hs + r * Math.sin(a)]), ...[...arc].reverse().map(a => [(r - .035) * Math.max(0, Math.cos(a) - 1e-9), hs + (r - .035) * Math.sin(a)]), [r - .035, 0]];
    const tower = (x, z, s) => { const g = group(at(vessel(k, [[.27, 0], [.215, .22], [.175, .45], [.165, .6], [.18, .76]], .022, {}, t(.95), 48), 0, .05, 0), ...times(14, i => { const a = i * H / 3.5; return bar(polar(.29, a), polar(.262, a + .16, .055), .011, t(.4), 5); }), at(cyl(.155, .155, .02, t(.7), 36), 0, .7, 0)); g.scale.setScalar(s); return at(g, x, .05, z); };
    const cloud = (x, y, z, s) => many(ball(.12, {}, 18), [[0, 0, 0, 0, 1.15, 1], [.09, .1, .02, 0, 1.2, 1.05], [-.08, .12, -.03, 0, 1.05, .95], [.06, .23, -.04, 0, 1.25, 1], [.18, .28, -.02, 0, 1, .85]].map(([a, b, c, q, u, v]) => [x + a * s, y + b * s, z + c * s, q, u * s, v * s, u * s]), t(.98));
    return k.pack(group(k.slab(1.22, .05, 1.22, .06, { kind: k.KIND.ground, tone: .65 }), tower(-.29, -.29, 1), cloud(-.29, .82, -.29, 1),
      at(group(cyl(r + .03, r + .03, .03, t(.5), 48), at(revolve(shell, cut, t(.9), 52), 0, .03, 0), at(cyl(.085, .085, .2, t(.35), 28), 0, .03, 0), at(ball(.085, t(.35), 24), 0, .23, 0), at(k.washer(.1, .08, .03, t(.95), 28), 0, .21, 0), at(cyl(.092, .092, .09, sig(k, 1), 28), 0, .08, 0), many(cyl(.012, .012, .14, {}, 6), [[0, .3, 0], [.035, .29, .02], [-.035, .29, .02], [.0, .29, -.035]], t(.95)), many(cyl(.045, .045, .26, {}, 18), [[-.15, .03, .04], [.06, .03, -.15]], t(.75))), D[0], .05, D[1]),
      at(box(.3, .2, .62, t(.6, 2)), .3, .05, .02), at(side(k, [[-.33, 0], [.33, 0], [.33, .03], [0, .08], [-.33, .03]], .34, t(.3)), .3, .25, .02), many(box(.012, .06, .09), times(4, i => [.452, .13, -.18 + i * .135]), t(.12)), tube([[D[0] + .05, .36, D[1] - .14], [D[0] + .22, .4, D[1] - .16], [.06, .34, .06], [.17, .2, .06]], .024, t(.8, 1), 20, 8),
      at(lattice(.13, .05, .62, 5, .009, t(.3)), .44, .05, -.46), many(box(.3, .02, .02), [[.44, .5, -.46], [.44, .6, -.46]], t(.3)), ...[-.13, .13].flatMap(d => [.5, .6].map(y => tube([[.44 + d, y, -.46], [.41 + d * .8, y - .17, -.38], [.34 + d * .6, .3, -.27]], .009, sig(k), 12, 5)))));
  },
  // The Cray-1 of 1976: a tower in the shape of the letter C, so that no wire is long, and a round bench over the power supplies.
  supercomputer: k => {
    const { group, at, box, many, mesh, T } = k, n = 12, open = 1.62, a0 = Math.PI / 4 + open / 2, step = (4 * H - open) / n, Ro = .37, Ri = .2, y0 = .05, h = 1.12, A = i => a0 + (i + .5) * step;
    /** A wedge of the ring between two radii and two angles. */
    const wedge = (r0, r1, a, b, hh, m = 3) => { const s = new T.Shape(), at2 = (r, q) => [Math.sin(q) * r, -Math.cos(q) * r]; for (let i = 0; i <= m; i++) { const p = at2(r1, a + (b - a) * i / m); i ? s.lineTo(...p) : s.moveTo(...p); } for (let i = m; i >= 0; i--) s.lineTo(...at2(r0, a + (b - a) * i / m)); return new T.ExtrudeGeometry(s, { depth: hh, bevelEnabled: false }).rotateX(-H); };
    const g = .012, each = f => times(n, i => f(A(i), i)), inner = each(a => polar(Ri - .004, a, 0).concat(a)), mats = times(9, j => .16 + j * .105);
    return k.pack(group(k.slab(1.22, y0, 1.22, .06, t(.85)), ...each((a, i) => at(mesh(wedge(Ri, Ro, a - step / 2 + g, a + step / 2 - g, h, 2), t(i % 2 ? .62 : .5, 1)), 0, y0 + .02, 0)), at(mesh(wedge(Ri + .01, Ro - .015, a0, a0 + n * step, h - .02, 26), t(.1)), 0, y0, 0), at(mesh(wedge(Ri - .01, Ro + .012, a0, a0 + n * step, .035, 26), t(.15)), 0, y0 + .02 + h, 0),
      at(mesh(wedge(Ro + .02, .57, a0, a0 + n * step, .2, 26), t(.25)), 0, y0, 0), ...each(a => at(mesh(wedge(Ro + .02, .585, a - step / 2 + g, a + step / 2 - g, .055, 3), t(.2)), 0, y0 + .2, 0)),
      many(box(.075, .07, .02), inner.flatMap(([x, , z, a], i) => mats.map((y, j) => [x, y + (i % 2) * .02, z, a])), t(.35, 3)), many(box(.06, .012, .034), inner.flatMap(([x, , z, a], i) => mats.map((y, j) => [x, y + .03 + (i % 2) * .02, z, a])), t(.9)), many(box(.02, .02, .042), inner.flatMap(([x, , z, a], i) => mats.filter((_, j) => (i * 5 + j * 3) % 7 === 0).map(y => [x, y + .02, z, a])), sig(k)),
      ...times(5, i => { const q = a0 + (1.2 + i * 2.2) * step, y = .3 + i * .17; return k.tube([polar(Ri - .02, q, y), polar(.09, q + .5, y - .05), polar(.1, q + 1.6, y - .04), polar(Ri - .02, q + 2.2, y + .03)], .009, sig(k), 18, 5); })));
  },
};
