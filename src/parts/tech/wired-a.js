// Wired, first half: from towers with wooden arms to the first light in glass.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 }), glass = (k, tone = .3) => ({ kind: k.KIND.glass, tone }), land = (k, tone = .6) => ({ kind: k.KIND.ground, tone }), soil = (k, tone = .5) => ({ kind: k.KIND.cut, tone }), sea = k => ({ kind: k.KIND.water, tone: .5 });
/** Cylinder along x or z, centred on the origin. */
const rodX = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateZ(-H); return m; };
const rodZ = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** n wires that wind around a path: armor, twisted pairs, cable around a whale. */
const strands = (k, pts, R, r, turns, n, hint, seg = 40, sides = 5) => {
  const c = new k.T.CatmullRomCurve3(pts.map(p => new k.T.Vector3(...p)), false, 'centripetal'), f = c.computeFrenetFrames(seg), P = c.getSpacedPoints(seg), R0 = typeof R === 'function' ? R : () => R;
  return times(n, i => k.tube(P.map((p, j) => { const a = (i / n + turns * j / seg) * Math.PI * 2; return p.clone().addScaledVector(f.normals[j], Math.cos(a) * R0(j / seg)).addScaledVector(f.binormals[j], Math.sin(a) * R0(j / seg)); }), r, typeof hint === 'function' ? hint(i) : hint, seg, sides));
};
/** The same for a straight cable that stands on y: one wire, copied around the axis. */
const armor = (k, R, r, l, turns, n, hint, seg = 12, sides = 5) => k.many(k.tube(times(seg + 1, i => { const a = turns * i / seg * Math.PI * 2; return [Math.sin(a) * R, l * i / seg, Math.cos(a) * R]; }), r, {}, seg, sides), times(n, i => [0, 0, 0, i / n * Math.PI * 2]), hint);
/** Skin over cross-sections along x: [x, y, half height, half width, corner 1 round .. .4 square]. */
const loft = (k, st, hint, n = 18) => { const pos = [], idx = [], pw = (v, e) => Math.sign(v) * Math.abs(v) ** e; st.forEach(([x, y, h, w, e = 1], j) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pos.push(x, y + pw(Math.cos(a), e) * h, pw(Math.sin(a), e) * w); if (j) { const b = j * n + i, c = j * n + (i + 1) % n; idx.push(b - n, b, c - n, c - n, b, c); } } }); const g = new k.T.BufferGeometry(); g.setAttribute('position', new k.T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return k.mesh(g, hint); };

