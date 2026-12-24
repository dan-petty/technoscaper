// Computing, first half: from the punched card to the digital exchange. The form follows the real machine; the size does not.
const H = Math.PI / 2, seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)), pick = i => (i * 7919 + 13) % 101 / 101;
/** Cylinder that lies along x or z, centered on the origin. */
const lieX = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateZ(H); return m; };
const lieZ = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** Flat band along points in the x-y plane, w wide in z: tape, film, paper. */
const band = (k, pts, t, w, hint) => { const o = [], u = []; pts.forEach(([x, y], i) => { const [a, b] = pts[Math.max(0, i - 1)], [c, d] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c - a, d - b) || 1, p = (b - d) / l * t / 2, q = (c - a) / l * t / 2; o.push([x + p, y + q]); u.unshift([x - p, y - q]); }); return k.extrude([...o, ...u], w, hint); };
/** Points of an arc in the x-y plane from angle a to b. */
const arc = (x, y, r, a, b, n = 10) => seq(n + 1, i => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
/** Ring with few faces, axis along z. */
const loop = (k, R, r, hint, seg = 18, side = 6) => k.mesh(new k.T.TorusGeometry(R, r, side, seg), hint);
/** Door with air slots for the back of a cabinet, w wide and h high, at x and the back face z. */
const rear = (k, w, h, x, z) => k.at(k.group(k.box(w, h, .02, { tone: .92 }), k.many(k.box(w * .7, .02, .03), seq(4, i => [0, h * .74 + i * .05, 0]), { tone: .25 }), k.at(k.box(.022, .1, .05, { tone: .2 }), w * .38, h * .42, 0)), x, .1, z);

export default {
  // A diagonal pencil line over the top of the deck: the old trick to put a dropped deck back in order.
  'punched-card': k => {
    const { group, at, box, many, extrude } = k, W = .92, card = (h, d, hint) => extrude([[-W / 2, 0], [W / 2, 0], [W / 2, h], [-W / 2 + .1, h], [-W / 2, h - .13]], d, hint), holes = [];
    for (let c = 0; c < 17; c++) for (const r of new Set([Math.floor(pick(c * 3 + 1) * 7), Math.floor(pick(c * 5 + 2) * 7)])) holes.push([-.385 + c * .048, .84 - r * .056, .1385]);
    const zs = seq(20, i => -.47 + i * .049).filter(z => Math.abs(z - .118) > .03);
    return k.pack(group(box(1.06, .05, 1.14, { tone: .3 }), ...[-.51, .51].map(x => at(box(.04, .27, 1.14, { tone: .45 }), x, .05, 0)), at(box(.98, .27, .04, { tone: .45 }), 0, .05, .55), at(box(.98, .27, .04, { tone: .45 }), 0, .05, -.55),
      at(box(.34, .13, .02, { tone: .95 }), 0, .15, .575), at(box(.2, .035, .06, { tone: .15 }), 0, .075, .59), many(card(.42, .034), zs.map(z => [0, .05, z]), { tone: .92 }), many(box(.05, .008, .036), zs.map(z => [.36 - (z + .47) * .72, .47, z]), { accent: 1 }),
      at(card(.5, .025, { tone: .98 }), 0, .43, .125), many(box(.026, .042, .012), holes, { tone: .04 })));
  },
  // Two switches of one frame, each at another step of the call: some levels up, some contacts around.
  'step-by-step-exchange': k => {
    const { group, at, box, cyl, bar, revolve, many } = k, one = (x, up, a) => at(group(at(box(.36, .17, .16, { tone: .9 }), 0, .92, -.13), many(box(.38, .02, .18), [[0, .96, -.13], [0, 1.03, -.13]], { tone: .3 }), at(box(.07, .98, .04, { tone: .5 }), 0, .1, -.27), many(box(.12, .04, .3), [[0, .48, -.13], [0, .84, -.13]], { tone: .4 }),
      ...seq(5, i => at(revolve([[.16, 0], [.235, 0], [.235, .045], [.16, .045]], { open: Math.PI, start: -H }, { tone: i % 2 ? .3 : .95 }, 28), 0, .12 + i * .06, 0)), at(cyl(.024, .024, .98, { tone: .98 }, 10), 0, .1 + up, 0),
      many(cyl(.065, .065, .028, {}, 18), seq(5, i => [0, .56 + up + i * .048, 0]), { tone: .75 }), at(cyl(.055, .055, .05, { tone: .2 }, 14), 0, .12 + up, 0), bar([0, .145 + up, 0], [Math.sin(a) * .23, .145 + up, Math.cos(a) * .23], .024, { kind: k.KIND.signal })), x, 0, .08);
    return k.pack(group(box(1.18, .07, .66, { tone: .3 }), ...[-.56, .56].map(x => at(box(.06, 1.1, .16, { tone: .6 }), x, .07, -.2)), at(box(1.18, .06, .2, { tone: .7 }), 0, 1.17, -.2), at(lieX(k, .055, 1.12, { tone: .3 }, 14), 0, 1.27, -.25), at(lieX(k, .055, 1.12, { tone: .85 }, 14), 0, 1.27, -.135), one(-.27, 0, 2.2), one(.27, .17, 4)));
  },
  // Each relay is a coil with an iron flap on top; three flaps are pulled in. In front lies the page of the log book with the moth that is taped to it.
  'relay-computer': k => {
    const { group, at, box, cyl, many, extrude, turn, bar } = k, on = [1, 9, 11, 16, 18], X = [-.285, .285], spot = seq(24, i => [X[i / 12 | 0] + (i % 3 - 1) * .15, .22 + (i % 12 / 3 | 0) * .245, -.19]), side = (pts, w, hint) => turn(extrude(pts, w, hint), 0, -H, 0), sig = { kind: k.KIND.signal };
    const flap = a => { const m = box(.12, .024, .1); m.geometry.translate(0, 0, .03).rotateX(-a).translate(0, .15, -.03); return m; }, lie = f => spot.filter((_, i) => on.includes(i) === f);
    const cab = x => at(group(at(box(.55, 1.28, .38, { tone: .65 }), 0, 0, -.04), at(box(.47, 1.06, .02, { tone: .12 }), 0, .14, .15), rear(k, .47, 1.08, 0, -.23), ...[-.25, .25].map(u => at(box(.04, 1.1, .12, { tone: .75 }), u, .12, .18)), ...[.1, 1.2].map(y => at(box(.54, .04, .12, { tone: .75 }), 0, y, .18))), x, 0, -.36);
    const film = [[-.05, .5], [.12, .47], [.2, .45], ...arc(.2, .385, .06, H, 0, 5), [.262, .28], [.262, .12], ...arc(.33, .09, .07, Math.PI, Math.PI * 1.75, 6)], wing = p => [1, -1].map(s => p.map(([x, y]) => [x * s, y]));
    const moth = group(...wing([[0, .1], [.1, .14], [.21, .1], [.18, .01], [.09, -.03], [0, .01]]).map(p => extrude(p, .014, { tone: .3 })), ...wing([[0, .01], [.1, -.02], [.15, -.09], [.1, -.17], [.03, -.13], [0, -.06]]).map(p => at(extrude(p, .012, { tone: .6 }), 0, 0, -.003)), bar([0, .09, .012], [0, -.09, .012], .026, { tone: .1 }, 8), ...[-1, 1].map(s => bar([0, .09, .012], [s * .05, .165, .012], .012, { tone: .1 }, 4)));
    return k.pack(group(...X.map(cab), many(box(.115, .15, .03), spot.map(([x, y, z]) => [x, y, z - .02]), { tone: .55 }), many(box(.12, .022, .09), spot, { tone: .8 }), many(cyl(.038, .038, .125, {}, 14), lie(false).map(([x, y, z]) => [x, y + .02, z + .01]), { tone: .4 }), many(cyl(.04, .04, .125, {}, 14), lie(true).map(([x, y, z]) => [x, y + .02, z + .01]), sig), many(flap(.42), lie(false), { tone: .95 }), many(flap(0), lie(true), { tone: .95 }),
      at(group(box(.54, .38, .42, { tone: .6 }), at(side([[-.21, 0], [.21, 0], [.21, .03], [-.21, .15]], .54, { tone: .85 }), 0, .38, 0), at(turn(group(many(box(.04, .03, .04), seq(15, i => [-.21 + i % 5 * .062, 0, -.02 + (i / 5 | 0) * .064]), { tone: .2 }), many(box(.04, .03, .04), seq(5, i => [-.21 + i * .062, 0, -.12]), sig)), .278, 0, 0), 0, .46, .03)), -.31, 0, .18),
      at(turn(band(k, film, .014, .17, { tone: .97 }), 0, -H, 0), -.16, 0, .18), many(box(.034, .034, .012), seq(6, i => [-.2 + i * 2 % 3 * .042, .1 + i * .05, .447]), { tone: .05 }),
      at(turn(turn(group(box(.44, .52, .018, { tone: .97 }), many(box(.36, .01, .012), [[0, .07, .008], [0, .12, .008], [0, .44, .008]], { tone: .4 }), at(moth, 0, .29, .02), at(box(.13, .05, .014, { tone: .85 }), .13, .3, .03)), -.3, 0, 0), 0, .5, 0), .35, 0, .36)));
  },
  // An L of racks fills the room. One tube is dead: that happened about every two days, and it was found within 15 minutes.
  'valve-computer': k => {
    const { group, at, box, cyl, revolve, many, turn } = k, glass = revolve([[0, 0], [.06, 0], [.064, .1], [.05, .16], [.02, .19], [0, .195]], { crease: .6 }, {}, 16), P = .175;
    const rack = (n, dead) => { const w = n * P + .06, spot = seq(n * 3, i => [(i % n - (n - 1) / 2) * P, .12 + Math.floor(i / n) * .29, .05]); return group(at(box(w - .04, .9, .03, { tone: .2 }), 0, 0, -.11), many(box(w, .035, .27), seq(4, i => [0, .02 + i * .29, 0]), { tone: .8 }), many(box(.035, .9, .035), [[w / 2 - .02, 0, .12], [.02 - w / 2, 0, .12], [w / 2 - .02, 0, -.12], [.02 - w / 2, 0, -.12]], { tone: .6 }),
      many(cyl(.06, .06, .06, {}, 16), spot.map(([x, y, z]) => [x, y - .06, z]), { tone: .1 }), many(glass, spot.filter((_, i) => i !== dead), { kind: k.KIND.signal }), ...(dead < 0 ? [] : [many(glass, [spot[dead]], { tone: .5 })])); };
    const Y = 1.16, X = -.42, Z = -.42, duct = (l, x, z, f) => [at(f(k, .125, l, { tone: .9 }, 28), x, Y, z), ...[0, .47].map(t => at(f(k, .145, .03, { tone: .5 }, 28), f === lieX ? x + t * l : x, Y, f === lieX ? z : z + t * l))];
    return k.pack(group(at(rack(5, 8), .1, 0, Z), at(turn(rack(4, -1), 0, H, 0), X, 0, .2), ...duct(1, .1, Z, lieX), ...duct(.98, X, .09, lieZ), at(k.ball(.123, { tone: .9 }, 24), X, Y, Z), at(lieX(k, .1, .02, { tone: .05 }, 28), .6, Y, Z), at(lieZ(k, .1, .02, { tone: .05 }, 28), X, Y, .58), many(cyl(.12, .07, .16, {}, 18), [[-.05, .91, Z], [.38, .91, Z], [X, .91, 0], [X, .91, .36]], { tone: .8 })));
  },
  // One tube is cut open: the bits run through the mercury as sound and come back over the wire above. The bottle holds the gin that Alan Turing proposed in place of mercury.
  'delay-line-memory': k => {
    const { group, at, box, cyl, ball, bar, tube, revolve, extrude, turn, slab } = k, sig = { kind: k.KIND.signal }, glass = { kind: k.KIND.glass, tone: .85 }, R = .092, L = .88, [cz, cy] = [.06, .41], shell = revolve([[.07, -L / 2], [R, -L / 2], [R, L / 2], [.07, L / 2]], { open: 2.5 }, { tone: .85 }, 32); shell.rotation.z = H;
    const spots = [[-.44, .24], [-.24, .24], [-.04, .24], [.16, .24], [-.34, cy], [-.14, cy]], wire = [[.52, cy, cz], [.57, cy + .06, cz], [.52, cy + .3, cz - .06], [.3, cy + .4, -.12], [.08, cy + .33, -.22]], frame = extrude([[-.56, 0], [.28, 0], [.28, .24], [.14, .31], [-.04, .33], [-.06, .44], [-.42, .44], [-.56, .26]], .06, { tone: .4 });
    return k.pack(group(box(1.16, .06, 1.14, { tone: .55 }), ...[-.28, .28].map(x => at(turn(frame.clone(), 0, -H, 0), x, .06, 0)), ...spots.flatMap(([z, y]) => [at(lieX(k, R, L, { tone: .9 }), 0, y, z), ...[-.41, .41].map(x => at(lieX(k, R + .012, .05, { tone: .5 }), x, y, z))]), ...[...spots, [cz, cy]].flatMap(([z, y]) => [-1, 1].flatMap(s => [at(lieX(k, .062, .04, { tone: .2 }, 16), s * .46, y, z), at(lieX(k, .025, .06, { tone: .95 }, 10), s * .5, y, z)])),
      at(shell, 0, cy, cz), at(lieX(k, .05, L - .02, { tone: .98 }, 16), 0, cy, cz), ...[-.34, -.22, -.02, .1, .32].map(x => at(lieX(k, .07, .055, sig, 20), x, cy, cz)), tube(wire, .024, sig, 28, 8), tube(wire.map(([x, y, z]) => [-x, y, z]), .024, sig, 28, 8),
      at(box(.26, .16, .22, { tone: .7 }), 0, .5, -.24), at(cyl(.05, .05, .04, { tone: .2 }, 16), 0, .66, -.24), at(revolve([[0, 0], [.045, 0], [.05, .1], [.02, .16], [0, .165]], { crease: .5 }, glass, 16), 0, .7, -.24),
      at(group(slab(.19, .26, .14, .035, glass), at(cyl(.075, .03, .06, glass, 14), 0, .26, 0), at(cyl(.03, .03, .06, glass, 12), 0, .32, 0), at(cyl(.038, .038, .04, { tone: .2 }, 12), 0, .375, 0), at(box(.195, .12, .145, { tone: .97 }), 0, .065, 0), at(box(.12, .035, .15, { tone: .3 }), 0, .108, 0)), -.36, .06, .43),
      at(group(cyl(.065, .065, .014, { tone: .8 }, 18), cyl(.013, .013, .15, { tone: .8 }, 8), at(cyl(.01, .11, .1, glass, 20), 0, .14, 0), at(ball(.034, { accent: 2 }, 12), .02, .25, 0), bar([.02, .25, 0], [.12, .32, 0], .012, { tone: .3 }, 4)), -.06, .06, .45)));
  },
  // A slack loop of tape hangs in each vacuum column, so that the heavy reels need not jump.
  'magnetic-tape-reel': k => {
    const { group, at, box, many, turn } = k, F = .28, sig = { kind: k.KIND.signal }, reel = (x, full, a) => at(group(at(lieZ(k, .205, .02, { tone: .95 }, 40), 0, 0, .01), at(lieZ(k, full, .05, { tone: .2 }, 36), 0, 0, .03), at(loop(k, .195, .014, { tone: .95 }, 36), 0, 0, .06), ...seq(3, i => turn(at(box(.05, .15, .014, { tone: .95 }), 0, .045, .062), 0, 0, i * 2.094 + a)), at(lieZ(k, .05, .06, { tone: .95 }, 20), 0, 0, .06), at(lieZ(k, .02, .08, { tone: .1 }, 10), 0, 0, .06)), x, 1.2, F);
    const slack = (x, y) => at(band(k, [[x - .055, .74], [x - .055, y + .055], ...arc(x, y + .055, .055, Math.PI, 2 * Math.PI, 8), [x + .055, .74]], .03, .03, sig), 0, 0, F + .02);
    return k.pack(group(box(.94, .06, .54, { tone: .15 }), at(box(.98, 1.42, .56, { tone: .8 }), 0, .06, 0), rear(k, .84, 1.26, 0, -F), at(box(.9, .47, .02, { tone: .5 }), 0, .965, F - .005), reel(-.22, .18, .3), reel(.22, .11, 1),
      at(box(.9, .16, .04, { tone: .25 }), 0, .78, F), ...[-.12, .12].map(x => at(lieZ(k, .035, .06, { tone: .95 }, 14), x, .86, F + .03)), ...[[-.14, .24], [.14, .47]].flatMap(([x, y]) => [at(box(.2, .62, .02, { tone: .1 }), x, .14, F - .005), slack(x, y)]), many(box(.05, .035, .02), seq(4, i => [-.36 + i * .08, 1.45, F]), { tone: .3 })));
  },
  // Two wires carry half the current each, and only the ring where they cross flips.
  'core-memory': k => {
    const { group, at, box, bar, many, turn } = k, n = 4, p = i => (i - (n - 1) / 2) * .245, y = .27, E = .52, sig = { kind: k.KIND.signal }, hx = 2, hz = 1, core = turn(loop(k, .068, .024, {}, 20, 7), 0, H / 2, 0);
    core.updateMatrixWorld(true); const g = core.children[0].geometry.applyMatrix4(core.matrix), all = seq(n * n, i => [p(i % n), y, p(Math.floor(i / n)), 0]), hot = hx + hz * n;
    return k.pack(group(box(1.02, .12, 1.02, { tone: .55 }), ...[-1, 1].flatMap(s => [at(box(1.18, .24, .09, { tone: .3 }), 0, .05, s * .545), at(box(.09, .24, 1, { tone: .3 }), s * .545, .05, 0)]), ...seq(n, i => [bar([-E, y, p(i)], [E, y, p(i)], i === hz ? .021 : .015, i === hz ? sig : { tone: .95 }), bar([p(i), y, -E], [p(i), y, E], i === hx ? .021 : .015, i === hx ? sig : { tone: .95 })]).flat(),
      many(g, all.filter((_, i) => i !== hot), { tone: .3 }), many(g, [all[hot]], sig), many(box(.05, .03, .05), [-1, 1].flatMap(a => [-1, 1].map(b => [a * .545, .29, b * .545])), { tone: .9 })));
  },
  // The bright marks are the steps of one program. Each lies a little further around, so that it comes under its head just in time.
  'drum-memory': k => {
    const { group, at, box, extrude, turn } = k, R = .33, Y = .47, sig = { kind: k.KIND.signal }, n = 8, x = i => -.35 + i * .1, on = (i, a, o, r = R) => { const g = turn(at(o, 0, r, 0), a, 0, 0); return at(g, x(i), Y, 0); };
    const side = s => at(turn(extrude([[-.42, 0], [.42, 0], [.42, .1], [.2, .62], [-.2, .62], [-.42, .1]], .07, { tone: .45 }), 0, H, 0), s * .5, 0, 0);
    return k.pack(group(box(1.14, .07, .86, { tone: .3 }), side(-1), side(1), at(lieX(k, R, .86, { tone: .95 }, 56), 0, Y, 0), ...seq(n + 1, i => at(lieX(k, R + .004, .014, { tone: .4 }, 56), x(i) - .05, Y, 0)), at(lieX(k, .1, .1, { tone: .8 }, 28), .57, Y, 0), at(lieX(k, .035, .12, { tone: .15 }, 14), .56, Y, 0),
      ...seq(n, i => on(i, .04 + i * .13, box(.075, .02, .07, sig))), ...seq(n, i => on(i, 1.2, group(box(.05, .07, .07, { tone: .2 }), at(box(.03, .05, .04, { tone: .9 }), 0, .1, 0)))), at(turn(at(box(.98, .06, .1, { tone: .7 }), 0, R + .05, 0), 1.2, 0, 0), 0, Y, 0)));
  },
  // One arm serves all disks: it rides up the post, then slides in between two of them.
  'ramac-disk': k => {
    const { group, at, box, cyl, bar, many } = k, sig = { kind: k.KIND.signal }, n = 13, gap = 8, y = i => .18 + i * .068 + (i > gap ? .085 : 0), R = .4, X = -.13, Z = .02, A = .48, ya = y(gap) + .05;
    return k.pack(group(box(1.14, .1, 1.14, { tone: .75 }), at(box(.05, 1.22, 1.14, { tone: .85 }), -.545, .1, 0), at(box(1.09, 1.22, .05, { tone: .9 }), .025, .1, -.545), at(cyl(.05, .05, 1.17, { tone: .95 }, 20), X, .1, Z), many(cyl(R, R, .024, {}, 56), seq(n, i => [X, y(i), Z]), { tone: .35 }), many(cyl(.09, .09, .044, {}, 24), seq(n, i => [X, y(i) + .024, Z]), { tone: .95 }),
      at(box(.14, .05, .24, { tone: .5 }), A, .1, Z), ...[-.07, .07].map(d => bar([A, .12, Z + d], [A, 1.28, Z + d], .02, { tone: .7 }, 10)), at(box(.12, .05, .64, { tone: .5 }), A, 1.27, -.23), at(box(.13, .17, .22, { tone: .2 }), A, ya - .06, Z), ...[0, .06].map(d => bar([A, ya + d, Z], [X + .16, ya + d, Z], .017, sig, 8))));
  },
  // The drum always turns. When the grid fails, the clutch takes in the diesel: engine, exhaust and the radiator with its fan stand at the near end.
  'rotary-ups': k => {
    const { group, at, box, cyl, many, tube, turn } = k, Y = .43, sig = { kind: k.KIND.signal }, rim = loop(k, .235, .016, { tone: .95 }, 32); rim.geometry.rotateY(H);
    return k.pack(group(box(1.2, .1, .6, { tone: .3 }), many(box(.08, .06, .66), [[-.5, 0, 0], [0, 0, 0], [.48, 0, 0]], { tone: .55 }),
      at(lieX(k, .31, .4, { tone: .9 }, 56), -.38, Y, 0), ...[-.57, -.19].map(x => at(lieX(k, .33, .04, { tone: .5 }, 56), x, Y, 0)), ...[-.46, -.38, -.3].map(x => at(lieX(k, .318, .016, { tone: .6 }, 56), x, Y, 0)), many(box(.36, .1, .1), [[-.38, .1, .24], [-.38, .1, -.24]], { tone: .4 }), at(box(.22, .1, .2, { tone: .6 }), -.38, .71, 0),
      at(lieX(k, .07, .2, { tone: .95 }, 20), -.1, Y, 0), at(lieX(k, .21, .06, sig, 40), -.115, Y, 0), at(lieX(k, .25, .05, { tone: .25 }, 44), -.05, Y, 0),
      at(box(.38, .28, .28, { tone: .5 }), .19, .1, 0), many(cyl(.035, .035, .11, {}, 12), [[.1, .16, .165], [.19, .16, .165], [.28, .16, .165]], { tone: .95 }), ...[-1, 1].map(s => at(turn(group(box(.36, .2, .15, { tone: .7 }), many(box(.066, .05, .16), seq(4, i => [-.129 + i * .086, .2, 0]), { tone: .95 })), s * .5, 0, 0), .19, .33, s * .06)),
      tube([[.19, .5, 0], [.19, .7, 0], [.19, .8, 0], [.16, .84, 0], [.08, .84, 0]], .034, { tone: .4 }, 18, 10), at(lieX(k, .075, .34, { tone: .8 }, 28), -.08, .84, 0), tube([[-.25, .84, 0], [-.33, .84, 0], [-.38, .87, 0], [-.38, .94, 0], [-.38, 1.08, 0]], .034, { tone: .4 }, 18, 10),
      at(box(.1, .64, .58, { tone: .7 }), .5, .1, 0), at(box(.12, .05, .6, { tone: .4 }), .5, .74, 0), at(cyl(.04, .04, .04, { tone: .9 }, 14), .5, .79, .16), at(lieX(k, .23, .012, { tone: .1 }, 40), .552, Y - .01, 0), at(rim, .565, Y - .01, 0),
      ...seq(6, i => at(turn(at(turn(box(.012, .16, .1, { tone: .9 }), 0, .35, 0), 0, .045, 0), i * Math.PI / 3, 0, 0), .572, Y - .01, 0)), at(lieX(k, .055, .05, { tone: .6 }, 18), .575, Y - .01, 0)));
  },
  // The desk of a System/360: lamps, switches and the red knob that a person pulls once, in an emergency.
  'transistor-mainframe': k => {
    const { group, at, box, many, turn, extrude } = k, on = i => i * 7 % 11 < 3, lamps = seq(36, i => [-.41 + i % 12 * .062, .11 + Math.floor(i / 12) * .075, 0]), cab = (x, w, h) => at(group(box(w, h, .36, { tone: .92 }), rear(k, w - .07, h - .2, 0, -.18), at(box(w - .05, .08, .02, { accent: 1 }), 0, h - .14, .18), at(box(.016, h - .28, .02, { tone: .4 }), 0, .06, .18)), x, 0, -.38);
    return k.pack(group(cab(-.37, .4, 1.16), cab(.39, .36, .84), at(group(box(.34, 1.16, .36, { tone: .92 }), rear(k, .28, .96, 0, -.18), at(box(.29, .5, .02, { tone: .2 }), 0, .6, .18), ...[-.07, .07].map(x => at(lieZ(k, .062, .03, { tone: .98 }, 24), x, .98, .195)), many(box(.05, .24, .02), [[-.06, .64, .19], [.06, .64, .19]], { tone: .95 })), .01, 0, -.38),
      at(box(1.12, .05, .52, { tone: .8 }), 0, .36, .28), at(box(.3, .36, .44, { tone: .9 }), -.38, 0, .28), at(box(.05, .36, .44, { tone: .6 }), .5, 0, .28), at(turn(extrude([[-.1, 0], [.12, 0], [-.02, .38], [-.1, .38]], .94, { tone: .88 }), 0, -H, 0), -.05, .41, .13),
      at(turn(group(at(box(.86, .32, .01, { tone: .45 }), 0, .03, 0), many(box(.036, .044, .03), lamps.filter((_, i) => !on(i)), { tone: .98 }), many(box(.036, .044, .03), lamps.filter((_, i) => on(i)), { kind: k.KIND.signal }), many(box(.022, .035, .05), seq(12, i => [-.41 + i * .062, .045, 0]), { tone: .1 }), at(lieZ(k, .038, .1, { accent: 3 }, 18), .385, .27, .04)), -.354, 0, 0), -.05, .41, .252), at(box(.3, .012, .22, { tone: .98 }), .2, .41, .42)));
  },
  // The section shows the second floor: posts, cables and the way of the cold air.
  'raised-floor-room': k => {
    const { group, at, box, cyl, many, tube, bar } = k, P = .285, c = i => (i - 1.5) * P, y = .3, lift = [2, 1], perf = [[1, 3], [3, 0], [0, 3]], blue = { accent: 1 }, tiles = seq(16, i => [i % 4, i >> 2]);
    return k.pack(group(box(1.16, .06, 1.16, { tone: .5 }), many(cyl(.018, .018, .24, {}, 8), seq(25, i => [(i % 5 - 2) * P * .985, .06, (Math.floor(i / 5) - 2) * P * .985]), { tone: .3 }), many(box(.07, .02, .07), seq(25, i => [(i % 5 - 2) * P * .985, .06, (Math.floor(i / 5) - 2) * P * .985]), { tone: .4 }),
      many(box(P - .012, .04, P - .012), tiles.filter(([a, b]) => a !== lift[0] || b !== lift[1]).map(([a, b]) => [c(a), y, c(b)]), { tone: .95 }), many(box(.034, .008, .034), perf.flatMap(([a, b]) => seq(16, i => [c(a) + (i % 4 - 1.5) * .06, y + .036, c(b) + ((i >> 2) - 1.5) * .06])), { tone: .1 }),
      ...seq(4, i => tube([[-.5, .1, c(1) - .09 + i * .06], [0, .1 + i % 2 * .03, c(1) - .09 + i * .06], [.6, .1, c(1) - .09 + i * .06]], .024, blue, 16, 8)), ...seq(3, i => tube([[c(1) - .06 + i * .06, .09, -.3], [c(1) - .06 + i * .06, .09, .6]], .024, blue, 8, 8)),
      at(group(box(P - .012, .04, P - .012, { tone: .95 }), many(cyl(.05, .035, .03, {}, 18), [[-.07, .04, 0], [.07, .04, 0]], { tone: .15 }), bar([-.07, .06, 0], [-.07, .13, 0], .014, { tone: .3 }), bar([.07, .06, 0], [.07, .13, 0], .014, { tone: .3 }), bar([-.09, .13, 0], [.09, .13, 0], .02, { kind: k.KIND.signal }, 10)), c(lift[0]), y + .3, c(lift[1])),
      at(group(box(.5, .72, .27, { tone: .8 }), many(box(.44, .035, .02), seq(6, i => [0, .1 + i * .06, .135]), { tone: .25 }), at(box(.44, .1, .02, { tone: .4 }), 0, .55, .135)), c(0) + P / 2, y + .04, c(0))));
  },
  'teletype-33': k => k.pack(tty(k)),
  // Two cabinets change the current, and the shelves of batteries wait in the open.
  'battery-ups': k => {
    const { group, at, box, many } = k, slot = seq(12, i => [.178 + i % 3 * .15, .1 + Math.floor(i / 3) * .27, .0]), cab = x => at(group(box(.33, 1.08, .6, { tone: .8 }), rear(k, .26, .9, 0, -.3), at(box(.29, 1, .02, { tone: .9 }), 0, .05, .3), many(box(.23, .016, .02), seq(6, i => [0, .1 + i * .045, .312]), { tone: .2 })), x, 0, 0);
    return k.pack(group(box(1.18, .04, .66, { tone: .3 }), at(group(cab(-.42), cab(-.09), at(box(.2, .14, .02, { kind: k.KIND.screen, tone: .2 }), -.09, .78, .315), many(box(.03, .1, .03), [[-.3, .55, .32], [.03, .55, .32]], { tone: .3 }),
      many(box(.03, 1.08, .03), [[.085, 0, .285], [.572, 0, .285], [.085, 0, -.285], [.572, 0, -.285]], { tone: .6 }), many(box(.515, .025, .6), seq(5, i => [.3285, .06 + i * .27 - (i > 3 ? .03 : 0), 0]), { tone: .75 }), many(box(.138, .13, .52), slot, { tone: .26 }), many(box(.036, .035, .05), slot.map(([x, y, z]) => [x - .036, y + .13, z + .215]), { tone: .95 }), many(box(.036, .035, .05), slot.map(([x, y, z]) => [x + .036, y + .13, z + .215]), { kind: k.KIND.signal })), 0, .04, 0)));
  },
  // Switches in groups of three: the panel speaks octal. The Teletype is its keyboard, its printer and its disk.
  minicomputer: k => {
    const { group, at, box, many } = k, X = i => -.225 + i * .037 + Math.floor(i / 3) * .014, on = i => i * 5 % 7 < 2, lamps = seq(36, i => [X(i % 12), .74 + Math.floor(i / 12) * .055, .262]), t = tty(k, false); t.scale.setScalar(.7);
    return k.pack(group(at(group(at(box(.6, 1, .66, { tone: .3 }), 0, 0, -.08), rear(k, .5, .8, 0, -.41), at(box(.56, .4, .02, { tone: .95 }), 0, .52, .245), at(box(.5, .18, .02, { tone: .12 }), 0, .72, .25), many(box(.02, .024, .012), lamps.filter((_, i) => !on(i)), { tone: .7 }), many(box(.02, .024, .012), lamps.filter((_, i) => on(i)), { kind: k.KIND.signal }),
      many(box(.03, .09, .05), seq(12, i => [X(i), .58, .26]).filter((_, i) => Math.floor(i / 3) % 2), { tone: .55 }), many(box(.03, .09, .05), seq(12, i => [X(i), .58, .26]).filter((_, i) => !(Math.floor(i / 3) % 2)), { kind: k.KIND.signal }), at(box(.56, .28, .02, { tone: .8 }), 0, .2, .245), ...[-.13, .13].map(x => at(group(lieZ(k, .1, .03, { tone: .4 }, 28), lieZ(k, .04, .05, { tone: .95 }, 16)), x, .34, .265)), at(box(.56, .1, .02, { tone: .6 }), 0, .06, .245)), -.3, 0, .06), at(t, .31, 0, .03)));
  },
  // The program is a set of thin cards with tiny magnets: a new feature is a new card, put in by hand.
  'electronic-exchange': k => {
    const { group, at, box, many } = k, sig = { kind: k.KIND.signal }, frame = (x, w) => at(group(box(w, 1.24, .42, { tone: .6 }), rear(k, w - .07, 1.05, 0, -.21), at(box(w + .01, .07, .44, { tone: .85 }), 0, 1.24, 0)), x, 0, -.32), card = (y, z) => at(group(box(.29, .022, .5, { tone: .95 }), many(box(.026, .01, .026), seq(35, i => [-.1 + i % 5 * .05, .022, .21 - Math.floor(i / 5) * .055]), { tone: .15 })), .385, y, z);
    const lamps = seq(30, i => [-.125 + i % 6 * .05, .86 + Math.floor(i / 6) * .055, -.1]), on = i => i === 9 || i === 20, set = desk(k); set.scale.setScalar(.8);
    return k.pack(group(box(1.18, .04, 1, { tone: .35 }), at(group(frame(-.4, .37), frame(0, .41), frame(.4, .37), ...[-.485, -.315].map(x => at(box(.16, 1.1, .02, { tone: .75 }), x, .07, -.105)), many(box(.02, .1, .03), [[-.42, .55, -.09], [-.38, .55, -.09]], { tone: .15 }),
      at(box(.36, .5, .02, { tone: .95 }), 0, .68, -.105), many(box(.032, .034, .02), lamps.filter((_, i) => !on(i)), { accent: 2 }), many(box(.032, .034, .02), lamps.filter((_, i) => on(i)), sig), ...[-.1, 0, .1].map(x => at(lieZ(k, .038, .03, { tone: .2 }, 20), x, .76, -.09)),
      at(box(.37, .04, .28, { tone: .85 }), 0, .5, .02), at(box(.24, .1, .16, { tone: .5 }), 0, .54, .02), at(box(.2, .03, .06, { tone: .15 }), 0, .54, .12), at(box(.18, .1, .012, { tone: .98 }), 0, .63, -.02),
      at(set, -.3, 0, .26), at(box(.31, 1.1, .02, { tone: .1 }), .4, .07, -.105), many(box(.3, .02, .03), seq(16, i => [.4, .1 + i * .066, -.09]), { tone: .8 }), card(.53, .13), card(.2, .02)), 0, .04, .06)));
  },
  // Many times larger than real: 16 gold legs, a gold lid, and gray lines on white ceramic.
  microprocessor: k => {
    const { group, at, box, cyl, many, extrude } = k, x = i => -.42 + i * .12, Y = .2, leg = extrude([[0, .02], [.1, .02], [.125, 0], [.14, -.2], [.12, -.24], [.1, -.2], [.085, -.03], [0, -.03]], .06), legs = many(leg, seq(16, i => [x(i % 8), Y + .06, i < 8 ? .22 : -.22, i < 8 ? -H : H]), { tone: .9 });
    const run = seq(8, i => [[x(i), .056, .43 + i % 3 * .05, 0, 1, 1, .24 - i % 3 * .1], [x(i), .056, -.43 - i % 2 * .05, 0, 1, 1, .24 - i % 2 * .1]]).flat();
    return k.pack(group(box(1.18, .05, 1.18, { tone: .3 }), legs, many(cyl(.045, .045, .01, {}, 16), seq(16, i => [x(i % 8), .05, i < 8 ? .343 : -.343]), { tone: .85 }), many(box(.022, .006, 1), run, { tone: .75 }), many(cyl(.03, .03, .01, {}, 12), run.map(([a, , c, , , , l]) => [a, .05, c + Math.sign(c) * l / 2]), { tone: .85 }),
      at(box(.98, .13, .46, { tone: .98 }), 0, Y, 0), at(box(.36, .02, .34, { accent: 1 }), 0, Y + .13, 0), at(box(.3, .012, .28, { tone: .85 }), 0, Y + .15, 0), many(box(1, .006, .014), seq(12, i => [i % 2 ? .29 : -.29, Y + .13, -.15 + Math.floor(i / 2) * .06, 0, .2, 1, 1]), { tone: .5 }), at(cyl(.035, .035, .012, { tone: .1 }, 14), -.43, Y + .13, .17)));
  },
  // Three sizes, one idea: 8 inch, 5.25 inch, and 3.5 inch in its hard case.
  'floppy-disk': k => {
    const { group, at, box, extrude, turn, washer, T, many } = k, hole = (x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, 7, true); return p; }, slot = (y0, y1, r) => [...arc(0, y1, r, 0, Math.PI, 8), ...arc(0, y0, r, Math.PI, 2 * Math.PI, 8)], sq = (w, h, x = 0, y = 0) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
    const soft = (w, r, notch) => { const c = w / 2, rim = notch ? [[-c, 0], [c, 0], [c, w * .72], [c - .035, w * .72], [c - .035, w * .8], [c, w * .8], [c, w], [-c, w]] : sq(w, w); return group(extrude(rim, .035, { tone: .2 }, [hole(0, c, r), slot(w * .09, w * .28, w * .045), hole(w * .17, c - w * .12, w * .022)]), at(lieZ(k, w * .46, .008, { tone: .6 }, 48), 0, c, 0), at(turn(washer(r, r * .72, .014, { tone: .95 }, 32), H, 0, 0), 0, c, .004), at(lieZ(k, r * .72, .02, { tone: .05 }, 32), 0, c, 0), at(box(w * .42, w * .17, .008, { tone: .95 }), -w * .22, w * .78, .02)); };
    const hard = group(extrude([[-.2, 0], [.2, 0], [.2, .37], [.17, .41], [-.2, .41]], .045, { tone: .5 }), at(box(.21, .13, .056, { tone: .95 }), .01, 0, 0), at(box(.05, .085, .06, { tone: .1 }), .055, .022, 0), at(box(.3, .19, .052, { tone: .9 }), 0, .19, 0), many(box(.24, .012, .058), [[0, .23, 0], [0, .27, 0], [0, .31, 0]], { kind: k.KIND.signal }));
    const stand = (o, x, z, lean = -.16) => at(turn(o, lean, 0, 0), x, .06, z); return k.pack(group(box(1.18, .06, 1.18, { tone: .6 }), stand(soft(.94, .1, false), .1, -.36), stand(soft(.62, .085, true), -.24, .08), stand(hard, .2, .42)));
  },
  // The module of the 3340, cut open: disks, arm and heads never part.
  'winchester-disk': k => {
    const { group, at, box, cyl, revolve, many, tube } = k, y = i => .2 + i * .13, s = .19, d = [.995, -.1], on = (r, t = 0) => [d[0] * r - d[1] * t, d[1] * r + d[0] * t];
    return k.pack(group(revolve([[0, 0], [.52, 0], [.58, .05], [.58, .1], [0, .1]], {}, { tone: .35 }, 56), revolve([[.535, .1], [.575, .1], [.575, .42], [.5, .58], [.28, .66], [0, .675], [0, .65], [.27, .635], [.48, .555], [.535, .405]], { open: 2.3, crease: .7 }, { kind: k.KIND.glass, tone: .85 }, 64),
      at(cyl(.07, .07, .45, { tone: .95 }, 24), 0, .1, 0), many(cyl(.42, .42, .032, {}, 56), seq(3, i => [0, y(i), 0]), { tone: .55 }), many(cyl(.13, .13, .098, {}, 28), seq(3, i => [0, y(i) + .032, 0]), { tone: .92 }), many(cyl(.17, .17, .036, {}, 32), seq(3, i => [0, y(i), 0]), { tone: .3 }),
      at(box(.1, .47, .15, { tone: .3 }), .49, .1, -.05), many(box(.28, .03, .05), seq(3, i => [on(.33)[0], y(i) + .066, on(.33)[1], .1]), { tone: .97 }), many(box(.075, .036, .08), seq(3, i => [on(.21)[0], y(i) + .04, on(.21)[1], .1]), { kind: k.KIND.signal }),
      tube([[-s, .64, s], [-s, .77, s], [-s * .8, .87, s * .8], [0, .89, 0], [s * .8, .87, -s * .8], [s, .77, -s], [s, .64, -s]], .038, { tone: .2 }, 32, 10), many(cyl(.075, .065, .035, {}, 18), [[-s, .645, s], [s, .645, -s]], { tone: .5 })));
  },
  // Plain cabinets and a river of cables that falls into them: the calls change places in memory, so nothing moves that a visitor could see. Only the telephone tells what the cabinets do.
  'digital-exchange': k => {
    const { group, at, box, many, tube, bar } = k, sig = { kind: k.KIND.signal }, X = seq(4, i => -.435 + i * .29), Z = -.36;
    return k.pack(group(box(1.18, .04, 1.16, { tone: .4 }), many(box(.28, .88, .38), X.map(x => [x, .04, Z]), { tone: .65 }), many(box(.23, .7, .02), X.map(x => [x, .09, Z + .19]), { tone: .85 }), many(box(.23, .03, .02), X.map(x => [x, .84, Z + .19]), { tone: .15 }), many(box(.02, .1, .02), X.map(x => [x + .085, .42, Z + .205]), { tone: .2 }), ...X.map(x => rear(k, .23, .7, x, Z - .19)),
      ...seq(9, i => { const x = -.45 + i * .112, z = -.18 - i * .044; return tube([[-.58, 1.17, z], [x - .1, 1.17, z], [x - .025, 1.145, z], [x, 1.07, z], [x, .9, z]], .029, i === 6 ? sig : { tone: i % 2 ? .5 : .9 }, 24, 7); }), ...seq(5, i => tube([[-.58, 1.23, -.555 + i * .06], [0, 1.23, -.555 + i * .06], [.58, 1.23, -.555 + i * .06]], .029, { tone: i % 2 ? .5 : .9 }, 4, 7)),
      ...[-.52, .52].map(x => bar([x, .9, -.56], [x, 1.2, -.56], .016, { tone: .3 })), ...[-.52, -.1, .32, .53].map(x => bar([x, 1.128, -.58], [x, 1.128, x > .3 ? -.3 : -.4], .016, { tone: .3 })),
      at(desk(k, true), -.02, .04, .28), tube([[.18, .08, .05], [.28, .06, .02], [.4, .06, -.02], [.435, .1, -.1], [.435, .14, -.17]], .018, sig, 24, 7)));
  },
};

