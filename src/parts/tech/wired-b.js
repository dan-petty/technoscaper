// Wired, second half: from the shared yellow cable to light that travels in air. Front towards +z.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), sum = (a, b, t = 1) => a.map((v, i) => v + b[i] * t);
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .9, accent }), glass = (k, tone = .6) => ({ kind: k.KIND.glass, tone }), land = (k, tone = .4) => ({ kind: k.KIND.ground, tone }), floor = k => ({ kind: k.KIND.water, tone: .5 });
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint, seg = 3) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, -d / 2), hint);
/** Outline [[z, y], ...] extruded along x. */
const side = (k, pts, w, hint) => k.turn(k.extrude(pts, w, hint), 0, -H);
/** Outline [[x, z], ...] seen from above, h high, on y = 0. */
const flat = (k, pts, h, hint) => { const m = k.extrude(pts.map(([x, z]) => [x, -z]), h, hint); m.geometry.translate(0, 0, h / 2).rotateX(-H); return m; };
/** Turn the +y axis of an object towards d and move it to p. */
const aim = (k, o, p, d) => { const g = k.group(o); g.quaternion.setFromUnitVectors(new k.T.Vector3(0, 1, 0), new k.T.Vector3(...d).normalize()); return k.at(g, ...p); };
/** Cylinder or cone from a to b. */
const rod = (k, a, b, r, hint, r2 = r, seg = 20) => aim(k, k.cyl(r, r2, Math.hypot(...sum(b, a, -1)), hint, seg), a, sum(b, a, -1));
/** Two or more wires twisted about the line from y = 0 to y = h. hints: one for each wire. R(t) and mid(t) shape the bundle. */
const twist = (k, h, turns, r, hints, R = () => r, mid = () => [0, 0]) => hints.map((hint, j) => k.tube(times(turns * 6 + 1, i => { const t = i / (turns * 6), a = t * turns * 4 * H + j * 4 * H / hints.length, [x, z] = mid(t); return [x + Math.cos(a) * R(t), t * h, z + Math.sin(a) * R(t)]; }), r, hint, Math.round(turns * 9), 5));
/** A cable end along +y, stripped in steps. layers: [radius, length, hint, wires?]: a layer with wires is a ring of round wires. */
const strip = (k, layers, seg = 24) => { let y = 0; return k.group(layers.map(([r, l, hint, n]) => { const w = n && r * Math.sin(2 * H / n) / (1 + Math.sin(2 * H / n)), g = n ? k.many(k.cyl(w, w, l + .02, {}, 7), times(n, i => [Math.cos(i * 4 * H / n) * (r - w), y - .02, Math.sin(i * 4 * H / n) * (r - w)]), hint) : k.at(k.cyl(r, r, l + .02, hint, seg), 0, y - .02, 0); y += l; return g; })); };