export default {
  'optical-telegraph': k => {
    const { group, at, box, cyl, bar, turn, many } = k, Q = .4, Y = 1.12, arm = (s, a) => at(turn(group(at(box(.075, .3, .035, sig(k)), 0, -.02, 0), bar([0, -.02, 0], [0, -.16, 0], .012, t(.1)), at(rodZ(k, .035, .04, t(.1), 10), 0, -.16, 0)), 0, 0, a), s * .39, 0, .04);
    return k.pack(group(cyl(.54, .5, .06, land(k, .8), 28), at(cyl(.23, .185, .46, t(.85), 12), 0, .06, 0), many(box(.07, .1, .04), [[.14, .33, .14, H / 2]], t(.15)), many(box(.11, .19, .04), [[.15, .06, .15, H / 2]], t(.15)), at(cyl(.24, .24, .035, t(.5), 12), 0, .52, 0), at(cyl(.23, .06, .13, t(.3), 12), 0, .555, 0),
      turn(group(...[-1, 1].map(s => group(bar([s * .05, .62, 0], [s * .05, 1.34, 0], .015, t(.3)), bar([s * .16, .43, 0], [s * .42, .46, 0], .036, t(.9), 12), bar([s * .42, .46, 0], [s * .45, .463, 0], .05, t(.15), 12), bar([s * .33, .45, 0], [s * .2, .3, 0], .014, t(.3)))), many(box(.1, .018, .018), times(8, i => [0, .68 + i * .085, 0]), t(.3)),
        at(turn(group(at(box(.84, .1, .035, t(.12)), 0, -.05, 0), many(box(.012, .075, .02), times(13, i => [-.36 + i * .06, -.0375, .012]), t(.7)), arm(-1, .5), arm(1, -2.1)), 0, 0, .3), 0, Y, .05), at(rodZ(k, .04, .14, t(.8), 12), 0, Y, .05)), 0, Q, 0)));
  },
  'electric-telegraph': k => {
    const { group, at, box, cyl, bar, tube, many } = k, bell = k.revolve([[0, 0], [.035, 0], [.035, .03], [.02, .045], [.028, .06], [.018, .08], [0, .08]], {}, {}, 10), P = [-.46, .46];
    const jar = (x, z) => at(group(cyl(.075, .075, .17, glass(k, .5), 16), at(cyl(.08, .08, .018, t(.95), 16), 0, .165, 0), many(cyl(.02, .02, .07, {}, 8), [[-.03, .17, 0], [.03, .17, 0]], t(.15))), x, .36, z);
    const key = group(box(.24, .04, .44, t(.25)), many(box(.035, .1, .06), [[-.055, .04, -.02], [.055, .04, -.02]], t(.95)), bar([0, .12, -.18], [0, .15, .16], .022, t(.95), 8), rodX(k, .014, .16, t(.6), 8), at(cyl(.028, .028, .06, t(.95), 10), 0, .04, .13), at(cyl(.02, .02, .05, t(.15), 10), 0, .15, .16), at(cyl(.065, .055, .03, t(.1), 18), 0, .19, .16), at(cyl(.03, .03, .05, sig(k), 10), 0, .04, -.17));
    key.children[3].position.set(0, .125, -.02); const big = group(key); big.scale.setScalar(1.3);
    return k.pack(group(at(box(1.14, .05, .62, t(.6)), 0, .31, .22), many(box(.07, .31, .07), P.flatMap(x => [-.02, .46].map(z => [x, 0, z])), t(.4)), at(box(.9, .1, .03, t(.4)), 0, .21, .46), at(big, .3, .36, .23), at(group(box(.2, .03, .24, t(.25)), many(cyl(.05, .05, .13, {}, 14), [[-.05, .03, 0], [.05, .03, 0]], t(.6)), many(cyl(.056, .056, .02, {}, 14), [-.05, .05].flatMap(x => [.03, .15].map(y => [x, y, 0])), t(.1)), at(box(.19, .025, .05, t(.95)), 0, .19, 0)), -.08, .36, .33),
      jar(-.1, .04), jar(-.28, .04), jar(-.46, .04), ...P.map(x => at(group(cyl(.035, .028, 1.4, t(.35), 10), at(box(.05, .055, .42, t(.35)), 0, 1.24, 0), many(bell, [-.16, .16].map(z => [0, 1.295, z]), t(.97))), x, 0, -.36)),
      ...[-.52, -.2].map((z, i) => tube([[-.57, 1.3, z], [-.46, 1.35, z], [-.23, 1.17, z], [0, 1.11, z], [.23, 1.17, z], [.46, 1.35, z], [.57, 1.3, z]], .013, t(.1), 28, 5)), tube([[.46, 1.34, -.18], [.49, 1, -.12], [.43, .68, -.08], [.31, .45, .01]], .015, sig(k), 20, 5)));
  },
  // A live cat was among the first loads of the New York mail tube in 1897.
  'pneumatic-post': k => {
    const { group, at, box, cyl, bar, ball, tube, turn, washer, many } = k, G = .36, brass = t(.65), fur = sig(k), P = [-.3, .2], z0 = -.2;
    const pipe = (x, top) => group(tube([[x, G, z0], [x, top - .16, z0], [x, top - .04, z0 + .04], [x, top, z0 + .15], [x, top, z0 + .24]], .1, brass, 22, 16), at(turn(washer(.135, .1, .05, t(.95), 24), H, 0, 0), x, top, z0 + .2), at(cyl(.13, .13, .04, t(.95), 24), x, G, z0));
    const cat = group(at(ball(.1, fur, 16), 0, 0, 0), at(ball(.045, t(.95), 10), 0, -.035, .072), at(ball(.016, t(.05), 8), 0, -.015, .115), ...[-1, 1].map(s => group(at(turn(cyl(.045, 0, .1, fur, 4), 0, 0, -s * .25), s * .058, .06, 0), at(ball(.021, t(.05), 8), s * .042, .025, .083), at(ball(.036, fur, 10), s * .075, -.105, -.01))));
    const capsule = group(at(rodZ(k, .125, .4, t(.85), 24), 0, 0, -.12), many(rodZ(k, .145, .06, {}, 24), [[0, 0, .03], [0, 0, -.28]], t(.15)), at(rodZ(k, .105, .02, t(.05), 20), 0, 0, .075), at(cat, 0, .02, .16));
    return k.pack(group(box(1.12, G - .04, .96, soil(k)), at(box(1.12, .04, .96, t(.8)), 0, G - .04, 0), at(rodX(k, .1, 1.14, brass, 20), 0, .16, .46), many(rodX(k, .125, .06, {}, 20), [[-.36, .16, .46], [.36, .16, .46]], t(.95)), at(box(.94, .84, .06, t(.95)), 0, G, -.38), at(box(1, .05, .12, t(.5)), 0, G + .84, -.38),
      pipe(P[0], G + .52), pipe(P[1], G + .62), at(rodZ(k, .1, .04, t(.5), 20), -.05, G + .68, -.34), at(rodZ(k, .08, .02, t(.97), 20), -.05, G + .68, -.32), bar([-.05, G + .67, -.305], [-.01, G + .73, -.305], .012, t(.1)), at(rodZ(k, .125, .03, t(.4), 24), P[0], G + .52, z0 + .27), bar([P[0] - .06, G + .52, z0 + .3], [P[0] + .13, G + .66, z0 + .3], .018, t(.1)), at(turn(cyl(.125, .125, .025, t(.4), 24), -.35, 0, 0), P[1], G + .78, z0 + .32), at(turn(capsule, 0, .75, 0), .02, G + .145, .16)));
  },
  // The copper was off-center from the start. Behind the break: the souvenir that a jeweler sold for 50 cents.
  'atlantic-cable-1858': k => {
    const { group, at, box, cyl, tube, turn, many } = k, z = .33, core = (l, r = .055) => group(cyl(r, r * .9, l * .6, t(.92), 16), at(cyl(.02, .02, l, sig(k), 8), .022, 0, .022));
    const end = (s, tilt, fray) => at(turn(group(armor(k, .088, .034, .33, s * .5, 8, t(.8), 10, 6), cyl(.085, .085, .34, t(.05), 14), at(core(.17, .062), 0, .33, 0), ...fray.map(f => at(turn(tube([[.088, -.04, 0], [.13, .03, 0], [.21, .05, .03]], .022, t(.8), 6, 6), 0, f * 6, 0), 0, .33, 0))), 0, 0, -s * (H - tilt)), s * -.575, .21, z);
    const piece = turn(group(armor(k, .078, .03, .5, 1.1, 8, t(.7), 12, 6), cyl(.074, .074, .5, t(.05), 14), many(cyl(.115, .115, .085, {}, 22), [[0, .02, 0], [0, .4, 0]], t(.97)), at(core(.13, .064), 0, .495, 0)), 0, 0, -H), tin = t(.5, 2);
    return k.pack(group(box(1.14, .1, 1.1, sea(k)), end(1, .12, [.28]), end(-1, .22, [.75]),
      at(group(box(.9, .06, .4, tin), many(box(.9, .1, .03), [[0, .05, -.185], [0, .05, .185]], tin), many(box(.03, .1, .34), [[-.435, .05, 0], [.435, .05, 0]], tin), at(box(.84, .04, .34, t(.97)), 0, .06, 0), at(piece, -.3, .2, 0), at(turn(group(box(.9, .4, .035, tin), at(box(.8, .3, .02, t(.97)), 0, .05, .016)), -.28, 0, 0), 0, .15, -.2)), 0, .1, -.24)));
  },
  // Sperm whales were found wrapped in the telegraph cables thirteen times.
  'submarine-telegraph-cable': k => {
    const { group, at, box, cyl, bar, tube, many, extrude, turn } = k, W = .52, z = -.27, hull = extrude([[-.55, 0], [-.4, .11], [-.15, .14], [.3, .14], [.42, .1], [.46, 0], [.42, -.1], [.3, -.14], [-.15, -.14], [-.4, -.11]], .16, t(.1)); hull.geometry.rotateX(-H).translate(0, .08, 0);
    const deck = hull.clone(); deck.geometry = hull.geometry.clone().scale(.97, .2, .92); deck.userData = t(.95);
    const wheel = s => at(group(rodZ(k, .19, .07, t(.9), 28), at(rodZ(k, .15, .02, t(.1), 28), 0, 0, s * .036), many(rodZ(k, .055, .02, {}, 12), [[0, 0, s * .045]], t(.9)), ...times(4, i => at(turn(at(box(.024, .28, .012, t(.9)), 0, -.14, 0), 0, 0, i * H / 2), 0, 0, s * .046))), -.08, .13, s * .175);
    const ship = group(hull, at(deck, 0, .155, 0), wheel(1), wheel(-1), at(cyl(.055, .055, .42, t(.95), 16), .08, .17, 0), at(cyl(.06, .06, .08, t(.08), 16), .08, .54, 0), ...[[-.38, .62], [-.14, .56]].map(([x, h]) => group(bar([x, .15, 0], [x, h, 0], .018, t(.15)), bar([x, h - .13, -.15], [x, h - .13, .15], .015, t(.15)))),
      at(group(rodZ(k, .1, .16, t(.5), 20), many(rodZ(k, .14, .025, {}, 24), [[0, 0, -.09], [0, 0, .09]], t(.95))), .32, .31, 0));
    const whale = group(loft(k, [[-.47, .13, .012, .012], [-.42, .1, .035, .03], [-.28, .03, .075, .062], [-.1, -.01, .125, .11], [.06, 0, .155, .135, .85], [.22, .015, .165, .13, .65], [.4, .02, .16, .12, .55], [.5, .025, .145, .105, .55], [.525, .03, .12, .085, .55], [.53, .03, .004, .004]], t(.42)), at(loft(k, [[.1, 0, .02, .05], [.3, 0, .024, .04], [.46, 0, .018, .02], [.475, 0, .002, .002]], t(.95), 10), 0, -.165, 0),
      at(turn(extrude([[.05, 0], [-.03, .07], [-.09, .24], [-.16, .235], [-.11, 0], [-.16, -.235], [-.09, -.24], [-.03, -.07]], .035, t(.42)), H, 0, -.35), -.45, .125, 0), at(turn(box(.12, .02, .16, t(.42)), .55, .3, 0), .12, -.13, .15), at(k.ball(.022, t(.97), 8), .2, -.06, .13));
    return k.pack(group(box(1.15, .08, 1.12, t(.8)), at(box(1.15, W - .08, .6, sea(k)), 0, .08, -.26), at(ship, -.03, W - .03, z), at(whale, .05, .3, .31),
      tube([[.29, W + .42, z], [.42, W + .34, z], [.5, W + .18, z + .07], [.53, W + .08, z + .2], [.545, W + .01, .1], [.54, .43, .16], [.47, .41, .23], [.32, .42, .28], [.17, .34, .3]], .022, sig(k), 60, 7), ...strands(k, [[.16, .31, .31], [.03, .3, .31], [-.14, .3, .31]], u => .178 - u * .055, .022, 3, 1, sig(k), 54, 7), tube([[-.13, .2, .32], [-.24, .12, .4], [-.4, .1, .46], [-.57, .1, .47]], .022, sig(k), 14, 7)));
  },
  'copper-telephone-line': k => {
    const { group, at, box, cyl, bar, turn, many, ball, revolve } = k, cap = cyl(.026, .018, .06, {}, 8), Y = [.88, 1.03, 1.18, 1.33];
    const pole = group(cyl(.045, .036, 1.45, t(.35), 12), many(box(.74, .045, .05), Y.map(y => [0, y, .03]), t(.55)), many(cap, Y.flatMap(y => times(8, i => [(i - 3.5) * .096, y + .045, .03])), t(.97)), many(box(.1, .015, .015), times(5, i => [0, .15 + i * .13, .04]), t(.2)));
    const phone = group(cyl(.2, .19, .035, t(.12), 28), at(cyl(.185, .06, .05, t(.12), 28), 0, .035, 0), at(cyl(.035, .03, .42, t(.9), 14), 0, .08, 0), at(cyl(.045, .045, .03, t(.12), 14), 0, .3, 0), at(ball(.06, t(.12), 16), 0, .53, 0), at(turn(at(turn(revolve([[0, 0], [.03, 0], [.045, .05], [.1, .13], [.09, .13], [0, .06]], {}, t(.12), 20), H, 0, 0), 0, 0, .04), -.12, 0, 0), 0, .54, 0),
      bar([0, .45, 0], [-.17, .47, 0], .014, t(.9)), at(revolve([[0, 0], [.065, 0], [.065, .03], [.035, .07], [.03, .22], [.04, .25], [0, .26]], { crease: .3 }, t(.12), 16), -.17, .3, 0), at(cyl(.067, .067, .015, t(.9), 16), -.17, .29, 0));
    const tel = turn(phone, 0, .5, 0); tel.scale.setScalar(1.2);
    return k.pack(group(box(1.12, .05, 1.12, land(k, .8)), at(turn(pole, 0, .3, 0), -.22, .05, -.3), at(tel, .2, .05, .28),
      ...strands(k, [[.1, 1.42, -.36], [.3, 1.05, -.26], [.42, .6, -.1], [.42, .22, .1], [.36, .1, .22]], .03, .02, 9, 2, i => (i ? t(.97) : sig(k)), 90, 6)));
  },
  // One ring for each pair, and each wire of the pair winds on its own half of the ring.
  'loading-coil': k => {
    const { group, at, cyl, tube, many, ring, revolve } = k, R = .235, Y = [.15, .37, .59, .81], a = times(24, i => (i % 12 - 5.5) * .2 + (i > 11 ? Math.PI : 0) + Math.PI / 4 - H), wire = (y, hint) => many(rodX(k, .088, .034, {}, 8), a.map(q => [Math.sin(q) * R, y, Math.cos(q) * R, q]), hint);
    return k.pack(group(cyl(.54, .54, .05, t(.85), 40), at(revolve([[0, 0], [.42, 0], [.42, .92], [.375, .92], [.375, .04], [0, .04]], { open: 2.3 }, t(.3), 56), 0, .05, 0), at(revolve([[0, 0], [.47, 0], [.47, .05], [.38, .06], [.3, .1], [0, .12]], { crease: .8 }, t(.3), 40), 0, .97, 0), many(cyl(.028, .028, .05, {}, 6), times(12, i => [Math.sin(i * H / 3) * .43, 1.02, Math.cos(i * H / 3) * .43]), t(.9)),
      cyl(.05, .05, .95, t(.5), 12), many(cyl(.3, .3, .02, {}, 32), Y.map(y => [0, y - .115, 0]), t(.5)), ...Y.map(y => at(ring(R, .07, t(.12), 20), 0, y, 0)), ...Y.map((y, i) => wire(y, i === 2 ? sig(k) : t(.85))),
      ...[[-.2, .1, -1], [.1, -.2, 1]].map(([x, z, s]) => group(tube([[x, 1.05, z], [x, 1.2, z], [x + s * .06, 1.29, z - s * .06], [x + s * .17, 1.3, z - s * .17], [x + s * .25, 1.22, z - s * .25], [x + s * .27, 1.05, z - s * .27], [x + s * .27, .05, z - s * .27]], .055, t(.7), 28, 10), at(cyl(.08, .065, .08, t(.95), 14), x, 1.06, z)))));
  },
  // The magnetic tape comes from its roll and winds around the copper.
  'loaded-telegraph-cable': k => {
    const { T, group, at, box, many, turn } = k, y = .56, z = -.16, w = .062, x0 = .07, x1 = .45, n = 3, Z = .36, S = .21, V = (a, b, c) => new T.Vector3(a, b, c);
    const wind = times(n * 14 + 1, i => { const q = i / 14 * Math.PI * 2; return V(x0 + (x1 - x0) * i / n / 14, y + Math.cos(q) * .087, z + Math.sin(q) * .087); }), roll = times(12, i => V(x1, S + .02 + Math.cos(i * .15) * .17, Z + Math.sin(i * .15) * .17)), slack = new T.CatmullRomCurve3([wind.at(-1), V(x1, y + .06, z + .12), V(x1, y - .04, z + .32), roll[0]], false, 'centripetal').getPoints(16).slice(1, -1);
    const path = [...wind, ...slack, ...roll], pos = [], idx = []; // a flat tape, its width along x
    path.forEach((p, i) => { const d = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(i - 1, 0)]), o = V(0, -d.z, d.y).normalize().multiplyScalar(-.009), c = [[-w / 2, 1], [w / 2, 1], [w / 2, -1], [-w / 2, -1]].map(([a, s]) => p.clone().addScaledVector(o, s).add(V(a, 0, 0))); for (let e = 0; e < 4; e++) { pos.push(...c[e].toArray(), ...c[(e + 1) % 4].toArray()); if (i) { const b = i * 8 + e * 2; idx.push(b - 8, b - 7, b, b - 7, b + 1, b); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const lay = (r, a, b, hint, seg = 28) => at(rodX(k, r, b - a, hint, seg), (a + b) / 2, y, z), cradle = x => at(group(box(.09, .3, .44, t(.35)), at(box(.13, .05, .54, t(.6)), 0, 0, 0), many(box(.09, .2, .07), [[0, .27, -.22], [0, .27, .22]], t(.35))), x, .04, z);
    return k.pack(group(box(1.14, .04, 1.08, t(.7)), cradle(-.43), cradle(-.1), at(turn(armor(k, .19, .031, .36, .1, 19, t(.6), 8, 6), 0, 0, -H), -.57, y, z), lay(.18, -.565, -.215, t(.05)), lay(.15, -.22, -.08, t(.85)), many(rodX(k, .158, .016, {}, 28), times(3, i => [-.18 + i * .038, y, z]), t(.5)), lay(.12, -.1, .03, t(.06)), lay(.078, .02, .57, sig(k), 18),
      k.mesh(g, t(.98)), at(group(rodX(k, .172, w, t(.98), 32), ...[.145, .115, .085].map((q, i) => rodX(k, q, w + .012 + i * .012, t(i % 2 ? .98 : .5), 28)), rodX(k, .05, w + .06, t(.08), 14)), x1, S + .02, Z), many(box(.16, .05, .05), [[x1, .04, Z - .11], [x1, .04, Z + .11]], t(.35))));
  },
  // The mains is the slow wave, the message is the ripple on top.
  'power-line-communication': k => {
    const { group, at, box, cyl, bar, tube, extrude } = k, X = -.12, Z = -.18, A = [[.92, .4], [1.17, .3]], N = 160, slow = u => .3 - .2 * Math.cos(u * Math.PI * 3), W = times(41, i => [-.57 + 1.14 * i / 40, slow(i / 40)]), R = times(N + 1, i => { const u = .04 + .92 * i / N; return [-.57 + 1.14 * u, slow(u) + .13 + .045 * Math.sin(u * 68), .47]; });
    const line = (x, y, r, hint, b = .1) => tube([[x, y - b, -.57], [x, y - b * .3, Z - .18], [x, y, Z], [x, y - b * .55, Z + .3], [x, y - b, .57]], r, hint, 24, 6);
    return k.pack(group(box(1.14, .05, 1.14, land(k)), at(k.lattice(.34, .07, 1.35, 6, .019, t(.7)), X, .05, Z), ...A.flatMap(([y, w]) => [bar([X - w, y, Z], [X + w, y, Z], .02, t(.7)), ...[-1, 1].flatMap(s => [bar([X + s * w, y, Z], [X, y + .13, Z], .013, t(.7)), at(cyl(.03, .03, .1, t(.95), 8), X + s * w, y - .11, Z), line(X + s * w, y - .12, .013, t(.95))])]),
      ...[[], [[.2, .54, -.175], [.355, .478, -.16]]].map((on, i) => { const x = X - .2 + i * .4; return tube([[x, .57, -.57], [x, .6, Z - .18], [x, .62, Z], ...on], .016, sig(k), 24, 6); }) /* the low wires end here, and one goes on into the house */, bar([X - .2, .66, Z], [X + .2, .66, Z], .016, t(.7)),
      at(group(box(.32, .22, .28, t(.8)), at(k.turn(extrude([[-.18, 0], [.18, 0], [0, .12]], .38, t(.3)), 0, H, 0), 0, .22, 0), at(box(.09, .15, .02, t(.15)), -.05, 0, .14), at(box(.02, .07, .09, t(.15)), .16, .1, 0), at(cyl(.02, .035, .13, t(.95), 10), 0, .3, 0)), .36, .05, -.16),
      extrude([[-.57, 0], [.57, 0], ...[...W].reverse()], .07, t(.95)).translateZ(.47).translateY(.05), tube(R, .02, sig(k), 200, 6)));
  },
  // Cut open it looks like the chamber of a revolver: copper tubes in a ring, and each has one wire in the middle.
  'coaxial-cable': k => {
    const { group, at, box, cyl, many, washer, turn } = k, y = .44, n = 12, spot = (r, x) => times(n, i => [x, y + Math.cos(i * H / 3) * r, Math.sin(i * H / 3) * r]), lay = (r, a, b, hint, seg = 40) => at(rodX(k, r, b - a, hint, seg), (a + b) / 2, y, 0);
    return k.pack(group(box(1.14, .08, 1.04, soil(k)), at(box(.52, .78, 1.04, soil(k)), -.31, .08, 0), many(k.ball(.05, {}, 10), [[-.42, .7, .51, 0, 1, .7, .4], [-.2, .6, .51, 1, 1.3, .8, .4], [-.36, .34, .51, 2, 1.5, .9, .4], [-.18, .2, .51, 0, .9, .7, .4], [-.06, .72, -.38, 0, .4, .7, 1.1], [-.06, .18, .43, 0, .4, .6, .9]], t(.8)), at(box(.54, .05, 1.06, land(k)), -.31, .86, 0), at(washer(.21, .15, .06, t(.8), 32), -.31, .9, .14), at(cyl(.16, .16, .05, t(.35), 28), -.31, .9, .14), many(box(.2, .015, .025), [-.07, 0, .07].map(d => [-.31, .95, .14 + d]), t(.9)),
      lay(.34, -.1, .06, t(.45)), lay(.315, .05, .14, t(.12)), at(turn(armor(k, .305, .022, .08, .06, 34, t(.8), 3, 4), 0, 0, -H), .13, y, 0), lay(.285, .13, .26, t(.95)), many(rodX(k, .06, .3, {}, 14), spot(.205, .36), t(.7)), many(rodX(k, .043, .01, {}, 12), spot(.205, .512), t(.03)), many(rodX(k, .015, .1, {}, 6), spot(.205, .55), sig(k)),
      lay(.125, .2, .34, t(.3), 20), many(rodX(k, .034, .3, {}, 8), times(7, i => i ? [.33, y + Math.cos(i * H * 2 / 3) * .078, Math.sin(i * H * 2 / 3) * .078] : [.36, y, 0]), t(.85)), at(box(.2, .06, .3, t(.6)), .2, .06, 0)));
  },
  'cable-tv-coax': k => {
    const { group, at, box, cyl, bar, tube, many, turn, revolve, weld, extrude } = k, B = .07, M = [-.22, -.24], P = [[.14, -.2], [.16, .16], [-.22, .2]], T = .44, top = P.map(([x, z]) => [x, T, z]), homes = [[.42, -.32, 0], [.43, .1, 0], [.14, .45, H], [-.3, .45, H]];
    const yagi = weld(group(bar([0, 0, -.2], [0, 0, .3], .016), ...[-.18, -.06, .06, .17, .28].map((z, i) => bar([-.2 + i * .03, 0, z], [.2 - i * .03, 0, z], .014)))).geometry;
    const roof = extrude([[-.12, 0], [.12, 0], [0, .1]], .27).geometry;
    return k.pack(group(box(1.14, B, 1.14, land(k)), at(revolve([[0, 0], [.36, 0], [.34, .035], [.28, .1], [.22, .22], [.16, .37], [.09, .47], [0, .5]], { crease: .1 }, land(k), 30), M[0], B, M[1]), at(k.lattice(.09, .05, .78, 6, .013, t(.9)), M[0], B + .47, M[1]), many(yagi, [[0, 1.1, 0, 1.45], [0, 1.31, 0, .1]].map(([, y, , a]) => [M[0], y, M[1], a]), t(.9)),
      ...homes.map(([x, z, a]) => at(turn(group(box(.2, .13, .24, t(.95)), at(k.mesh(roof, t(.3)), 0, .13, 0), many(box(.02, .055, .06), [[.1, .045, -.06], [.1, .045, .06]], { kind: k.KIND.screen, tone: .2 })), 0, -a, 0), x, B, z)), many(cyl(.018, .015, T - B + .03, {}, 8), P.map(([x, z]) => [x, B, z]), t(.6)), many(box(.12, .02, .02), P.map(([x, z]) => [x, T - .02, z]), t(.6)),
      tube([[M[0] + .03, B + .55, M[1] + .02], [M[0] + .16, B + .47, M[1] + .02], [M[0] + .27, B + .33, M[1] + .03], top[0]], .02, sig(k), 20, 6), ...[0, 1].map(i => tube([top[i], top[i].map((v, j) => (v + top[i + 1][j]) / 2 - (j === 1 ? .04 : 0)), top[i + 1]], .02, sig(k), 10, 6)),
      many(box(.07, .06, .11), [[.15, T - .075, -.02]], t(.97)), many(box(.11, .06, .07), [[-.03, T - .07, .18]], t(.97)), ...[[top[0], 0], [[.15, T - .05, -.02], 1], [[-.03, T - .05, .18], 2], [top[2], 3]].map(([p, h]) => bar(p, [homes[h][0] - (h < 2 ? .04 : 0), B + .22, homes[h][1] - (h < 2 ? 0 : .04)], .012, t(.9)))));
  },
  // The valves hang from the roof like chandeliers, so an earthquake cannot break them.
  'hvdc-link': k => {
    const { group, at, box, cyl, bar, tube, many, slab, ball, revolve } = k, F = .14, X = [-.25, .3], z = -.24, tiers = X.flatMap(x => times(5, i => [x, .5 + i * .135, z])), corner = (d, y) => X.flatMap(x => [[-d, -d], [d, -d], [d, d], [-d, d]].map(([a, b]) => [x + a, y, z + b]));
    const bush = revolve([[0, 0], [.05, 0], ...times(4, i => [[.03, .02 + i * .05], [.055, .03 + i * .05], [.055, .04 + i * .05]]).flat(), [.025, .24], [0, .24]], {}, t(.75), 16);
    return k.pack(group(at(box(1.14, F - .02, .72, t(.6)), 0, 0, -.21), at(box(1.14, .02, .74, t(.92)), 0, F - .02, -.2), at(box(1.14, .08, .42, sea(k)), 0, 0, .36), at(box(1.14, 1.24, .04, t(.75)), 0, F, -.55), at(box(.04, 1.24, .56, t(.75)), -.55, F, -.26), many(box(.03, 1.2, .02), times(5, i => [-.34 + i * .2, F, -.525]), t(.5)), many(box(.02, 1.2, .03), times(2, i => [-.525, F, -.36 + i * .2]), t(.5)),
      many(box(1.14, .055, .05), [[0, 1.36, z - .09], [0, 1.36, z + .09]], t(.3)), many(box(.05, .06, .62), [[-.545, 1.41, -.26], [.545, 1.41, -.26]], t(.3)), many(cyl(.014, .014, .22, {}, 6), corner(.09, 1.15), t(.95)),
      many(slab(.27, .035, .27, .07, {}, 3), [...tiers, ...X.map(x => [x, 1.14, z])], t(.97)), many(box(.2, .1, .2), tiers.map(([x, y]) => [x, y + .035, z]), t(.12)), many(ball(.045, {}, 12), X.map(x => [x, .485, z]), t(.95)),
      bar([X[1], .47, z], [X[1], F + .27, .04], .018, sig(k)), at(bush, X[1], F, .04), at(cyl(.022, .022, .04, sig(k), 8), X[1], F + .24, .04), at(cyl(.09, .09, .03, t(.4), 20), X[1], F, .04), tube([[X[1], F + .05, .05], [X[1], F + .055, .16], [X[1], F + .02, .23], [X[1], .1, .31], [X[1], .06, .38]], .055, t(.08), 20, 12), many(cyl(.085, .085, .012, {}, 20), [[X[1], .076, .34, 0, 1, 1, 1.3]], t(.97)),
      at(group(cyl(.024, .032, .11, t(.15), 8), at(ball(.028, t(.97), 8), 0, .135, 0)), -.12, F, .05)));
  },
  // Two cables, one for each direction. Like a snake that ate something: the amplifier with its glass tubes must bend over the wheels of the ship.
  'submarine-coax-cable': k => {
    const { group, at, box, cyl, many, turn, ball, revolve } = k, G = .12, r = .12, y = G + r - .01, lie = o => turn(o, 0, 0, -H), w = .042, f = G + w - .005;
    const neck = (d, s) => turn(revolve([[0, 0], [w, 0], [w + .01, .03], [.085, .1], [r - .01, .15], [r, .19], [r, .19 + s], [0, .19 + s]], { crease: .4 }, t(.85), 28), 0, 0, d * H), wire = (P, n) => k.tube(P, w, t(.12), n, 10), bands = ds => many(rodX(k, r + .008, .025, {}, 32), ds.map(d => [d, 0, 0]), t(.3));
    const cable = body => group(at(group(body, at(neck(-1, 0), -.36, 0, 0), at(neck(1, 0), .36, 0, 0)), 0, y, .22), wire([[.34, y, .22], [.4, y - .02, .22], [.48, f + .01, .22], [.585, f, .22]], 16), wire([[-.34, y, .22], [-.4, y - .02, .223], [-.47, f + .02, .24], [-.46, f, .33], [-.36, f, .39], [-.2, f, .39], [0, f, .4], [.13, f, .48], [.18, f, .62]], 48));
    const bulb = group(cyl(.045, .045, .04, t(.08), 16), at(revolve([[0, 0], [.044, 0], [.058, .025], [.058, .08], [.04, .11], [.018, .12], [.013, .135], [0, .135]], { crease: .5 }, sig(k), 18), 0, .04, 0));
    const open = group(at(lie(revolve([[r - .015, -.18], [r, -.18], [r, .18], [r - .015, .18]], { open: 2.7, start: -Math.PI / 4 - 1.35 }, t(.85), 40)), 0, 0, 0), bands([-.18, .18]), ...[-.17, .0].map(d => at(lie(bulb.clone()), d, .02, .02))), shut = group(rodX(k, r, .36, t(.85), 28), bands([-.18, 0, .18]));
    return k.pack(group(box(1.15, G, 1.15, sea(k)), many(ball(.08, {}, 10), [[-.46, G - .02, .43, .5, 1.2, .8, 1], [.45, G - .02, -.42, 0, .9, .9, .7], [.5, G - .02, .5, 1, .6, .7, .6]], t(.75)), turn(cable(open), 0, H / 2, 0), turn(cable(shut), 0, H / 2 + Math.PI, 0)));
  },
  // An acoustic coupler, because the telephone company let nobody touch its wires. Two tones carry the bits: slow is 0, fast is 1.
  modem: k => {
    const { group, at, box, cyl, tube, many, washer, extrude, bar } = k, z = .14, cup = x => group(at(cyl(.165, .15, .07, t(.5), 28), x, .24, z), at(washer(.15, .11, .05, t(.1), 28), x, .3, z)), bits = [0, 1, 1, 0];
    let ph = 0; const wave = times(4 * 30 + 1, i => { const p = [-.46 + i / 120 * .74, .66 + .11 * Math.sin(ph), -.44]; ph += H * 4 * (bits[Math.min(3, Math.floor(i / 30))] ? 2 : 1) / 30; return p; });
    const grip = extrude([[-.4, 0], [-.2, 0], [-.16, .07], [.16, .07], [.2, 0], [.4, 0], [.4, .1], [.27, .17], [-.27, .17], [-.4, .1]], .15, t(.1));
    return k.pack(group(at(k.slab(1.08, .24, .66, .05, t(.95)), 0, 0, z), at(box(1.0, .13, .02, t(.1)), 0, .055, z + .325), many(box(.05, .06, .03), times(8, i => [-.4 + i * .085, .09, z + .33]), sig(k)), at(rodZ(k, .035, .05, t(.95), 14), .32, .12, z + .345), at(rodZ(k, .035, .05, t(.95), 14), .42, .12, z + .345),
      cup(-.3), cup(.3), at(cyl(.12, .12, .06, t(.1), 24), -.3, .33, z), at(cyl(.12, .12, .06, t(.1), 24), .3, .33, z), at(grip, 0, .38, z),
      at(box(1.08, .92, .05, t(.8)), 0, 0, -.5), at(box(1.1, .1, .07, t(.95)), 0, 0, -.49), at(box(.17, .23, .03, t(.98)), .38, .55, -.465), at(box(.07, .08, .02, t(.1)), .38, .62, -.45), tube(wave, .015, sig(k), 160, 6), bar(wave.at(-1), [.38, .66, -.44], .015, sig(k)), tube([[-.46, .66, -.44], [-.5, .6, -.43], [-.49, .3, -.4], [-.42, .16, -.26], [-.4, .14, -.18]], .015, sig(k), 20, 6)));
  },
  // The pulses come in tired and go out new. Up and down take turns, so a long row of zeros is the enemy.
  't1-e1-line': k => {
    const { group, at, box, cyl, bar, many, turn, washer, extrude, revolve } = k, y = .37, z = -.08, R = .22, tired = [[-.055, 0], [-.05, .05], [-.035, .13], [-.012, .1], [.012, .17], [.03, .08], [.05, .04], [.062, 0]], clean = [[-.048, 0], [-.048, .27], [.048, .27], [.048, 0]];
    const pulse = (o, x, s, c) => at(extrude(o.map(([a, b]) => [a, b * s]), .1, c), x, y, z), X = [.29, .41, .53], C = times(25, i => [(i % 5 - 2) * .073, .64, z + (Math.floor(i / 5) - 2) * .073]).filter(([x, , q]) => Math.hypot(x, q - z) < .19);
    return k.pack(group(box(1.12, .06, 1.12, t(.75)), at(washer(.33, .235, .05, t(.95), 40), 0, .06, z), at(revolve([[0, 0], [R, 0], [R, .68], [R - .025, .68], [R - .025, .58], [0, .58]], { crease: .6 }, t(.4), 40), 0, .06, z), many(washer(R + .025, R - .01, .035, {}, 40), [[0, .13, z], [0, .56, z], [0, .7, z]], t(.9)),
      many(box(.056, .15, .056), C, t(.95)), many(box(.032, .03, .032), C.map(([x, h, q]) => [x, h + .14, q]), t(.1)),
      at(turn(group(cyl(.24, .24, .045, t(.4), 40), at(washer(.24, .2, .03, t(.9), 40), 0, .04, 0), many(box(.05, .035, .05), times(4, i => [Math.sin(i * H + H / 2) * .24, 0, Math.cos(i * H + H / 2) * .24, i * H + H / 2]), t(.9)), at(cyl(.035, .035, .03, t(.95), 14), 0, .045, 0)), 0, .3, 0), .3, .06, .34),
      bar([-.6, y, z], [-R + .01, y, z], .024, t(.15), 10), bar([R - .01, y, z], [.6, y, z], .024, t(.15), 10), ...X.flatMap((x, i) => { const s = i % 2 ? -1 : 1, c = i % 2 ? t(.5, 1) : sig(k); return [pulse(tired, x - .82, s, c), pulse(clean, x, s, c)]; })));
  },
  // The new light goes through the old clay ducts, between the copper cables of the last age.
  'optical-fiber': k => {
    const { T, group, at, box, cyl, many, tube, extrude, ball } = k, X = [-.17, .17], Y = [.21, .55], r = .135, zf = -.14, hole = (x, y) => { const p = new T.Path(); p.absarc(x, y, r, 0, H * 4); return p; }, O = X.flatMap(x => Y.map(y => [x, y]));
    const duct = extrude([[-.35, .04], [.35, .04], [.35, .72], [-.35, .72]], .4, t(.8), O.map(([x, y]) => hole(x, y))), old = (x, y, l) => group(at(rodZ(k, .112, .3 + l, t(.25), 22), x, y, zf - .15 + l / 2), at(rodZ(k, .096, .06, t(.9), 20), x, y, zf + l + .02), many(rodZ(k, .021, .07, {}, 7), times(12, i => { const a = i * 2.4, d = .076 * Math.sqrt((i + .5) / 12); return [x + Math.cos(a) * d, y + Math.sin(a) * d, zf + l + .07]; }), t(.55)));
    const path = new T.CatmullRomCurve3([[.17, .52, -.4], [.17, .52, -.2], [.16, .53, -.06], [.1, .47, .08], [.05, .26, .17], [.03, .13, .24], [.03, .105, .33]].map(p => new T.Vector3(...p)), false, 'centripetal').getSpacedPoints(20), wide = j => .017 + .017 * Math.min(1, Math.max(0, (j - 6) / 7));
    const F = times(12, i => { const d = i - 5.5; return [path.map((p, j) => [p.x + d * wide(j), p.y, p.z]), [[.03 + d * .034, .105, .33], [.03 + d * .036, .105, .39], [.03 + d * .06, .11, .48 - d * d * .0006], [.02 + d * .085, .1, .57 - d * d * .0025]]]; });
    return k.pack(group(box(1.14, .05, 1.14, land(k)), at(box(1.04, .7, .4, soil(k)), 0, .03, -.37), at(duct, 0, .03, -.35), many(cyl(r, r, .02, {}, 24).geometry.rotateX(H), O.map(([x, y]) => [x, y + .03, zf - .14]), t(.02)), at(box(1.08, .06, .44, t(.9)), 0, .73, -.37), many(box(.012, .012, .44), [-.27, 0, .27].map(x => [x, .785, -.37]), t(.2)), old(X[0], Y[0] + .03, .16), old(X[1], Y[0] + .03, .02), old(X[0], Y[1] + .03, .08),
      ...F.map(([line], i) => tube(line, .018, t(i % 2 ? .7 : .97), 24, 6)), at(box(.46, .075, .09, t(.2)), .03, .065, .35), ...F.map(([, fan]) => tube(fan, .014, t(.95), 10, 5)), many(ball(.034, {}, 10), F.map(([, fan]) => fan.at(-1)), sig(k))));
  },
};