/** Teletype Model 33 on its stand: keys in front, a roll of paper on top, and the tape punch at its left side. */
function tty(k, holes = true) {
  const { group, at, box, cyl, many, extrude, turn } = k, side = (pts, w, hint) => turn(extrude(pts, w, hint), 0, -H, 0), keys = seq(36, i => [-.2 + i % 9 * .055 + (Math.floor(i / 9) % 2) * .02, .068 + Math.floor(i / 9) * .016, .3 - Math.floor(i / 9) * .055]), tape = [[.16, .2], [.24, .24], ...arc(.26, .17, .07, 1.4, 0, 5), [.33, -.05], [.33, -.32], ...arc(.41, -.36, .08, Math.PI, Math.PI * 1.75, 6)];
  return group(at(box(.5, .05, .52, { tone: .3 }), .06, 0, 0), at(box(.4, .5, .22, { tone: .6 }), .06, .05, -.04), at(group(side([[-.3, 0], [.36, 0], [.36, .05], [.1, .12], [.05, .27], [-.12, .33], [-.3, .33]], .64, { tone: .85 }), many(cyl(.02, .02, .035, {}, 10), keys, { tone: .25 }), at(turn(box(.46, .02, .1, { tone: .15 }), .34, 0, 0), 0, .285, 0),
    at(lieX(k, .1, .5, { tone: .98 }, 28), 0, .4, -.2), at(lieX(k, .03, .58, { tone: .3 }, 12), 0, .4, -.2), ...[-.28, .28].map(x => at(box(.03, .14, .1, { tone: .6 }), x, .3, -.2)), at(turn(band(k, [[.02, .28], [-.01, .38], [-.05, .5], [-.14, .62]], .014, .44, { tone: .98 }), 0, -H, 0), 0, 0, 0)), .08, .55, 0),
    at(group(box(.17, .2, .42, { tone: .75 }), at(box(.12, .05, .16, { tone: .35 }), 0, .2, .06), at(turn(band(k, tape, .014, .075, { kind: k.KIND.signal }), 0, -H, 0), 0, 0, 0), holes && many(box(.022, .022, .01), seq(14, i => [(i * 5 % 3 - 1) * .023, .1 - Math.floor(i / 2) * .06, .338]), { tone: .05 })), -.35, .57, 0));
}