export default {
  // The clamp is the vampire tap: its spike goes through the jacket at a black ring while the network runs.
  ethernet: k => {
    const { group, at, box, cyl, bar, tube, many } = k, Y = .98, q = -.44, yellow = { accent: 1, tone: .9 }, X = -.02, wall = { tone: .4 }, rail = { tone: .8 }, B = (x0, x1, r, hint) => rod(k, [x0, Y, q], [x1, Y, q], r, hint), ringX = x => B(x - .02, x + .02, .068, { tone: .02 }), ringZ = z => rod(k, [q, Y, z - .02], [q, Y, z + .02], .068, { tone: .02 });
    return k.pack(group(box(1.12, .03, 1.12, { tone: .7 }), at(box(1.12, .78, .05, wall), 0, .03, -.53), at(box(.05, .78, 1.07, wall), -.53, .03, .025), at(box(1.12, .04, .07, rail), 0, .8, -.53), at(box(.07, .04, 1.07, rail), -.53, .8, .025),
      tube([[q, Y, .57], [q, Y, .2], [q, Y, -.12], [q + .1, Y, q + .1], [q + .32, Y, q], [.1, Y, q], [.32, Y, q]], .06, yellow, 40, 14), B(.32, .4, .048, { tone: .3 }), B(.4, .5, .038, { tone: .95 }), B(.5, .6, .018, sig(k)), rod(k, [q, Y, .56], [q, Y, .6], .075, { tone: .95 }), ringZ(.42), ringZ(.18), ringZ(-.06), ringX(X), ringX(.22),
      ...[[-.5, .3], [-.5, -.06], [.12, -.5]].map(([x, z]) => at(box(.05, .13, .05, rail), x, .82, z)),
      at(group(at(box(.24, .2, .2, { tone: .9 }), 0, -.27, .02), ...[-.09, .09].map(z => at(box(.1, .21, .04, { tone: .5 }), 0, -.09, z)), at(box(.1, .045, .22, { tone: .5 }), 0, .12, 0), at(cyl(.02, .02, .2, { tone: .95 }, 8), 0, .08, 0), bar([-.07, .28, 0], [.07, .28, 0], .02, { tone: .2 }), at(box(.04, .04, .02, sig(k)), .06, -.14, .115)), X, Y, q),
      tube([[X, Y - .26, q + .04], [X, .62, q + .06], [X - .1, .42, -.32], [X - .22, .2, -.2], [X - .22, .1, -.06], [X - .08, .09, 0]], .032, { tone: .15 }, 24, 8),
      at(group(box(.58, .13, .44, { tone: .85 }), at(box(.46, .03, .34, { tone: .3 }), 0, .13, -.02), at(box(.44, .36, .22, { tone: .85 }), 0, .16, .04), at(box(.32, .3, .16, { tone: .5 }), 0, .19, -.13), at(box(.34, .26, .02, { kind: k.KIND.screen, tone: .4 }), 0, .21, .145), at(box(.2, .025, .02, { tone: .1 }), .12, .07, .215)), .18, .03, .08), at(box(.48, .035, .15, { tone: .85 }), .14, .03, .44), many(box(.052, .02, .035), times(14, i => [-.055 + i % 7 * .065, .06, .41 + (i / 7 | 0) * .05]), { tone: .3 })));
  },
  // 2B + D: two wide lanes for speech and data, and between them the narrow lane that only rings the bell. All go into one thin pair.
  isdn: k => {
    const { group, at, box, cyl, ball, many, tube, turn, extrude } = k, X = .32, z = -.2, phone = extrude([[-.27, 0], [-.12, 0], [-.1, .06], [.1, .06], [.12, 0], [.27, 0], [.27, .08], [.18, .15], [-.18, .15], [-.27, .08]], .13, { tone: .12 });
    return k.pack(group(box(1.14, .04, 1.14, { tone: .35 }), at(plate(k, 1.06, .62, .3, .07, { tone: .97 }), 0, .04, z - .15),
      ...[-X, X].flatMap(x => [at(box(.38, .035, .77, { tone: .85 }), x, .04, .185), at(box(.36, .26, .03, { tone: .02 }), x, .04, z), at(box(.18, .1, .03, { tone: .02 }), x, .3, z)]), at(box(.11, .05, .77, sig(k)), 0, .04, .185), at(box(.11, .2, .03, { tone: .02 }), 0, .04, z), at(box(.07, .07, .04, sig(k, 2)), 0, .5, z),
      at(turn(phone, 0, H), -X, .075, .24), many(box(.27, .16, .13), times(3, i => [X, .075, .46 - i * .2]), { tone: .5 }), many(box(.21, .02, .07), times(3, i => [X, .235, .46 - i * .2]), { tone: .98 }),
      at(group(cyl(.125, .08, .12, { tone: .95 }, 20), at(ball(.08, { tone: .95 }, 16), 0, .12, 0), at(cyl(.024, .024, .06, { tone: .1 }, 10), 0, .19, 0)), 0, .09, .36),
      ...[0, 1].map(j => tube(times(49, i => { const u = i / 48, a = i * .62 + j * 2 * H, w = Math.max(0, u - .35) / .65; return [w * w * .56 + Math.cos(a) * .034 * (1 - w * .6), .64 + .4 * Math.sin(Math.min(1, u * 1.15) * H) + Math.sin(a) * .03 * w, z - .15 + Math.sin(a) * .034]; }), .03, { tone: j ? .95 : .08 }, 90, 7))));
  },
  // No shark fault was found since 2007, so this one only looks.
  'submarine-fiber-cable': k => {
    const { group, at, box, ball, many, tube, turn, extrude, revolve } = k, sea = { tone: .15 }, y = .23, z = -.08, E = [.45, .27, .2], d = [-.2, .4, .9], u = new k.T.Vector3(...d).normalize().toArray(), top = sum(E, u, .4);
    const body = turn(revolve([[0, -.4], [.028, -.38], [.075, -.2], [.1, 0], [.098, .12], [.075, .26], [.035, .36], [0, .385]], { crease: -1 }, { tone: .7 }, 16), 0, 0, -H), fin = (pts, w = .024) => extrude(pts, w, { tone: .7 });
    const shark = group(body, fin([[-.02, .08], [.1, .08], [.0, .25], [-.05, .24]]), fin([[-.4, .02], [-.52, .2], [-.46, .19], [-.35, .03], [-.42, -.12], [-.46, -.12]]), fin([[-.24, -.05], [-.16, -.06], [-.25, -.13]]), ...[-1, 1].map(s => at(turn(fin([[-.02, 0], [.1, 0], [-.05, .22], [-.09, .21]]), s * 2.05, 0, 0), .08, -.03, s * .06)), ...[-1, 1].map(s => at(ball(.016, { tone: 0 }, 8), .27, .025, s * .062)), ...[.13, .165, .2].map(x => at(box(.012, .07, .19, { tone: .2 }), x, -.03, 0)));
    return k.pack(group(box(1.14, .08, 1.1, floor(k)), many(ball(.07, {}, 8), [[-.42, .08, .36, 0, 1, .7], [-.28, .08, .44, 1, .6, .5], [.5, .08, -.44, 0, .7, .6], [-.12, .08, .3, 0, .5, .4]], { tone: .75 }),
      rod(k, [-.59, y, z], [-.4, y, z], .052, sea), tube([[.24, y, z], [.38, y - .01, z + .01], [.5, y - .03, z + .09], [.51, y - .02, z + .2], E], .052, sea, 30, 14), rod(k, [-.38, y, z], [.18, y, z], .13, { tone: .85 }, .13, 28), ...[[-.38, -.54], [.18, .34]].map(([a, b]) => rod(k, [a, y, z], [b, y, z], .118, { tone: .35 }, .06)), ...[-.35, -.1, .15].map(x => rod(k, [x - .012, y, z], [x + .012, y, z], .14, { tone: .3 }, .14, 28)),
      aim(k, strip(k, [[.055, .03, sea], [.052, .14, { tone: .95 }, 9], [.032, .13, { accent: 3, tone: .6 }], [.02, .04, { tone: .95 }]]), E, d), ...times(5, i => { const a = i * 4 * H / 5, o = [Math.cos(a), Math.sin(a) * .8, -Math.sin(a) * .4], p = (t, r) => sum(sum(top, u, t), o, r); return tube([p(-.07, .008), p(.02, .02), p(.1, .06)], .013, sig(k), 6, 5); }),
      at(turn(shark, 0, .1, -.2), -.08, .84, -.06)));
  },
  // One cable in, two out. The ship above holds it on a rope.
  'branching-unit': k => {
    const { group, at, box, cyl, ball, bar, turn } = k, y = .24, C = [-.02, y, .1], leg = (a, r, l, end, bands) => { const d = [Math.cos(a), 0, -Math.sin(a)], p = t => sum(C, d, t); return group(rod(k, C, p(l), r, { tone: .85 }, r, 24), ...bands.map(b => rod(k, p(b), p(b + .035), r + .014, { tone: .35 }, r + .014, 24)), rod(k, p(l), p(l + .16), r * .92, { tone: .3 }, .045), rod(k, p(l + .1), p(end), .038, { tone: .1 }, .038, 12)); };
    const hull = flat(k, [[-.27, -.075], [.14, -.075], [.24, -.03], [.27, 0], [.24, .03], [.14, .075], [-.27, .075]], .1, { tone: .25 });
    return k.pack(group(box(1.16, .08, 1.1, floor(k)), leg(2 * H, .14, .3, .53, [.1, .22]), leg(.5, .1, .33, .66, [.15, .26]), leg(-.5, .1, .33, .66, [.15, .26]), at(ball(.155, { tone: .85 }, 24), ...C), at(cyl(.06, .05, .04, { tone: .3 }, 16), C[0], y + .14, C[2]),
      at(group(at(box(.64, .07, .56, { kind: k.KIND.water, tone: .5 }), 0, 0, 0), at(group(hull, at(box(.4, .02, .12, { tone: .8 }), -.05, .1, 0), at(box(.13, .12, .12, { tone: .95 }), -.12, .12, 0), at(box(.06, .06, .13, { tone: .1 }), -.09, .19, 0), at(cyl(.025, .025, .1, { accent: 1, tone: .5 }, 10), -.17, .24, 0), at(turn(cyl(.045, .045, .06, { tone: .4 }, 14), H), .05, .165, -.03), ...[-.04, .04].map(z => bar([.16, .1, z], [.32, .24, 0], .014, { tone: .95 }))), .03, .06, .08)), -.26, 1.02, 0),
      bar([C[0], y + .15, C[2]], [.09, 1.32, .08], .014, sig(k))));
  },
  // Eight wires in four pairs, and the clip that always breaks.
  'twisted-pair-ethernet': k => {
    const { group, at, box, cyl, many, tube } = k, blue = { tone: .3 }, W = [{ accent: 1, tone: .5 }, { accent: 2, tone: .3 }, { accent: 3, tone: .8 }, { tone: .15 }], w = { tone: .95 }, P = glass(k, .95), z = -.24, y0 = .32, X = i => (i - 3.5) * .052;
    return k.pack(group(box(1.1, .03, 1.06, { tone: .6 }), at(cyl(.1, .1, y0 - .03, blue, 20), 0, .03, z), ...W.map((c, i) => at(group(twist(k, .46, 2.5, .024, [c, w], t => .023 + .004 * t, t => [(X(i * 2) + .026) * (.4 + .5 * Math.sin(t * H)), 0])), 0, y0 - .01, z)),
      at(group(at(box(.48, .56, .26, P), 0, 0, -.03), many(box(.034, .34, .03), times(8, i => [X(i), .0, .095]), w), ...W.map((c, i) => at(box(.034, .34, .012, c), X(i * 2), 0, .112)), many(box(.03, .17, .03), times(8, i => [X(i), .37, .1]), { accent: 3, tone: .8 }), side(k, [[-.16, .53], [-.2, .53], [-.42, .1], [-.38, .08], [-.16, .42]], .22, P)), 0, .75, z),
      at(group(box(1.04, .19, .4, { tone: .25 }), at(box(.96, .14, .01, { tone: .75 }), 0, .03, .21), many(box(.085, .08, .02), times(8, i => [-.413 + i * .118, .04, .21]), { tone: .02 }), many(box(.03, .025, .02), times(8, i => [-.413 + i * .118, .135, .21]), sig(k, 2)), many(box(.07, .06, .06), [0, 2, 3, 5, 7].map(i => [-.413 + i * .118, .05, .22]), w), ...[0, 2, 3, 5, 7].map(i => { const x = -.413 + i * .118; return tube([[x, .08, .26], [x * 1.05, .07, .33], [x * 1.12, .025, .38], [x * 1.18, .02, .46]], .022, blue, 8, 6); })), 0, .03, .1)));
  },
  // A small pulse goes into the coil and a tall one comes out. The gold box with pins is the pump laser.
  'erbium-amplifier': k => {
    const { group, at, box, tube, many } = k, { T } = k, R = .36, y = .56, red = sig(k, 1), green = { accent: 2, tone: .3 }, loop = new T.TorusGeometry(R, .024, 6, 44), pulse = (h, w) => k.extrude([...times(17, i => { const x = (i / 8 - 1) * w; return [x, h * Math.exp(-4 * (x / w) ** 2) - h * .018]; }), [w, -.02], [-w, -.02]], .05, red);
    return k.pack(group(box(1.16, .05, .92, { tone: .25 }), many(loop, times(7, i => [0, y + (i % 2) * .012, -.17 + i * .045]), green), ...[-1, 1].map(s => at(box(.05, .2, .4, { tone: .7 }), s * .16, .05, -.035)), at(box(.44, .1, .36, { tone: .7 }), 0, .05, -.035), many(box(.05, .1, .34), [[-R, y - .05, -.035], [R, y - .05, -.035]], { tone: .15 }), at(box(.1, .05, .34, { tone: .15 }), 0, y + R - .025, -.035),
      tube([[-.58, .14, .16], [-.36, .14, .16], [-.2, .15, .12], [0, y - R, .08]], .016, red, 16, 6), tube([[0, y - R, .1], [.2, .16, .14], [.36, .14, .16], [.58, .14, .16]], .02, red, 16, 6), at(pulse(.13, .1), -.44, .16, .16), at(pulse(.62, .17), .4, .16, .16),
      at(group(at(box(.36, .03, .2, { tone: .5 }), 0, 0, 0), at(box(.28, .1, .16, { accent: 3, tone: .8 }), 0, .03, 0), many(box(.02, .012, .3), times(7, i => [-.105 + i * .035, .06, 0]), { tone: .95 }), k.cyl(.024, .024, .145, sig(k, 2), 8)), -.12, .05, .3), tube([[.02, .13, .3], [.14, .13, .3], [.2, .16, .24], [.17, .24, .14], [.12, y - R + .03, .1]], .016, green, 16, 6)));
  },
  // Each card has its color. Between the two prisms all of them share one thread.
  'wavelength-division-multiplexing': k => {
    const { group, at, box, bar, extrude } = k, C = [sig(k, 1), sig(k), { accent: 3, tone: .8 }, { accent: 2, tone: .3 }, glass(k, .95), { kind: k.KIND.water, tone: .5 }], Y = i => 1.14 - i * .184, m = .68, z = .26;
    const rack = s => group(at(box(.28, 1.26, .36, { tone: .15 }), s * .45, .04, -.23), ...C.map((c, i) => group(at(box(.24, .15, .03, { tone: .8 }), s * .45, Y(i) - .075, -.04), rod(k, [s * .5, Y(i), -.03], [s * .5, Y(i), z - .05], .035, { tone: .3 }, .035, 12), rod(k, [s * .5, Y(i), z - .06], [s * .5, Y(i), z + .05], .06, c, .06, 14), bar([s * .5, Y(i), z], [s * .25, m + (2.5 - i) * .026, z], .025, c, 8))));
    return k.pack(group(box(1.18, .04, .94, { tone: .6 }), rack(-1), rack(1), ...[-1, 1].map(s => group(at(extrude([[-.13, -.13], [.13, -.13], [0, .13]], .2, glass(k, .8)), s * .22, m, z), at(box(.05, m - .2, .05, { tone: .3 }), s * .22, .04, z), at(box(.26, .03, .22, { tone: .3 }), s * .22, m - .16, z))), bar([-.18, m, z], [.18, m, z], .036, { tone: .98 }, 12)));
  },
  // The houses share one cable, so each pushes its own block into it when the modem's clock says so.
  docsis: k => {
    const { group, at, box, cyl, bar, tube, many, extrude } = k, y = .74, z = -.12, C = [{ accent: 1, tone: .4 }, { accent: 3, tone: .6 }, { accent: 2, tone: .3 }], X = [-.1, .19, .48], wire = { tone: .12 }, roof = c => extrude([[-.135, -.02], [.135, -.02], [0, .13]], .27, c);
    return k.pack(group(box(1.18, .05, 1.0, land(k, .5)), at(group(plate(k, .2, .92, .56, .05, { tone: .15 }), at(box(.24, .03, .6, { tone: .3 }), 0, 0, 0), many(box(.02, .5, .03), times(6, i => [.095, .32, -.2 + i * .075]), { tone: .35 }), many(box(.05, .03, .02), times(5, i => [0, .42 + i * .085, .28]), sig(k, 2)), at(box(.09, .02, .02, { tone: .9 }), 0, .22, .28)), -.44, .05, .04),
      rod(k, [-.34, .37, .1], [-.31, .37, .1], .1, { tone: .6 }), rod(k, [-.32, .37, .1], [-.23, .37, .1], .075, { tone: .95 }, .075, 6), rod(k, [-.24, .37, .1], [-.18, .37, .1], .05, { tone: .7 }), tube([[-.2, .37, .1], [-.13, .37, .08], [-.08, .43, -.02], [-.09, .57, z], [-.07, .7, z], [0, y, z], [.14, y, z]], .034, wire, 30, 8), rod(k, [.1, y, z], [.6, y, z], .034, wire, .034, 8),
      ...[.0, .56].map(x => group(at(cyl(.024, .02, .78, { tone: .5 }, 8), x, .05, z - .06), at(box(.03, .03, .16, { tone: .5 }), x, y - .06, z))), ...C.map((c, i) => group(at(box(.11, .13, .13, c), [.13, .29, .45][i], y - .065, z),
        at(group(box(.2, .15, .22, { tone: .95 }), at(roof(c), 0, .15, 0), at(box(.055, .1, .02, { tone: .2 }), .04, 0, .11), at(box(.05, .05, .02, sig(k)), -.045, .06, .11)), X[i], .05, .3), bar([X[i], .32, .22], [X[i] + .03, y, z], .012, wire, 5)))));
  },
  // The module is the hero: eight lanes of light leave one port.
  'fiber-ethernet': k => {
    const { group, at, box, bar, tube, many, turn } = k, yellow = { accent: 3, tone: .8 }, f = -.12, hx = .27, M = times(10, i => [-.49 + i % 5 * .108, i < 5 ? .37 : .19]), L = times(8, i => hx - .196 + i * .056);
    return k.pack(group(box(1.16, .03, 1.14, { tone: .7 }), at(box(1.16, .5, .44, { tone: .22 }), 0, .03, f - .22), at(box(1.12, .44, .01, { tone: .55 }), 0, .06, f), many(box(.09, .01, .26), times(8, i => [-.47 + i * .134, .53, f - .23]), { tone: .05 }), many(box(.074, .085, .02), M.map(([x, y]) => [x, y, f]), { tone: .05 }), many(box(.054, .055, .1), M.map(([x, y]) => [x, y + .012, f + .03]), { tone: .97 }), many(box(.024, .02, .02), M.map(([x, y]) => [x, y + .096, f + .004]), sig(k, 2)),
      ...M.map(([x, y], i) => { const z = f + .16 + (i < 5 ? .18 : 0) + i % 5 * .036; return tube([[x, y + .04, f + .07], [x, y + .035, f + .1], [x, (y + .05) / 2, z], [x - .01, .08, z + .01], [x - .06, .05, z + .015], [-.58, .05, z + .015]], .0135, yellow, 22, 5); }),
      at(box(.56, .41, .03, { tone: .03 }), hx, .06, f), at(group(box(.48, .24, .34, { tone: .96 }), many(box(.026, .08, .3), times(8, i => [-.21 + i * .06, .24, 0]), { tone: .55 }), at(box(.45, .16, .02, { tone: .05 }), 0, .04, .17), at(box(.5, .04, .06, { accent: 1, tone: .5 }), 0, .24, .17)), hx, .07, f + .15),
      ...L.map(x => bar([x, .16, f + .31], [x, .16, .57], .02, sig(k), 8))));
  },
  // The comb of ADSL: a small voice, a few tones up, many tones down, and a gap where the old television disturbs the line.
  dsl: k => {
    const { group, at, box, cyl, bar, many, tube, turn } = k, z = .26, x0 = -.32, B = times(19, i => [x0 + i * .049, i < 4 ? .17 + .04 * i : i > 11 && i < 15 ? 0 : [.4, .52, .56, .5, .55, .47, .5, .42, 0, 0, 0, .3, .33, .22, .14][i - 4]]).filter(b => b[1]), col = (l, h) => many(box(.031, 1, .08), l.map(([x, y]) => [x, .05, z, 0, 1, y, 1]), h);
    return k.pack(group(box(1.18, .05, 1.1, land(k, .5)), at(box(1.0, .012, .16, { tone: .15 }), .02, .05, z), col(B.slice(0, 4), { accent: 2, tone: .3 }), col(B.slice(4), sig(k)), tube(times(17, i => [-.54 + i * .0105, .12 + .055 * Math.sin(i * H / 2), z]), .018, { tone: .98 }, 32, 6),
      at(turn(group(twist(k, 1.16, 6, .026, [{ tone: .25 }, { tone: .75 }])), 0, 0, H), .58, .105, .46),
      at(group(box(.58, .05, .32, { tone: .3 }), at(box(.54, .78, .28, { tone: .75 }), 0, .05, 0), at(box(.6, .05, .34, { tone: .55 }), 0, .83, 0), at(box(.012, .72, .01, { tone: .1 }), 0, .08, .14), many(box(.17, .016, .01), times(8, i => [i % 2 ? .13 : -.13, .65 + (i >> 1) * .035, .14]), { tone: .2 }), at(box(.03, .1, .03, { tone: .15 }), .05, .4, .145)), -.26, .05, -.32),
      at(group(...[-.13, .13].flatMap(x => [-.08, .08].map(q => at(box(.03, .3, .03, { tone: .3 }), x, 0, q))), at(box(.38, .3, .26, { tone: .3 }), 0, .3, 0), at(box(.24, .22, .02, { kind: k.KIND.screen, tone: .4 }), -.05, .34, .13), many(cyl(.02, .02, .02, {}, 8), [[.13, .5, .13], [.13, .42, .13]], { tone: .9 }), ...[-1, 1].map(s => bar([0, .6, 0], [s * .16, .84, 0], .012, { tone: .8 }))), .32, .05, -.3)));
  },
  // A fat tree: the links get thicker, not thinner, towards the one switch at the top.
  infiniband: k => {
    const { group, at, box, many, tube } = k, X = [-.45, -.15, .15, .45], z = .3, cable = { tone: .6 };
    return k.pack(group(box(1.18, .03, 1.1, { tone: .75 }), at(box(.96, .82, .3, { tone: .1 }), 0, .03, -.36), at(box(1.04, .44, .36, { tone: .3 }), 0, .85, -.36), at(box(.98, .36, .01, { tone: .75 }), 0, .89, -.18), many(box(.05, .05, .012), times(24, i => [-.42 + (i % 12) * .0764, 1.12 + (i / 12 | 0) * .07, -.18]), { tone: .1 }), many(box(.025, .025, .02), times(12, i => [-.42 + i * .0764, .91, -.18]), sig(k, 2)),
      ...X.map(x => group(at(box(.25, .48, .4, { tone: .1 }), x, .03, z), at(box(.21, .4, .01, { tone: .3 }), x, .06, z + .2), many(box(.2, .035, .02), times(6, i => [x, .08 + i * .063, z + .2]), { tone: .12 }), many(box(.02, .02, .03), times(6, i => [x - .07, .087 + i * .063, z + .2]), sig(k)), at(box(.27, .08, .42, { tone: .9 }), x, .51, z),
        ...[0, 1, 2].map(i => tube([[x + .075 - i * .035, .1 + i * .13, z + .215], [x + .075 - i * .035, .12 + i * .13, z + .25], [x + .08 - i * .035, .4, z + .25], [x + .08 - i * .035, .55, z + .21]], .012, cable, 12, 5)),
        ...[-1, 0, 1].map(i => tube([[x + i * .06, .56, z], [x + i * .058, .74, z - .02], [x * .92 + i * .055, .92, z - .14], [x * .86 + i * .052, 1.0, z - .36], [x * .86 + i * .052, 1.0, -.2]], .033, cable, 16, 8))))));
  },
  // The stem is one fiber. The clear block has no plug and no lamp, and makes 32 of it.
  'passive-optical-network': k => {
    const { group, at, box, many, tube, extrude, turn } = k, o = -.5, S = [o + .04, .98, o + .04], P = [[.42, 5], [.62, 7], [.82, 9], [1.02, 11]].flatMap(([r, n]) => times(n, i => { const a = (.04 + .92 * i / (n - 1)) * H; return [o + r * Math.cos(a), o + r * Math.sin(a), a]; }));
    const disc = [[-.58, -.58], ...times(17, i => { const a = i * H / 16; return [-.58 + 1.17 * Math.cos(a), -.58 + 1.17 * Math.sin(a)]; })];
    return k.pack(group(flat(k, disc, .05, land(k, .5)), many(box(.09, .075, .09), P.map(([x, z]) => [x, .05, z]), { tone: .95 }), many(extrude([[-.06, 0], [.06, 0], [0, .055]], .1, {}), P.map(([x, z], i) => [x, .125, z, i % 2 ? H : 0]), { accent: 1, tone: .5 }),
      k.cyl(.034, .034, 1, sig(k), 10).translateX(S[0]).translateZ(S[2]), at(turn(box(.3, .13, .17, glass(k, .95)), 0, H / 2), S[0], S[1], S[2]), ...P.map(([x, z], i) => { const c = (i + .5) / 32 * H, b = [S[0] + .09 * Math.cos(c), 1.045, S[2] + .09 * Math.sin(c)]; return tube([b, [b[0] + (x - b[0]) * .45, 1.0 - .03 * (i % 3), b[2] + (z - b[2]) * .45], [b[0] + (x - b[0]) * .85, .56, b[2] + (z - b[2]) * .85], [x, .17, z]], .0125, sig(k), 10, 4); })));
  },
  // The light turns like a corkscrew. The chip behind sorts its strength and phase into 16 points.
  'coherent-optics': k => {
    const { group, at, box, bar, many, helix, turn } = k, c = .9, y = .74, z = -.3, d = .19, D = i => [(i % 4 - 1.5) * d, y + ((i >> 2) - 1.5) * d], pins = times(9, i => (i - 4) * .09), fuzz = times(64, i => { const [x, h] = D(i % 16), a = i * 2.4 + (i >> 4) * .9, q = .055 + (i * 7 % 4) * .006; return [x + Math.cos(a) * q, h + Math.sin(a) * q, z + .058]; }), dot = k.cyl(.043, .043, .03, {}, 14).geometry.rotateX(H);
    return k.pack(group(box(1.16, .04, 1.0, { tone: .25 }), at(plate(k, c, c, .1, .03, { tone: .55 }), 0, y - c / 2, z), at(box(.78, .78, .02, { tone: .08 }), 0, y - .39, z + .045), ...[[.76, .014], [.014, .76]].map(([w, h]) => at(box(w, h, .01, { tone: .6 }), 0, y - h / 2, z + .058)), many(dot, times(16, i => [...D(i), z + .05]), sig(k)), many(box(.013, .013, .012), fuzz, { tone: .95 }),
      ...[-1, 1].flatMap(s => [many(box(.045, .1, .035), pins.map(x => [x, y + s * (c / 2 + .04) - .05, z]), { tone: .95 }), many(box(.1, .045, .035), pins.map(h => [s * (c / 2 + .04), y + h - .02, z]), { tone: .95 })]),
      at(group(box(.38, .17, .3, { tone: .9 }), many(box(.32, .035, .02), times(6, i => [0, .17, -.11 + i * .044]), { tone: .55 }), at(box(.02, .11, .11, { tone: .05 }), -.19, .1, 0), at(box(.14, .02, .24, { accent: 1, tone: .8 }), .25, .06, 0)), .24, .1, .28), at(box(.36, .06, .28, { tone: .5 }), .24, .04, .28), bar([.24, .12, .14], [.24, .3, z], .035, { tone: .5 }, 8),
      at(turn(helix(.14, .165, 3.5, .03, sig(k)), 0, 0, -H), -.58, .27, .28), bar([-.6, .27, .28], [.08, .27, .28], .014, { tone: .95 }, 6)));
  },
  // Twelve pairs in one cable. A few pump lasers on a shared bar feed all of them.
  'sdm-submarine-cable': k => {
    const { group, at, box, cyl, bar, tube, turn, many } = k, y = .4, F = times(24, i => (i - 11.5) * .044 + (i % 2 ? -.007 : .007)), bx = .4, ang = i => i * 2 * H * 7 / 12, p = i => { const R = .035 + .075 * Math.sqrt(i / 23); return [Math.cos(ang(i)) * R, Math.sin(ang(i)) * R]; };
    const S = times(24, i => i).sort((a, b) => p(a)[0] - p(b)[0]);
    return k.pack(group(box(1.16, .08, 1.14, floor(k)), at(turn(strip(k, [[.32, .17, { tone: .1 }], [.27, .12, { tone: .95 }, 22], [.19, .1, { accent: 3, tone: .6 }], [.14, .04, { tone: .1 }]], 40), 0, 0, -H), -.58, y, 0), at(box(.12, .2, .5, { tone: .5 }), -.5, .06, 0),
      ...S.map((f, i) => { const [z, h] = p(f); return tube([[-.2, y + h, z], [-.12, y + h, z], [.1, y + h * .3, F[i]], [.22, y, F[i]], [.58, y, F[i]]], .0135, sig(k), 18, 5); }),
      at(box(.09, .09, 1.12, glass(k, .95)), bx, y - .045, 0), many(box(.08, y - .1, .06), [-.52, .52].map(z => [bx, .06, z]), { tone: .5 }), ...[-.39, -.13, .13, .39].map(z => group(at(box(.13, .09, .16, { tone: .9 }), bx, y + .1, z), at(box(.07, .04, .09, { accent: 1, tone: .8 }), bx, y + .19, z), bar([bx, y + .04, z], [bx, y + .11, z], .035, { accent: 1, tone: .8 }, 8)))));
  },
  // The face of the glass thread: six bubbles hold the beam in the air. It is ahead of the pulse in the solid fiber at its side.
  'hollow-core-fiber': k => {
    const { group, at, extrude, turn, washer } = k, c = -.12, y = .55, R = .45, r = .355, z0 = -.42, z1 = .2, G = glass(k, .95), D = H / 90, disc = (q, a, b, x, h, hint, seg = 40) => rod(k, [x, h, a], [x, h, b], q, hint, q, seg), along = (o, z) => at(turn(o, H), 0, 0, z);
    const bubble = i => { const a = (i + .5) * 60 * D; return at(group(along(washer(.112, .09, z1 - z0 - .05, { tone: .97 }, 28), z0 + .03), at(group(along(washer(.05, .036, z1 - z0 - .05, { tone: .97 }, 18), z0 + .03)), Math.cos(a) * .038, Math.sin(a) * .038)), Math.cos(a) * .24, Math.sin(a) * .24); };
    return k.pack(group(at(extrude([[-.58, 0], [.58, 0], [.58, .22], [.53, .22], [.44, .13], [.35, .22], [c + .33, .24], [c + .13, .08], [c - .13, .08], [c - .33, .24], [-.58, .24]], .72, { tone: .3 }), 0, 0, -.12),
      at(group(along(washer(R, r, z1 - z0, G, 56), z0), ...times(6, bubble)), c, y, 0), disc(r + .01, z0 + .02, z0 + .05, c, y, { tone: 0 }), disc(.045, z0 + .06, .48, c, y, sig(k), 14), at(k.ball(.09, sig(k), 18), c, y, .49),
      disc(.1, z0, .3, .44, .27, G, 24), disc(.03, .29, .36, .44, .27, { tone: .95 }, 12), disc(.11, -.26, -.1, .44, .27, sig(k), 24)));
  },
};
