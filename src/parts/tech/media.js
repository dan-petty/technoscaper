// Plugs, screens, simple processors, and the ideas behind sound, video, keys and chains.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), screen = (k, tone = .3) => ({ kind: k.KIND.screen, tone }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint, seg = 5) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, -d / 2), hint);
/** Cylinder or cone along z, centered on the origin: r1 at the front, r2 at the back. */
const rod = (k, r1, r2, l, hint, seg = 28) => { const m = k.cyl(r1, r2, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** Four bars around an opening, bottom edge on y = 0. */
const frame = (k, w, h, d, b, hint) => [k.at(k.box(w, b, d, hint), 0, 0, 0), k.at(k.box(w, b, d, hint), 0, h - b, 0), ...[-1, 1].map(s => k.at(k.box(b, h - 2 * b, d, hint), s * (w - b) / 2, b, 0))];
/** One link of a chain in the x-y plane. */
const link = (k, w, h, r, hint) => { const q = h / 2 - r, L = w / 2 - r - q, arc = (s, a) => times(9, i => [s * L + Math.cos(a + i / 8 * Math.PI) * q, Math.sin(a + i / 8 * Math.PI) * q]); const p = [...arc(1, -H), ...arc(-1, H)]; return k.tube([...p, p[0]].map(([x, y]) => [x, y, 0]), r, hint, 48, 8); };

export default {
  usb: k => {
    const { group, at, box, many, tube, bar, ball, cyl, turn } = k, gold = t(.6, 2), a = [[0, .34, -.36], [0, 1.02, -.36]];
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.85)), // the large plug: a metal shell with a tongue in it
      at(group(box(.4, .02, .34, t(.75)), at(box(.4, .02, .34, t(.75)), 0, .17, 0), ...[-1, 1].map(s => at(box(.02, .15, .34, t(.6)), s * .19, .02, 0)), at(box(.36, .055, .3, t(.12)), 0, .095, 0), many(box(.045, .012, .2), times(4, i => [-.12 + i * .08, .083, .05]), gold), at(k.slab(.5, .24, .36, .05, t(.2)), 0, -.03, -.34)), -.26, .1, .32), tube([[-.26, .19, -.2], [-.26, .19, -.34], [-.36, .1, -.46], [-.6, .09, -.48]], .045, t(.2), 24, 10),
      at(group(at(rod(k, .055, .055, .24, t(.75)), -.1, .055, 0), at(rod(k, .055, .055, .24, t(.75)), .1, .055, 0), at(box(.2, .11, .24, t(.75)), 0, 0, 0), at(box(.2, .05, .01, t(.08)), 0, .03, .121), at(k.slab(.36, .17, .3, .06, t(.35)), 0, -.03, -.26)), .34, .1, .38), tube([[.34, .15, 0], [.34, .15, -.1], [.44, .1, -.2], [.6, .09, -.22]], .032, t(.35), 24, 10),
      // the sign with three branches: a ball, a point, a circle and a square
      at(ball(.075, sig(k)), 0, .16, -.36), bar([0, .1, -.36], [0, 1.1, -.36], .024, sig(k), 10), at(cyl(.075, .001, .16, sig(k), 20), 0, 1.08, -.36), bar([0, .36, -.36], [-.24, .58, -.36], .022, sig(k), 10), bar([-.24, .57, -.36], [-.24, .74, -.36], .022, sig(k), 10), at(turn(cyl(.065, .065, .05, sig(k), 24), H, 0, 0), -.24, .8, -.385), bar([0, .5, -.36], [.24, .7, -.36], .022, sig(k), 10), bar([.24, .69, -.36], [.24, .84, -.36], .022, sig(k), 10), at(box(.12, .12, .05, sig(k)), .24, .84, -.36)));
  },
  'pci-express': k => {
    const { group, at, box, many, tube, cyl } = k, z = -.22;
    return k.pack(group(at(box(1.2, .05, 1.2, t(.45, 3)), 0, 0, 0), at(box(1.0, .1, .11, t(.1)), .04, .05, z), at(box(.3, .1, .09, t(.95)), -.31, .05, z - .24), // the card with its contacts
      at(box(.94, .56, .03, t(.35)), .06, .24, z), many(box(.02, .1, .036), times(30, i => [-.37 + i * .03, .14, z]), t(.6, 2)), at(box(.03, .74, .16, t(.8)), .545, .12, z + .03), at(box(.26, .26, .05, t(.1)), .02, .4, z + .035), at(box(.2, .2, .02, t(.7)), .02, .43, z + .065), many(box(.09, .12, .03), [[-.26, .4, z + .03], [-.26, .56, z + .03], [.3, .4, z + .03], [.3, .56, z + .03]], t(.12)),
      at(box(.46, .05, .4, t(.85)), 0, .05, .34), at(box(.3, .05, .26, t(.55)), 0, .1, .34), ...times(8, i => { const x = -.32 + i * .1, e = -.19 + i * .054; return tube([[x, .068, z + .06], [x, .068, z + .14], [e, .068, .06], [e, .068, .14]], .011, sig(k, i % 2 ? 2 : 0), 14, 6); }),
      many(cyl(.03, .03, .1, {}, 14), [[-.5, .05, .1], [-.5, .05, .22], [-.5, .05, .34], [.48, .05, .2], [.48, .05, .32]], t(.8))));
  },
  // Cut open on the right side: the beams run from the gun to one point of the screen.
  'cathode-ray-tube': k => {
    const { group, at, box, bar, many, washer, turn } = k, y = .62, gun = [-.03, 0, .03], hit = [.16, y + .14, .4];
    const wall = k.revolve([[.07, 0], [.07, .3], [.13, .42], [.3, .66], [.46, .86], [.44, .87], [.28, .68], [.105, .43], [.045, .3], [.045, 0]], { open: 2.2, start: .6 }, glass(k, .55), 48);
    return k.pack(group(k.slab(1.25, .06, 1.25, .05, t(.8)), turn(group(at(box(.6, .16, .1, t(.25)), 0, .06, .3), at(box(.12, .46, .1, t(.25)), 0, .06, -.36), at(turn(wall, H, 0, 0), 0, y, -.46), // the screen
      at(plate(k, 1.02, .86, .05, .12, t(.25)), 0, y - .43, .42), at(plate(k, .9, .74, .05, .1, screen(k, .35)), 0, y - .37, .45), many(box(.74, .012, .012), times(9, i => [0, y - .28 + i * .065, .478]), sig(k)),
      ...[0, .055, .11].map(q => at(turn(washer(.165, .1, .04, t(.5, 2), 36), H, 0, 0), 0, y, -.2 + q)), at(rod(k, .1, .1, .07, t(.15)), 0, y, -.48), at(rod(k, .03, .03, .14, t(.8)), 0, y, -.39), ...gun.map((x, i) => bar([x, y, -.32], hit, .012, sig(k, i), 8))), 0, -.6, 0)));
  },
  'liquid-crystal-display': k => {
    const { group, at, box, many, lattice } = k, W = .78, HH = .86, Z = [-.48, -.24, 0, .24, .48], seg = (x, y, w, h) => [box(w, h, .02, t(.05)), x, y];
    const eight = x => [[0, .3, .13, .035], [0, .145, .13, .035], [0, -.01, .13, .035], [-.075, .17, .035, .13], [.075, .17, .035, .13], [.075, .02, .035, .13], ...(x ? [[-.075, .02, .035, .13]] : [])].map(([a, b, w, h]) => { const [m, u, v] = seg(a, b, w, h); return at(m, (x ? .15 : -.15) + u, .4 + v, Z[4] + .035); });
    return k.pack(group(k.slab(1.1, .05, 1.2, .05, t(.7)), at(box(W, HH, .06, { kind: k.KIND.signal, tone: .95 }), 0, .05, Z[0]), many(box(W, .03, .07), [[0, .05, Z[0]], [0, .05 + HH, Z[0]]], t(.3)),
      ...frame(k, W, HH, .03, .03, t(.2)).map(m => (m.position.y += .05, m.position.z = Z[1], m)), many(box(.022, HH - .06, .016), times(13, i => [-.33 + i * .055, .08, Z[1]]), t(.3)), // the first filter
      ...frame(k, W, HH, .03, .03, t(.55, 1)).map(m => (m.position.y += .05, m.position.z = Z[2], m)), many(box(.012, HH - .06, .012), times(6, i => [-.27 + i * .108, .08, Z[2]]), t(.55, 1)), many(box(W - .06, .012, .012), times(7, i => [0, .16 + i * .108, Z[2]]), t(.55, 1)),
      many(box(.05, HH - .02, .02), times(5, i => [-.33 + i * .165, .06, Z[3]]), t(.55, 1)), many(box(.05, HH - .02, .02), times(5, i => [-.275 + i * .165, .06, Z[3]]), t(.55, 3)), many(box(.05, HH - .02, .02), times(4, i => [-.22 + i * .165, .06, Z[3]]), t(.55, 2)),
      at(plate(k, W, HH, .03, .04, t(.85)), 0, .05, Z[4]), ...frame(k, W + .06, HH + .06, .05, .06, t(.2)).map(m => (m.position.y += .02, m.position.z = Z[4], m)), ...eight(0), ...eight(1)));
  },
  'oled-display': k => {
    const { group, at, box, many } = k, on = i => [1, 2, 6, 7, 8, 9, 12, 13, 14, 18, 19, 23].includes(i), P = times(25, i => [-.4 + (i % 5) * .2, 0, -.44 + Math.floor(i / 5) * .16]), Y = [.05, .14, .23, .32, .41], hue = [0, 1, 3];
    return k.pack(group(at(box(1.2, .05, 1.2, t(.2)), 0, 0, 0), ...[[1.1, 1.14, .8], [1.1, 1.0, .5], [1.1, .9, .62], [1.1, .82, .75]].map(([w, d, tone], i) => at(box(w, .06, d, i === 1 ? t(.5, 1) : i === 2 ? t(.55, 2) : t(tone)), 0, Y[i], -.57 + d / 2)), at(box(1.1, .03, .82, t(.06)), 0, Y[4] - .03, -.16),
      ...hue.map((a, j) => many(box(.13, .05, .1), P.filter((_, i) => on(i) && i % 3 === j).map(([x, , z]) => [x, Y[4], z]), sig(k, a))), many(box(.13, .012, .1), P.filter((_, i) => !on(i)).map(([x, , z]) => [x, Y[4], z]), t(.2)),
      many(box(.012, .2, .012), P.filter((_, i) => on(i)).map(([x, , z], i) => [x, Y[4] + .08, z]), sig(k))));
  },
  'risc-processor': k => {
    const { group, at, box, many } = k, X = i => -.44 + i * .147, Z = r => -.36 + r * .24, cell = [], one = [], last = [];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) (i === 2 ? one : i === 4 ? last : cell).push([X(i + r) - .02, .19, Z(r)]);
    return k.pack(group(k.slab(1.3, .05, 1.2, .04, t(.45, 3)), at(box(1.14, .1, 1.04, t(.15)), 0, .06, 0), at(box(1.06, .02, .96, t(.7)), 0, .16, 0), many(box(.035, .05, .07), times(22, i => [-.5 + (i % 11) * .1, .05, i < 11 ? -.55 : .55]), t(.85)), many(box(.07, .05, .035), times(20, i => [i < 10 ? -.6 : .6, .05, -.45 + (i % 10) * .1]), t(.85)),
      many(box(.128, .1, .15), cell, t(.92)), many(box(.128, .17, .15), one, t(.55, 1)), many(box(.128, .1, .15), last, sig(k)), many(box(1.03, .012, .008), times(3, i => [0, .18, Z(i) + .12]), t(.3))));
  },
  'public-key-cryptography': k => {
    const { group, at, box, cyl, many, tube, turn, washer } = k;
    const key = (hint, teeth) => group(washer(.17, .09, .06, hint, 36), at(box(.05, .06, .5, hint), 0, 0, .4), ...teeth.map(([z, w]) => at(box(w, .06, .05, hint), .02 + w / 2, 0, z)));
    return k.pack(group(k.slab(1.3, .05, 1.2, .06, t(.85)), at(box(.6, .5, .26, t(.55, 2)), 0, .05, -.28), at(box(.62, .06, .28, t(.35)), 0, .05, -.28), at(box(.62, .06, .28, t(.35)), 0, .49, -.28), at(rod(k, .065, .065, .02, t(.06)), 0, .36, -.145), at(box(.05, .14, .02, t(.06)), 0, .2, -.145),
      tube([[-.2, .5, -.28], [-.2, .92, -.28], [-.17, 1.06, -.28], [-.08, 1.14, -.28], [.04, 1.14, -.28], [.13, 1.06, -.28], [.16, .94, -.28], [.16, .8, -.28]], .05, t(.65), 44, 12), at(turn(key(t(.96), [[.5, .1], [.6, .07]]), 0, -.35, 0), -.34, .06, .02), at(turn(key(sig(k, 1), [[.44, .07], [.53, .12], [.62, .07]]), 0, .35, 0), .3, .06, .02)));
  },
  mp3: k => {
    const { group, at, box, cyl, ball, many, tube, turn, washer } = k, loud = [.2, .34, .78, .3, .5, .92, .4, .62, .28, .44, .7, .24], keep = h => h >= .4, X = i => -.55 + i * .1;
    return k.pack(group(k.slab(1.3, .05, 1.2, .06, t(.85)), ...loud.map((h, i) => at(box(.07, h, .1, keep(h) ? sig(k, 1) : t(.78)), X(i), .05, -.42)),
      at(turn(group(k.slab(.42, .09, .66, .06, t(.92)), at(box(.32, .015, .2, screen(k)), 0, .09, -.17), ...[.05, .1, .07, .12].map((d, i) => at(box(.035, .012, d, sig(k)), -.09 + i * .06, .1, -.1 - d / 2)), at(washer(.14, .055, .02, t(.6), 36), 0, .09, .14), at(cyl(.05, .05, .02, t(.35), 24), 0, .09, .14)), 0, .3, 0), -.2, .05, .16),
      tube([[-.08, .1, -.15], [.02, .1, -.22], [.18, .08, -.16], [.24, .08, .06], [.36, .08, .14], [.42, .08, .3], [.38, .13, .36]], .012, t(.1), 40, 6), tube([[.24, .08, .06], [.3, .08, .02], [.42, .08, -.02], [.5, .08, .06], [.52, .13, .14]], .012, t(.1), 30, 6), ...[[.38, .4], [.52, .18]].map(([x, z]) => at(group(at(ball(.065, t(.95), 18), 0, .07, 0), at(turn(cyl(.07, .06, .03, t(.3), 20), H, 0, 0), 0, .07, .03)), x, .05, z))));
  },
  // A block of a later picture is there only when it changed.
  'video-compression': k => {
    const { group, at, box, many } = k, Z = [-.42, -.02, .38], N = 6, M = 5, W = .92, HH = .8, cell = (i, j, z) => [-W / 2 + (i + .5) * W / N, .1 + j * HH / M, z], sun = (i, j) => i === 1 && j === 3, hill = (i, j) => j < [1, 2, 3, 2, 1, 2][i], all = times(N * M, q => [q % N, Math.floor(q / N)]);
    const b = box(W / N - .015, HH / M - .015, .05), put = (l, z, h) => many(b, l.map(([i, j]) => cell(i, j, z)), h), moved = [[2, 3], [1, 3], [2, 4], [1, 4]];
    return k.pack(group(k.slab(1.2, .05, 1.2, .05, t(.7)), ...Z.flatMap((z, n) => frame(k, W + .1, HH + .1, .04, .045, t(n ? .3 : .15)).map(m => (m.position.y += .05, m.position.z = z, m))),
      put(all.filter(([i, j]) => hill(i, j)), Z[0], t(.5, 3)), put(all.filter(([i, j]) => sun(i, j)), Z[0], sig(k, 2)), put(all.filter(([i, j]) => !hill(i, j) && !sun(i, j)), Z[0], t(.9)), put(moved.slice(1, 2), Z[1], t(.9)), put(moved.slice(0, 1), Z[1], sig(k, 2)), put([[3, 3]], Z[2], sig(k, 2)), put([[2, 3]], Z[2], t(.9))));
  },
  webassembly: k => {
    const { group, at, box, many, ball, tube } = k, z = -.12, W = 1.1, HH = 1.0, in1 = (y, a) => tube([[-.6, y, .42], [-.45, y, .42], [-.3, y + .04, .3], [-.24, .62, .06]], .014, sig(k, a), 20, 6);
    return k.pack(group(k.slab(1.3, .05, 1.2, .05, t(.75)), at(plate(k, W, HH, .06, .05, t(.95)), 0, .05, z - .06), ...frame(k, W, HH, .16, .035, t(.25)).map(m => (m.position.y += .05, m.position.z = z + .02, m)), at(box(W - .07, .12, .13, t(.45)), 0, .05 + HH - .155, z + .02), ...[0, 1, 2].map(i => at(ball(.028, i ? t(.9) : t(.55, 1), 14), -.45 + i * .08, .05 + HH - .095, z + .1)),
      // the stack: the last block goes on top
      ...times(5, i => at(box(.36, .085, .2, i === 4 ? sig(k, 1) : t(.55, i % 2 ? 2 : 1)), .26, .1 + i * .11 + (i === 4 ? .06 : 0), z + .14)), at(box(.44, .3, .1, t(.5, 1)), -.24, .32, z + .06), at(box(.12, .06, .11, t(.95)), -.24, .565, z + .06), many(box(.05, .1, .04), [[-.36, .42, z + .11], [-.24, .42, z + .11], [-.12, .42, z + .11]], t(.95)),
      ...[.1, .2, .3].map((y, i) => at(box(.3, .05, .22, t([.95, .6, .85][i])), -.42, y - .04, .42)), in1(.32, 0)));
  },
  'vector-database': k => {
    const { group, at, box, bar, ball, many, cyl } = k, S = .46, y0 = .24, c = [-1, 1], q = [.12, .82, .1], near = [[.34, 1.0, .22], [-.12, .98, .2], [.3, .62, -.06], [-.04, .6, .3]];
    const far = [[-.33, .4, -.3], [-.2, .34, -.2], [-.36, .52, -.12], [-.28, .42, -.05], [.34, .36, .3], [.24, .32, .2], [.36, .48, .16], [-.3, 1.02, -.32], [-.2, 1.08, -.2], [-.36, .92, -.22], [.3, 1.04, -.34], [.2, .94, -.36], [-.14, .5, .34], [-.24, .6, .36]], e = t(.35);
    return k.pack(group(cyl(.64, .64, .05, t(.35), 48), at(cyl(.62, .62, .06, t(.9), 48), 0, .05, 0), at(cyl(.64, .64, .05, t(.35), 48), 0, .11, 0), at(cyl(.62, .62, .06, t(.9), 48), 0, .16, 0), ...c.flatMap(a => c.flatMap(b => [bar([a * S, y0, b * S], [a * S, y0 + 2 * S, b * S], .012, e, 6), ...[0, 2 * S].flatMap(h => (b > 0 ? [bar([-S, y0 + h, a * S], [S, y0 + h, a * S], .012, e, 6), bar([a * S, y0 + h, -S], [a * S, y0 + h, S], .012, e, 6)] : []))])),
      many(ball(.055, {}, 14), far, t(.7)), many(ball(.07, {}, 16), near, t(.55, 1)), at(ball(.095, sig(k, 2), 20), ...q), ...near.map(n => bar(q, n, .02, sig(k), 8))));
  },
  blockchain: k => {
    const { group, at, box, many } = k, X = [-.6, -.2, .2, .6], hue = [1, 2, 3, 1], block = i => group(box(.26, .34, .5, t(.92)), at(box(.27, .05, .51, t(.55, hue[i])), 0, .04, 0), ...(i ? [at(box(.27, .05, .51, t(.55, hue[i - 1])), 0, .26, 0)] : []), many(box(.17, .012, .025), times(4, j => [0, .34, -.14 + j * .09]), t(.4)));
    return k.pack(group(k.slab(1.55, .05, .9, .05, t(.7)), ...X.map((x, i) => at(block(i), x, .05, 0)), ...X.slice(1).map(x => at(link(k, .3, .13, .024, t(.3)), x - .2, .19, .28))));
  },
};