/** Desk telephone with its handset and coiled cord: twelve keys, or the older dial with a dark case. */
function desk(k, keys) {
  const { group, at, box, cyl, many, extrude, turn, tube } = k, [body, grip] = keys ? [.92, .3] : [.3, .15], coil = seq(45, i => [.03 * Math.cos(i * H * .8), .03 * Math.sin(i * H * .8), i / 44]);
  const face = keys ? group(box(.31, .012, .2, { tone: .25 }), many(box(.07, .035, .036), seq(12, i => [(i % 3 - 1) * .092, .008, ((i / 3 | 0) - 1.5) * .047]), { tone: .97 }))
    : group(cyl(.115, .115, .02, { tone: .97 }, 32), many(cyl(.019, .019, .008, {}, 10), seq(10, i => [Math.sin(i * .56 - .3) * .083, .018, Math.cos(i * .56 - .3) * .083]), { tone: .1 }), cyl(.045, .045, .03, { tone: .6 }, 18));
  return group(turn(extrude([[-.25, 0], [.25, 0], [.25, .06], [.06, .17], [-.05, .2], [-.25, .2]], .46, { tone: body }), 0, -H, 0), at(turn(face, .525, 0, 0), 0, .113, .158), many(box(.09, .06, .1), [[-.15, .2, -.14], [.15, .2, -.14]], { tone: .6 }),
    at(extrude([[-.28, .2], [-.28, .29], [-.21, .34], [.21, .34], [.28, .29], [.28, .2], [.14, .2], [.12, .27], [-.12, .27], [-.14, .2]], .12, { tone: grip }), 0, .02, -.14), tube(coil.map(([a, b, t]) => [-.29 - .05 * Math.sin(t * 3.1) + a, .24 * (1 - t) ** 2 + .035 + b, -.12 + t * .36]), .012, { tone: grip }, 130, 5));
}
