// Software models, second half: from the web age to today. Each abstract thing gets the one object that an engineer would draw for it.
const H = Math.PI / 2, TAU = Math.PI * 2;
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .5, accent });
const span = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const arc = (r, a, b, n = 16, x = 0, y = 0) => span(n + 1, i => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
const round = (w, h, r, x = 0, y = 0) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sy, q]) => arc(r, q * H, (q + 1) * H, 5, x + sx * (w / 2 - r), y + sy * (h / 2 - r)));
/** Cylinders that lie along z or along x, with the middle at the origin. */
const rollZ = (k, r, len, hint, seg = 24, r2 = r) => { const m = k.cyl(r, r2, len, hint, seg); m.geometry.translate(0, -len / 2, 0).rotateX(H); return m; };
const rollX = (k, r, len, hint, seg = 24, r2 = r) => { const m = k.cyl(r, r2, len, hint, seg); m.geometry.translate(0, -len / 2, 0).rotateZ(-H); return m; };
/** Ring that stands and faces +z. */
const hoop = (k, R, r, hint, seg = 32) => k.mesh(new k.T.TorusGeometry(R, r, 8, seg), hint);
/** A flat shape seen from above, [x, z] points, on y = 0. */
const flat = (k, pts, h, hint) => { const m = k.extrude(pts.map(([x, z]) => [x, -z]), h, hint); m.geometry.translate(0, 0, h / 2).rotateX(-H); return m; };
/** Extrude an outline [z, y] along x. */
const side = (k, pts, w, hint, holes = []) => { const m = k.extrude(pts.map(([z, y]) => [-z, y]), w, hint, holes.map(h => h.map(([z, y]) => [-z, y]))); m.geometry.rotateY(H); return m; };
/** Block letters, about 1 high and centred. */
const LETTER = {
  L: [[[-.36, -.5], [.36, -.5], [.36, -.24], [-.08, -.24], [-.08, .5], [-.36, .5]]],
  A: [[[-.46, -.5], [-.19, -.5], [-.12, -.28], [.12, -.28], [.19, -.5], [.46, -.5], [.16, .5], [-.16, .5]], [[-.06, -.07], [.06, -.07], [0, .2]]],
  M: [[[-.48, -.5], [-.22, -.5], [-.22, .06], [0, -.24], [.22, .06], [.22, -.5], [.48, -.5], [.48, .5], [.25, .5], [0, .14], [-.25, .5], [-.48, .5]]],
  H: [[[-.4, -.5], [-.13, -.5], [-.13, -.13], [.13, -.13], [.13, -.5], [.4, -.5], [.4, .5], [.13, .5], [.13, .12], [-.13, .12], [-.13, .5], [-.4, .5]]],
  E: [[[-.35, -.5], [.35, -.5], [.35, -.26], [-.08, -.26], [-.08, -.11], [.26, -.11], [.26, .11], [-.08, .11], [-.08, .26], [.35, .26], [.35, .5], [-.35, .5]]],
  P: [[[-.36, -.5], [-.09, -.5], [-.09, -.17], [.14, -.17], [.38, .03], [.38, .3], [.14, .5], [-.36, .5]], [[-.09, .05], [.05, .05], [.11, .1], [.11, .23], [.05, .28], [-.09, .28]]],
};
const letter = (k, c, size, depth, hint) => { const [o, ...holes] = LETTER[c].map(l => l.map(([x, y]) => [x * size, y * size])); return k.extrude(o, depth, hint, holes); };

export default {
  // Eight puppets on one cross: seven stand as they should, and the string of the eighth is cut. It still has its old switch.
  'configuration-management': k => {
    const { group, at, box, bar, ball, tube, turn, many, pack } = k, W = .19, h = .34, D = .24, X = [-.44, -.17, .1, .37], Z = [-.26, .22], wood = { tone: .6, accent: 3 }, thread = { tone: .15 }, y = 1.2, bad = [X[3], Z[1]];
    const good = Z.flatMap(z => X.map(x => [x, z])).filter(([x, z]) => x !== bad[0] || z !== bad[1]), face = (list, z = 0) => list.flatMap(([a, b]) => [.05, .115, .18].map(v => [a, v, b + z]));
    const server = group(box(W, h, D, { tone: .85 }), many(box(W - .05, .035, .02), face([[0, 0]], D / 2), { tone: .15 }), at(box(.07, .055, .025, sig(k, 1)), 0, .255, D / 2), at(box(.02, .16, .12, { tone: .3 }), W / 2 + .005, .09, 0), bar([W / 2 + .01, .17, 0], [W / 2 + .11, .3, 0], .02, { tone: .6 }, 8), at(ball(.042, { accent: 1, tone: .5 }, 12), W / 2 + .11, .31, 0));
    return pack(group(box(1.16, .06, .86, { tone: .5 }), many(box(W, h, D), good.map(([x, z]) => [x, .06, z]), { tone: .85 }), many(box(W - .05, .035, .02), face(good, D / 2).map(([a, b, c]) => [a, b + .06, c]), { tone: .15 }), many(box(.07, .055, .025), good.map(([x, z]) => [x, .315, z + D / 2]), sig(k, 2)),
      at(turn(turn(server, 0, .5, 0), 0, 0, -.13), bad[0] - .01, .085, bad[1] + .04),
      at(box(.94, .05, .075, wood), -.035, y, -.02), many(box(.075, .05, .6), [[-.31, y + .05, -.02], [.24, y + .05, -.02]], wood), good.map(([x, z]) => bar([x < 0 ? -.31 : .24, y + .05, z < 0 ? -.29 : .25], [x, .06 + h, z], .012, thread, 5)), tube([[.24, y + .05, .25], [.27, 1.08, .26], [.24, .95, .27], [.3, .85, .29], [.36, .84, .3]], .012, thread, 12, 5)));
  },
  // The address is larger than the house, and for once a number can spell what the house is.
  ipv6: k => {
    const { group, at, box, cyl, tube, many, pack, KIND } = k, c = .0365, glyph = { 2: ['###', '  #', '###', '#', '###'], 0: ['###', '# #', '# #', '# #', '###'], 1: ['##', ' #', ' #', ' #', '###'], 8: ['###', '# #', '###', '# #', '###'], ':': ['', '#', '', '#', ''], b: ['#', '#', '###', '# #', '###'], d: ['  #', '  #', '###', '# #', '###'], c: ['###', '#', '#', '#', '###'], a: ['###', '  #', '###', '# #', '###'], f: ['###', '#', '##', '#', '#'], e: ['###', '# #', '###', '#', '###'] };
    const write = (text, x, y) => [...text].flatMap(ch => { const g = glyph[ch], out = g.flatMap((row, r) => [...row.matchAll(/#+/g)].map(m => [x + (m.index + m[0].length / 2) * c, y - r * c, .022, 0, m[0].length, 1, 1])); x += (ch === ':' ? 2 : 4) * c; return out; });
    const y = .62, z = .02, cup = group(cyl(.075, .1, .15, { tone: .95 }, 20), at(cyl(.11, .11, .02, { tone: .95 }, 20), 0, -.02, 0), at(cyl(.082, .082, .012, { tone: .1 }, 20), 0, .143, 0), tube([[.08, .12, 0], [.16, .12, 0], [.15, .05, 0], [.08, .04, 0]], .018, { tone: .95 }, 12, 6));
    return pack(group(box(1.16, .06, 1.1, { kind: KIND.ground, tone: .6 }), at(box(1.16, .015, .3, { tone: .5 }), 0, .06, .38), at(box(.74, .46, .5, { tone: .85 }), 0, .06, -.2), at(box(.8, .04, .56, { tone: .35 }), 0, .52, -.2),
      at(box(.15, .27, .02, { tone: .2 }), -.24, .06, .055), at(box(.36, .2, .02, sig(k)), .12, .13, .055), many(box(.02, .2, .03), [[.03, .13, .058], [.21, .13, .058]], { tone: .2 }), at(box(.02, .2, .26, { kind: KIND.glass, tone: .4 }), .375, .15, -.2),
      many(side(k, [[0, .1], [.17, 0], [.17, -.025], [0, .075]], .08), span(9, i => [-.32 + i * .08, .38, .06]).filter((_, i) => i % 2 === 0), { accent: 1, tone: .5 }), many(side(k, [[0, .1], [.17, 0], [.17, -.025], [0, .075]], .08), span(9, i => [-.32 + i * .08, .38, .06]).filter((_, i) => i % 2), { tone: .97 }),
      many(box(.05, .1, .05), [[-.3, .56, -.04], [.3, .56, -.04]], { tone: .3 }), at(box(1.18, .54, .07, { tone: .12 }), 0, y, z - .04), many(box(c, c, .016), [...write('2001:db8', -.53, y + .42), ...write('::cafe', -.53, y + .18)], { ...sig(k), eachId: false }), at(cup, .4, y + .575, -.05)));
  },
  // The padlock hangs on the pipe itself, and the certificate leans on the padlock.
  tls: k => {
    const { group, at, box, extrude, tube, turn, many, pack } = k, lock = { accent: 3, tone: .6 }, x = -.16;
    const shackle = tube([[-.19, .4, 0], [-.19, .62, 0], ...arc(.19, Math.PI, 0, 8, 0, .66).map(([a, b]) => [a, b, 0]), [.19, .62, 0], [.19, .4, 0]], .05, { tone: .7 }, 40);
    return pack(group(at(group(at(extrude(round(.66, .46, .07, 0, .23), .3, lock), 0, 0, 0), shackle, at(rollZ(k, .06, .04, { tone: .1 }), 0, .27, .15), at(box(.05, .14, .04, { tone: .1 }), 0, .1, .15)), x, 0, 0),
      at(rollZ(k, .125, 1.1, { tone: .4 }), x, .63, 0), many(rollZ(k, .15, .07), [[x, .63, .5], [x, .63, -.5]], { tone: .75 }), at(rollZ(k, .06, .08, sig(k)), x, .63, .55),
      at(turn(group(box(.4, .54, .02, { tone: .97 }), many(box(.28, .03, .012), [.44, .37, .3].map(y => [0, y, .012]), { tone: .3 }), at(rollZ(k, .075, .03, { accent: 1, tone: .5 }, 16), .06, .15, .02), many(box(.035, .12, .015), [[.03, 0, .02], [.09, 0, .02]], { accent: 1, tone: .5 })), -.12, .35, 0), .36, .01, .34)));
  },
  // The parliament of Paxos. Three hands of five are enough for the light.
  consensus: k => {
    const { group, at, box, cyl, turn, ball, extrude, weld, pack } = k, R = .44, hand = () => group(cyl(.045, .04, .5, { tone: .85 }, 12), cyl(.075, .07, .3, { tone: .97 }, 12),
      at(weld(group(at(extrude(round(.18, .15, .04, 0, .075), .06), 0, 0, 0), ...[-.07, -.024, .023, .07].map((x, i) => at(box(.036, [.1, .14, .13, .09][i], .055), x, .13, 0)), at(turn(box(.04, .13, .055), 0, 0, .8), -.07, .03, 0)), { tone: .85 }), 0, .46, 0));
    const seat = (i, up) => { const t = Math.PI * 1.25 + (i - 2) * .72; return at(turn(group(box(.26, .2, .22, { tone: .6 }), at(box(.26, .5, .07, { tone: .7 }), 0, 0, -.13), up ? at(turn(hand(), 0, t - H + .45, 0), 0, .2, -.02) : at(box(.2, .04, .16, { tone: .97 }), 0, .2, .01)), 0, H - t, 0), Math.cos(t) * R, .1, Math.sin(t) * R); };
    return pack(group(cyl(.58, .58, .05, { tone: .5 }), at(cyl(.52, .52, .05, { tone: .8 }), 0, .05, 0), [1, 0, 1, 0, 1].map((u, i) => seat(i, u)),
      at(cyl(.1, .1, .04, { tone: .6 }, 20), 0, .1, 0), at(cyl(.05, .045, .22, { tone: .9 }, 16), 0, .14, 0), at(cyl(.05, .12, .06, { tone: .3 }, 20), 0, .36, 0), at(ball(.09, sig(k), 16), 0, .47, 0)));
  },
  // An own penguin, not the drawing of Larry Ewing. It stands on a floppy disk, turned to the viewer.
  linux: k => {
    const { group, at, turn, ball, box, slab, cyl, KIND } = k, tone = (v, accent = 0) => ({ tone: v, accent }), dark = tone(.2), white = tone(.98), beak = { kind: KIND.signal, tone: .6 };
    const egg = (r, hint, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = ball(r, hint, 36); o.scale.set(sx, sy, sz); return at(o, x, y, z); };
    const foot = s => at(turn(group(egg(.13, beak, 0, .035, .06, .85, .3, 1.35)), 0, s * .35, 0), s * .16, 0, .14), wing = s => at(turn(group(egg(.24, dark, 0, -.2, 0, .3, 1.1, .62)), .12, 0, s * .32), s * .27, .68, 0);
    const bird = group(egg(.33, dark, 0, .42, 0, 1, 1.25, .92), egg(.29, white, 0, .38, .085, .9, 1.18, .86), egg(.215, dark, 0, .93, 0, 1, 1.05, 1), ...[-1, 1].flatMap(s => [foot(s), wing(s), egg(.075, white, s * .078, .98, .16, .9, 1.2, .7), egg(.034, tone(.05), s * .062, .97, .212, .9, 1.2, .7)]), egg(.09, beak, 0, .875, .2, 1.15, .5, 1.25));
    return k.pack(group(slab(1.24, .07, 1.24, .05, tone(.55, 1)), at(box(.62, .02, .36, tone(.9)), .06, .07, -.44), at(box(.13, .024, .24, tone(.3)), .2, .07, -.44), at(box(.94, .012, .3, white), 0, .07, .45), ...[0, 1, 2].map(i => at(box(.78 - i * .16, .006, .025, tone(.4)), -i * .08, .082, .37 + i * .08)),
      at(turn(bird, 0, .5, 0), 0, .08, -.12)));
  },
  'lamp-stack': k => {
    const { group, at, box, turn, many, pack } = k, S = .31, base = .22;
    const cube = (c, i, a) => { const paint = i % 2 ? { accent: 2, tone: .3 } : { accent: 1, tone: .5 }; return at(turn(group(box(S, S, S, { tone: .8 }), [0, H].map(r => turn(group(at(box(S * .84, S * .84, .01, { tone: .97 }), 0, S * .08, S / 2), at(letter(k, c, S * .7, .024, paint), 0, S / 2, S / 2 + .012)), 0, r, 0))), 0, a, 0), 0, base + i * S, 0); };
    return pack(group(at(box(.94, base, .84, { tone: .82 }), -.02, 0, 0), at(box(.02, base - .06, .72, { tone: .12 }), .45, .03, 0), at(box(.02, base - .1, .5, { tone: .3, accent: 3 }), .46, .05, -.08), many(box(.05, .035, .12), [[.47, .16, -.2], [.47, .16, 0]], { tone: .85 }), many(box(.05, .1, .02), [[.47, .06, -.24], [.47, .06, -.14], [.47, .06, .02]], { tone: .1 }),
      many(box(.3, .055, .02), [[-.28, .16, .42], [-.28, .08, .42]], { tone: .25 }), at(box(.26, .02, .02, { tone: .2 }), .08, .17, .42), at(box(.05, .05, .02, sig(k, 2)), .28, .07, .42), [['P', .12], ['M', -.14], ['A', .08], ['L', -.2]] /* from the bottom: the name reads down */.map(([c, a], i) => cube(c, i, a))));
  },
  // The origin stands in the middle, with small copies of it in the cities. The copies answer, and the lines to the middle stay dark.
  cdn: k => {
    const { group, at, box, bar, many, pack, KIND } = k, y = .12, spots = [[-.42, .4], [-.46, -.08], [-.38, -.43], [.06, -.45], [.45, -.38], [.44, .1], [.36, .43], [-.02, .42]], land = { kind: KIND.ground, tone: .6 };
    const rack = (w, h) => box(w, h, w, { tone: .82 });
    return pack(group(box(1.16, .06, 1.16, { kind: KIND.water, tone: .5 }), flat(k, [[-.55, -.55], [-.2, -.55], [-.14, -.4], [-.22, -.2], [-.05, -.2], [.2, -.24], [.26, .1], [.12, .24], [-.2, .2], [-.3, .1], [-.55, .12]], y, land), flat(k, [[-.08, -.56], [.56, -.56], [.56, -.24], [.32, -.27], [.1, -.33]], y, land),
      flat(k, [[.33, -.05], [.56, -.1], [.56, .56], [.2, .56], [.24, .32], [.36, .22]], y, land), flat(k, [[-.56, .27], [-.3, .3], [.02, .32], [.12, .42], [.08, .56], [-.56, .56]], y, land),
      spots.map(([x, z]) => bar([0, y + .012, 0], [x, y + .012, z], .024, { tone: .1 })), at(rack(.27, .66), 0, y, 0), many(box(.2, .045, .02), span(7, i => [0, y + .08 + i * .08, .135]), { tone: .15 }), many(box(.02, .045, .2), span(7, i => [.135, y + .08 + i * .08, 0]), { tone: .15 }),
      spots.map(([x, z]) => at(group(rack(.13, .22), at(box(.09, .04, .02, { tone: .15 }), 0, .05, .065), at(box(.09, .04, .09, sig(k)), 0, .22, 0)), x, y, z)), many(box(.06, .06, .06), spots.map(([x, z], i) => [x + (x > 0 ? -.12 : .12), y, z + (i % 2 ? .03 : -.03)]), { accent: 1, tone: .5 })));
  },
  // Three complete computers under glass, and one of them still has its floppy drive.
  'virtual-machine': k => {
    const { group, at, box, extrude, many, pack, KIND } = k, W = .35, D = .5, T = .47, y = .18, frame = { tone: .95 };
    const pc = (screen, floppy) => group(box(.28, .085, .26, { tone: .85 }), at(extrude(round(.27, .24, .02, 0, .12), .1, { tone: .9 }), 0, .1, .04), at(box(.17, .15, .16, { tone: .6 }), 0, .11, -.08), at(box(.2, .15, .02, screen), 0, .15, .085), at(box(.26, .025, .09, { tone: .7 }), 0, 0, .2), at(box(.12, .022, .02, { tone: .1 }), .05, .04, .125), floppy && at(box(.1, .016, .1, { accent: 1, tone: .5 }), .05, .043, .16));
    const vitrine = (x, screen, floppy) => at(group(box(W, .03, D, { tone: .15 }), at(box(W, T, .015, { kind: KIND.glass, tone: .8 }), 0, 0, -D / 2), [[-1, 1], [1, -1], [-1, -1]].map(([a, b]) => at(box(.02, T, .02, frame), a * W / 2, 0, b * D / 2)), // no post in front of the screen
      [-1, 1].map(s => group(at(box(W + .02, .02, .02, frame), 0, T, s * D / 2), at(box(.02, .02, D, frame), s * W / 2, T, 0))), at(pc(screen, floppy), 0, .03, .02)), x, y, 0);
    return pack(group(box(1.16, y, .84, { tone: .35 }), many(box(.13, .1, .02), span(6, i => [-.46 + i * .15, .04, .42]), { tone: .75 }), at(box(.06, .06, .02, sig(k)), .48, .06, .42), vitrine(-.385, { kind: KIND.water, tone: .5 }), vitrine(0, { kind: KIND.screen, tone: .3 }), vitrine(.385, { tone: .97 }, true)));
  },
  // The stamp comes from the content, so no two are the same. A branch leaves the row and comes back.
  git: k => {
    const { group, at, box, bar, many, turn, pack } = k, S = .25, c = .072, spots = [[-.46, 0, .3], [0, 0, .3], [-.2, .4, -.28], [.22, .4, -.28], [.46, 0, .3]], hash = ['# # # ## ', '#   ### #', '# ##   ##', '##   ## #', ' # # ### '], mid = i => [spots[i][0], spots[i][1] + S / 2, spots[i][2]];
    const paint = i => (i > 3 ? { accent: 1, tone: .5 } : i > 1 ? { accent: 3, tone: .6 } : { tone: .92 }), stamp = i => many(box(.052, .052, .02), span(9, b => b).filter(b => hash[i][b] === '#').map(b => [(b % 3 - 1) * c, S / 2 - .026 + (1 - Math.floor(b / 3)) * c, S / 2]), { tone: .12, eachId: false });
    return pack(group([[0, 1], [1, 4], [0, 2], [2, 3], [3, 4]].map(([a, b]) => bar(mid(a), mid(b), .05, { tone: .3 }, 10)), many(box(.07, .4, .07), [[-.2, 0, -.28], [.22, 0, -.28]], { tone: .6 }), at(box(.7, .04, .26, { tone: .6 }), .01, 0, -.28),
      spots.map(([x, y, z], i) => at(group(box(S, S, S, paint(i)), stamp(i), turn(stamp(i), 0, H, 0)), x, y, z))));
  },
  // The cloud is a piece of scenery. In front of it stand three halls without windows.
  'public-cloud': k => {
    const { group, at, box, cyl, bar, extrude, turn, weld, many, pack } = k, halls = [[-.36, .36], [.37, -.27], [.16, .27]];
    const bowl = () => extrude(arc(.07, 0, TAU, 20, 0, .07), .03, {}, [arc(.032, 0, TAU, 16, 0, .07)]), stem = (x, h) => at(box(.038, h, .03), x, 0, 0), sign = [() => group(bowl(), stem(.054, .14)), () => group(bowl(), stem(-.054, .22)), () => extrude([...arc(.07, .8, TAU - .8, 18, 0, .07), ...arc(.032, TAU - .8, .8, 14, 0, .07)], .03)];
    const cloud = weld(group([[-.31, .4, .2], [-.09, .68, .26], [.18, .62, .22], [.35, .38, .17]].map(([x, y, r]) => at(rollZ(k, r, .08, {}, 40), x, y, 0)), at(box(.7, .5, .08), .01, .21, 0)), { tone: .97 });
    const hall = ([x, z], i) => at(group(box(.42, .24, .32, { tone: .5 }), at(box(.34, .06, .13, { tone: .85 }), 0, .24, -.04), many(cyl(.044, .044, .012, {}, 16), [-.11, 0, .11].map(a => [a, .3, -.04]), { tone: .1 }), at(weld(sign[i](), { accent: 1, tone: .5 }), i === 1 ? .08 : -.08, .04, .165)), x, .05, z);
    return pack(group(box(1.18, .05, 1.1, { tone: .75 }), at(turn(group(cloud, [-.25, .25].map(x => at(box(.05, .25, .05, { tone: .3 }), x, 0, -.03))), 0, .45, 0), -.16, .05, -.3),
      [[0, 2], [2, 1], [1, 0]].map(([a, b]) => bar([halls[a][0], .085, halls[a][1]], [halls[b][0], .085, halls[b][1]], .035, sig(k), 10)), halls.map(hall)));
  },
  // Two clocks agree. The third stands on the far side of the cut cable.
  'distributed-database': k => {
    const { group, at, box, cyl, bar, tube, turn, many, pack, KIND } = k, P = [[-.32, -.33], [-.3, .35], [.36, -.18]], R = .15;
    const clock = (h, m) => turn(group(at(rollZ(k, .17, .07, { tone: .2 }, 32), 0, .17, 0), at(rollZ(k, .14, .02, { tone: .97 }, 32), 0, .17, .035), [[h * TAU / 12, .075, .02], [m * TAU / 60, .115, .014]].map(([a, l, r]) => bar([0, .17, .05], [Math.sin(a) * l, .17 + Math.cos(a) * l, .05], r, { tone: .1 }))), 0, .45, 0);
    const base = ([x, z], i) => at(group(cyl(.22, .185, .08, { kind: KIND.ground, tone: .7 }, 28), many(cyl(R, R, .12, {}, 36), [0, 1, 2].map(j => [0, .08 + j * .145, 0]), { tone: .9 }), many(cyl(R - .02, R - .02, .03, {}, 36), [0, 1].map(j => [0, .2 + j * .145, 0]), { tone: .1 }), at(clock(...[[10.2, 10], [10.2, 10], [4.6, 37]][i]), 0, .49, 0)), x, .06, z);
    const wire = (a, b) => tube([[a[0], .4, a[1]], [(a[0] * 3 + b[0]) / 4, .3, (a[1] * 3 + b[1]) / 4], [(a[0] + b[0]) / 2, .27, (a[1] + b[1]) / 2], [(a[0] + b[0] * 3) / 4, .3, (a[1] + b[1] * 3) / 4], [b[0], .4, b[1]]], .022, { tone: .15 });
    const end = (a, b) => { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [x, z] = p(.3), [u, v] = p(.4), [g, h] = p(.42); return [tube([[a[0], .42, a[1]], [x, .36, z], [u, .2, v]], .022, { tone: .15 }), bar([u, .2, v], [g, .11, h], .034, sig(k), 8)]; };
    return pack(group(box(1.16, .06, 1.16, { kind: KIND.water, tone: .5 }), P.map(base), wire(P[0], P[1]), wire(P[0], P[2]), end(P[1], P[2]), end(P[2], P[1])));
  },
  // Five past nine: the monkey works only in office hours.
  'chaos-engineering': k => {
    const { group, at, box, ball, bar, tube, turn, many, extrude, pack } = k, fur = { accent: 1, tone: .4 }, skin = { tone: .95 }, b = (r, x, y, z, h, s = [1, 1, 1]) => { const m = ball(r, h, 20); m.scale.set(...s); return at(m, x, y, z); };
    const wrench = extrude([[-.025, 0], [.025, 0], [.03, .22], [.085, .28], [.085, .4], [.035, .36], [.035, .31], [-.035, .31], [-.035, .36], [-.085, .4], [-.085, .28], [-.03, .22]], .04, { tone: .75 });
    const monkey = group(b(.16, 0, .33, 0, fur, [1, 1.2, .9]), b(.115, 0, .32, .06, skin, [1, 1.2, .9]), b(.165, 0, .67, .02, fur, [1.05, 1, .95]), [-1, 1].map(s => group(at(rollZ(k, .075, .05, fur, 20), s * .19, .69, 0), at(rollZ(k, .045, .02, skin, 16), s * .19, .69, .03), b(.066, s * .05, .71, .125, skin), b(.024, s * .05, .71, .19, { tone: .05 }), tube([[s * .1, .24, .02], [s * .19, .15, .1], [s * .13, .04, .08]], .045, fur, 12), b(.06, s * .14, .04, .12, skin, [.9, .65, 1.3]))), b(.095, 0, .62, .13, skin, [1.15, .75, .8]), bar([-.04, .605, .205], [.04, .605, .205], .012, { tone: .1 }),
      tube([[.12, .43, .02], [.27, .42, .08], [.31, .58, .1]], .04, fur, 12), b(.055, .31, .62, .1, skin), at(turn(wrench, 0, 0, -.18), .29, .56, .1), tube([[-.12, .43, .02], [-.26, .36, .1], [-.33, .27, .16]], .04, fur, 12), b(.055, -.34, .25, .17, skin), tube([[0, .2, -.12], [-.1, .1, -.26], [.12, .1, -.34], [.24, .28, -.3], [.14, .38, -.28]], .03, fur, 24));
    const X = [-.38, 0, .38];
    return pack(group(box(1.16, .05, 1.1, { tone: .75 }), X.map((x, i) => at(group(box(.35, .8, .3, { tone: .35 }), many(box(.27, .07, .02), span(6, j => [0, .08 + j * .115, .15]), { tone: i ? .8 : .1 }), i && many(box(.03, .03, .02), span(6, j => [.09, .1 + j * .115, .162]), sig(k))), x, .05, -.36)),
      at(rollZ(k, .15, .06, { tone: .1 }, 32), .19, 1, -.3), at(rollZ(k, .125, .02, skin, 32), .19, 1, -.265), bar([.19, 1, -.25], [.19 - .065, 1.005, -.25], .014, { tone: .1 }), bar([.19, 1, -.25], [.19 + .05, 1.087, -.25], .012, { tone: .1 }), at(turn(monkey, 0, .5, 0), .14, .05, .2),
      tube([[-.38, .3, -.21], [-.42, .1, -.08], [-.5, .07, .12], [-.38, .07, .32], [-.24, .2, .46]], .02, { tone: .15 }, 32), at(turn(group(box(.1, .11, .07, { tone: .97 }), many(box(.02, .07, .02), [[-.025, .11, 0], [.025, .11, 0]], { tone: .3 })), 0, .5, 0), -.08, .32, .5)));
  },
  // The writer only adds at the end. The scroll keeps all of it, and each reader keeps a bookmark at another line.
  'event-log': k => {
    const { group, at, box, cyl, bar, tube, turn, many, extrude, pack } = k, W = .56, y = .1, body = { accent: 1, tone: .5 }, steel = { tone: .75 };
    const line = [[.33, .39], [.28, .42], [.23, .39], [.19, .28], [.13, .15], [.05, y + .01], [-.05, y], [-.5, y]], strip = extrude([...line, ...line.map(([a, b]) => [a - .004, b - .014]).reverse()], W, { tone: .97 });
    const ink = group([.4, .26, .34, .42, .2, .38, .3].map((l, i) => at(box(.02, .006, l, { tone: .2, cast: false }), -.4 + i * .072, y, .22 - l / 2)), [[.125, .157], [.165, .235], [.198, .32]].map(([a, b]) => at(turn(box(.022, .014, .4, { tone: .2, cast: false }), 0, 0, 1.12), a, b, .02)));
    const glasses = (x, z, paint) => at(group([-1, 1].map(s => at(turn(hoop(k, .1, .02, paint, 28), 0, H, .3), 0, .115, s * .125)), bar([.01, .15, -.035], [.01, .15, .035], .018, paint), [-1, 1].map(s => tube([[-.01, .15, s * .22], [-.16, .12, s * .215], [-.22, .02, s * .2]], .016, paint, 10, 6))), x, y, z);
    const machine = group(extrude([[.61, 0], [.61, .06], [.5, .11], [.47, .2], [.41, .27], [.29, .27], [.25, .2], [.25, 0]], .62, body), at(box(.1, .03, .32, { tone: .12 }), .43, .235, 0), many(cyl(.022, .022, .03, {}, 8), span(21, i => [.585 - (i >> 0) % 3 * .042, .07 + i % 3 * .021, -.23 + Math.floor(i / 3) * .072 + i % 3 * .014]), { tone: .97 }),
      at(rollZ(k, .05, .7, { tone: .12 }), .34, .33, 0), many(rollZ(k, .036, .05), [[.34, .33, .37], [.34, .33, -.37]], steel), bar([.34, .33, -.35], [.47, .42, -.4], .018, steel, 8), at(box(.05, .02, .07, sig(k)), .4, .36, 0));
    return pack(group(box(1.18, .06, .92, { tone: .35 }), at(box(.72, .028, W + .08, { tone: .6 }), -.21, .06, 0), strip, ink, at(rollZ(k, .075, W, { tone: .97, cast: false }, 24), -.5, y + .062, 0), many(rollZ(k, .026, .04, {}, 12), [[-.5, y + .062, W / 2 + .02], [-.5, y + .062, -W / 2 - .02]], { tone: .1 }), at(machine, -.02, .06, 0), glasses(-.13, -.05, { tone: .1, cast: false }), [[-.33, 1], [-.185, 2], [.03, 1]].map(([x, accent]) => at(box(.05, .014, .14, { accent, tone: .3 }), x, y - .002, W / 2 + .03))));
  },
  // The drawing is the truth: the arm builds what the sheet shows. The dashed rack stands there, but it is not in the drawing.
  'infrastructure-as-code': k => {
    const { group, at, box, cyl, bar, many, pack } = k, y = .1, X = [-.29, .02, .33], Z = [-.27, .1], w = .21, d = .23, line = { tone: .97 };
    const plan = (x, z) => [[w, .016, 0, d / 2], [w, .016, 0, -d / 2], [.016, d, w / 2, 0], [.016, d, -w / 2, 0]].map(([a, b, u, v]) => at(box(a, .008, b, line), x + u, y, z + v)), rack = (x, z, h) => at(group(box(w, h, d, { tone: .85 }), many(box(w - .05, .04, .02), span(Math.floor(h / .075), i => [0, .025 + i * .075, d / 2]), { tone: .15 })), x, y, z);
    const dash = (a, b, n) => span(n, i => { const p = t => a.map((v, j) => v + (b[j] - v) * t); return bar(p((i + .12) / n), p((i + .7) / n), .017, { accent: 1, tone: .5 }); }), [u, v] = [.3, .33], g = [[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]], h = .4;
    return pack(group(box(1.16, .08, 1.1, { tone: .4 }), at(box(1.06, .02, 1, { accent: 2, tone: .3 }), .03, .08, 0), at(rollZ(k, .055, 1, { accent: 2, tone: .3 }), -.52, .13, 0), Z.flatMap(z => X.flatMap(x => plan(x, z))), many(box(.012, .006, .92), [[-.44, y, 0], [.54, y, 0]], line), many(box(.99, .006, .012), [[.05, y, -.46], [.05, y, .46]], line),
      rack(X[0], Z[0], .42), rack(X[1], Z[0], .42), rack(X[2], Z[0], .42), rack(X[0], Z[1], .2), g.flatMap((p, i) => { const q = g[(i + 1) % 4]; return [...dash([p[0], y + .01, p[1]], [q[0], y + .01, q[1]], 3), ...dash([p[0], y + h, p[1]], [q[0], y + h, q[1]], 3), ...dash([p[0], y, p[1]], [p[0], y + h, p[1]], 5)]; }),
      many(box(.06, .74, .06), [[X[0], .08, -.5], [X[0], .08, .5]], { tone: .35 }), at(box(.07, .07, 1.06, { tone: .9 }), X[0], .8, 0), at(box(.17, .15, .15, { tone: .2 }), X[0], .76, Z[1]), at(cyl(.05, .05, .2, { tone: .6 }, 16), X[0], .56, Z[1]), at(cyl(.016, .06, .12, sig(k), 16), X[0], .45, Z[1])));
  },
  // Many boxes and one deck: they all share the ship below them. One door is open.
  containers: k => {
    const { group, at, box, many, pack, KIND } = k, L = .34, h = .165, w = .17, hull = (b, n) => [[-.58, -b], [.3, -b], [.45, -b * .7], [n, 0], [.45, b * .7], [.3, b], [-.58, b]], X = [-.24, .12], Z = [-.18, 0, .18], paint = [{ tone: .9 }, { accent: 1, tone: .5 }, { accent: 2, tone: .3 }, { tone: .5 }], deck = .29;
    const pile = [[[2, 1, 0], [0, 3, 1], [1, 0]], [[0, 2, 1], [3, 1, 0], [2]]]; // colors from the deck up
    const all = pile.flatMap((r, i) => r.flatMap((c, j) => c.map((n, t) => [X[i], deck + t * (h + .006), Z[j], n])));
    return pack(group(box(1.2, .06, .9, { kind: KIND.water, tone: .5 }), flat(k, hull(.27, .57), .1, { accent: 1, tone: .4 }), at(flat(k, hull(.29, .59), .13, { tone: .2 }), 0, .1, 0), at(flat(k, hull(.29, .59), .06, { tone: .75 }), 0, .23, 0),
      at(box(.11, .62, .5, { tone: .95 }), -.505, deck, 0), many(box(.02, .05, .07), [-.18, -.06, .06, .18].map(z => [-.45, deck + .54, z]), { tone: .1 }), at(box(.07, .05, .02, { tone: .1 }), -.505, deck + .54, .25),
      all.map(([x, y, z, c]) => at(group(box(L, h, w, paint[c]), many(box(.018, h - .03, w + .02), span(7, i => [-L / 2 + .035 + i * .045, .015, 0]), { ...paint[c], tone: paint[c].tone * .8, eachId: false }), many(box(.014, h - .04, .02), [-.05, -.017, .017, .05].map(b => [L / 2, .02, b]), { tone: .15, eachId: false })), x, y, z)),
      at(box(.02, .11, .12, sig(k)), X[1] + L / 2 + .005, deck + .025, Z[2])));
  },
  // The row on the hill: one lost block stops them all. The covered run: each color has its own lane, so only one waits.
  'quic-http3': k => {
    const { group, at, box, ball, many, turn, pack } = k, R = .062, len = .92, tilt = .42, paint = [{ accent: 1, tone: .5 }, { tone: .97 }, { accent: 2, tone: .4 }, { tone: .12 }], floor = { tone: .55 }, wall = { tone: .8 };
    const balls = (list, y = R) => paint.map((p, c) => { const l = list.filter(b => b[2] === c); return l.length && many(ball(R, {}, 14), l.map(([x, z]) => [x, y, z]), p); }), lost = (x, z) => at(box(.125, .125, .125, sig(k)), x, 0, z);
    const run = (n, w, ...things) => group(at(box(n * w, .03, len, floor), 0, -.03, len / 2), many(box(.022, .1, len), span(n + 1, i => [(i - n / 2) * w, -.02, len / 2]), wall), ...things), L = i => (i - 1.5) * .165;
    const old = run(1, .165, lost(0, .8), balls(span(6, i => [0, .672 - i * .125, i % 4]))), quic = run(4, .165, lost(L(2), .8), balls([[L(0), .6, 0], [L(0), .84, 0], [L(1), .72, 1], [L(2), .672, 2], [L(2), .547, 2], [L(3), .57, 3], [L(3), .8, 3]]),
      at(box(.7, .045, .5, { tone: .1 }), 0, .1, .25), at(box(.12, .012, .08, sig(k)), .06, .145, .3)), slope = (o, x) => at(turn(o, tilt, 0, 0), x, .5, -.52);
    const tray = (n, x, list) => at(group(box(n * .165 + .04, .03, .22, floor), many(box(n * .165 + .04, .09, .022), [[0, 0, .11]], wall), many(box(.022, .09, .22), [[-(n * .165 + .02) / 2, 0, 0], [(n * .165 + .02) / 2, 0, 0]], wall), list && balls(list, .03 + R)), x, .05, .46);
    return pack(group(box(1.16, .05, 1.14, { tone: .4 }), slope(old, -.44), slope(quic, .17), many(box(.05, .42, .05), [[-.5, .05, -.47], [-.38, .05, -.47], [-.12, .05, -.47], [.46, .05, -.47]], { tone: .3 }), many(box(.05, .2, .05), [[-.44, .05, 0], [-.1, .05, 0], [.44, .05, 0]], { tone: .3 }), tray(1, -.44), tray(4, .17, [[-.26, -.02, 0], [-.12, .02, 1], [.01, -.02, 0], [.14, .02, 3], [.27, -.02, 1]])));
  },
  // The servers are there, under the stage. The audience sees only the box that pops up.
  serverless: k => {
    const { group, at, box, cyl, helix, turn, many, pack } = k, top = .34, cloth = { accent: 1, tone: .4 }, S = .3, P = [-.02, .2], X = [-.44, -.22, 0, .22, .44], hatch = (x, z) => [at(box(.24, .012, .24, { tone: .6 }), x, top, z), at(box(.2, .016, .2, { tone: .25 }), x, top, z)];
    return pack(group(box(1.16, .05, 1.06, { tone: .3 }), at(box(1.16, .06, 1.06, { tone: .2 }), 0, top - .06, 0), at(box(1.08, .24, .05, { tone: .1 }), 0, .05, .1), at(box(.05, .24, .6, { tone: .1 }), .18, .05, -.2),
      many(box(.19, .22, .24), X.map(x => [x, .05, .36]), { tone: .85 }), many(box(.24, .22, .19), [-.3, -.08, .13].map(z => [.42, .05, z]), { tone: .85 }), many(box(.14, .03, .02), X.flatMap(x => [.09, .15, .21].map(y => [x, y, .482])), { tone: .15 }), many(box(.02, .03, .14), [-.3, -.08, .13].flatMap(z => [.09, .15, .21].map(y => [.542, y, z])), { tone: .15 }),
      many(cyl(.055, .045, .84, {}, 14), span(11, i => [-.5 + i * .1, top, -.45]), cloth), at(box(1.16, .07, .11, { tone: .85 }), 0, top + .82, -.45), hatch(-.4, -.16), hatch(.38, -.16), hatch(.4, .32),
      at(box(S + .1, .012, S + .1, { tone: .6 }), P[0], top, P[1]), at(box(S + .04, .016, S + .04, { tone: .05 }), P[0], top, P[1]), at(turn(box(.025, S + .04, S + .04, { tone: .6 }), 0, 0, .4), P[0] - .19, top, P[1]),
      at(helix(.09, .05, 5, .02, { tone: .85 }), P[0], top + .01, P[1]), at(box(S - .02, .025, S - .02, { tone: .85 }), P[0], top + .27, P[1]), at(box(S, S, S, sig(k)), P[0], top + .295, P[1])));
  },
  // Seven spokes. Two containers stand in their places, and the crane brings the third.
  kubernetes: k => {
    const { group, at, box, bar, turn, many, pack } = k, R = .36, wood = { accent: 1, tone: .45 }, steel = { tone: .3 }, C = .88, slot = [[-.37, .42], [0, .42], [.37, .42]];
    const wheel = group(hoop(k, R, .05, wood, 48), at(hoop(k, R, .02, { tone: .95 }, 48), 0, 0, .042), span(7, i => { const t = i * TAU / 7, p = r => [Math.sin(t) * r, Math.cos(t) * r, 0]; return [bar(p(.05), p(.46), .026, wood, 10), bar(p(.44), p(.56), .04, wood, 10)]; }).flat(), rollZ(k, .1, .14, { tone: .95 }, 24), at(rollZ(k, .05, .04, sig(k), 16), 0, 0, .085));
    const crate = (paint, y = 0) => at(group(box(.33, .18, .2, paint), many(box(.02, .15, .22), span(6, i => [-.135 + i * .054, .015, 0]), { ...paint, tone: paint.tone * .8, eachId: false })), 0, y, 0), blue = { accent: 2, tone: .3 };
    return pack(group(box(1.18, .06, 1.14, { tone: .8 }), many(box(1.18, .008, .012), span(4, i => [0, .06, -.42 + i * .2]), { tone: .3 }), at(turn(group(at(k.extrude([[-.15, 0], [.15, 0], [.08, C - .06], [-.08, C - .06]], .14, steel), 0, 0, -.14), at(box(.4, .05, .3, steel), 0, 0, -.14), at(wheel, 0, C - .06, .03)), 0, .6, 0), -.14, .06, -.22),
      many(box(.36, .01, .24), slot.map(([x, z]) => [x, .06, z]), { tone: .15 }), slot.map(([x], i) => at(crate(i < 2 ? blue : { accent: 1, tone: .5 }), x, i < 2 ? .07 : .2, .42)),
      at(box(.09, .5, .09, { tone: .6 }), .5, .06, .0), at(box(.09, .09, .62, { tone: .6 }), .5, .56, .2), at(box(.24, .06, .07, { tone: .6 }), .42, .575, .42), bar([.37, .58, .42], [.37, .38, .42], .018, { tone: .1 })));
  },
  // The riders look straight ahead. Only the sidecars pass notes.
  'service-mesh': k => {
    const { group, at, box, ball, bar, cyl, turn, many, pack } = k, tyre = { tone: .1 }, w = (r, x, z, d = .06) => group(at(rollZ(k, r, d, tyre, 24), x, r, z), at(rollZ(k, r * .55, d + .015, { tone: .8 }, 16), x, r, z));
    const rider = (x, y, z, coat, arm) => group(at(cyl(.06, .075, .17, coat, 14), x, y, z), at(ball(.07, { tone: .95 }, 16), x, y + .24, z), at(box(.03, .04, .1, { tone: .1 }), x + .055, y + .22, z), arm);
    const outfit = (x, z) => at(group(w(.125, -.2, 0), w(.125, .21, 0), at(k.extrude([[-.26, .16], [-.1, .13], [.08, .13], [.16, .25], [.1, .33], [-.02, .33], [-.08, .27], [-.27, .29]], .08, { tone: .35 }), 0, 0, 0), bar([.21, .125, .045], [.13, .4, .045], .016, { tone: .8 }), bar([.21, .125, -.045], [.13, .4, -.045], .016, { tone: .8 }), bar([.12, .4, -.11], [.12, .4, .11], .018, { tone: .1 }), at(rollX(k, .045, .05, { tone: .95 }, 16), .19, .34, 0),
      rider(-.1, .3, 0, { tone: .55 }, [bar([-.08, .44, .06], [.11, .41, .09], .025, { tone: .55 }), bar([-.06, .3, .05], [.02, .1, .06], .032, { tone: .3 })]),
      at(k.extrude([[-.24, .1], [.16, .1], [.28, .2], [.24, .26], [.08, .29], [.02, .25], [-.14, .25], [-.18, .34], [-.25, .33]], .17, { accent: 1, tone: .5 }), 0, 0, .19), w(.09, -.05, .31, .05), rider(-.06, .2, .19, { tone: .8 }, [bar([-.02, .34, .24], [.08, .47, .27], .024, { tone: .8 })])), x, .06, z);
    const note = (x, y, z, a) => at(turn(box(.12, .015, .09, sig(k)), .5, a, .3), x, y, z);
    return pack(group(box(1.2, .06, 1.12, { tone: .5 }), many(box(.14, .008, .03), [-.45, -.15, .15, .45].map(x => [x, .06, .05]), { tone: .95 }), outfit(-.28, .2), outfit(.29, -.33), note(-.14, .62, .46, .2), note(.03, .73, .28, .5), note(.19, .68, .1, .8)));
  },
  // One request as a stack of bars. The red one shows where the time went.
  opentelemetry: k => {
    const { group, at, box, bar, many, turn, pack, KIND } = k, row = [[0, 1], [.06, .86], [.1, .2], [.32, .58], [.36, .22], [.6, .26]], p = i => -.29 + i * .125, hot = 3, X = x => -.5 + x;
    const top = group(box(1.16, .04, .9, { tone: .3 }), at(box(1.08, .02, .82, { kind: KIND.glass, tone: .85 }), 0, .03, 0), many(box(.012, .012, .07), span(11, i => [-.5 + i * .1, .05, -.38, 0, 1, 1, i % 5 ? .6 : 1]), { tone: .1 }),
      row.map(([a, l], i) => at(box(l, i === hot ? .13 : .08, .085, [{ tone: .2 }, { tone: .97 }, { accent: 2, tone: .4 }, { accent: 1, tone: .5 }, { tone: .97 }, { accent: 2, tone: .4 }][i]), X(a + l / 2), .05, p(i))), [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]].map(([a, b]) => at(box(.022, .03, p(b) - p(a), sig(k)), X(row[b][0]) - .015, .05, (p(a) + p(b)) / 2)));
    return pack(group(at(turn(top, .42, 0, 0), 0, .48, 0), [-.5, .5].flatMap(x => [bar([x, 0, .36], [x, .31, .36], .03, { tone: .55 }, 10), bar([x, 0, -.36], [x, .62, -.36], .03, { tone: .55 }, 10), bar([x, .12, .36], [x, .12, -.36], .02, { tone: .55 }, 8)]), bar([-.5, .12, -.36], [.5, .12, -.36], .02, { tone: .55 }, 8)));
  },
  // H, E, L: is the next block an L or a P? The scale decides, and the graphics cards below pay for it.
  'large-language-model': k => {
    const { group, at, box, cyl, turn, many, pack } = k, S = .185, y = .56, z = -.2, cube = (c, paint = { tone: .95 }) => group(box(S, S, S, paint), [0, H].map(r => turn(at(letter(k, c, S * .74, .024, { tone: .08 }), 0, S / 2, S / 2 + .006), 0, r, 0)));
    const card = x => at(group(box(.085, .36, .92, { tone: .22 }), at(box(.03, .05, .7, { tone: .7 }), 0, .36, 0), at(box(.06, .2, .02, sig(k)), 0, .08, .46), many(rollX(k, .125, .02, {}, 28), [[.045, .18, -.28], [.045, .18, 0], [.045, .18, .28]], { tone: .55 }), many(rollX(k, .045, .04, {}, 16), [[.045, .18, -.28], [.045, .18, 0], [.045, .18, .28]], { tone: .1 }), many(box(.02, .23, .02), [-.28, 0, .28].map(b => [.052, .065, b]), { tone: .1 }), many(box(.02, .02, .23), [-.28, 0, .28].map(b => [.052, .17, b]), { tone: .1 })), x, .06, 0);
    const tilt = -.16, arm = s => [s * .18 * Math.cos(tilt), .14 + s * .18 * Math.sin(tilt)], pan = (s, c, paint) => { const [u, v] = arm(s); return at(group(cyl(.014, .014, .07, { tone: .4 }, 10), at(cyl(.1, .13, .025, { accent: 1, tone: .6 }, 28), 0, .06, 0), at(cube(c, paint), 0, .085, 0)), u, v, 0); };
    return pack(group(box(1.18, .06, 1.06, { tone: .4 }), span(6, i => card(-.46 + i * .18)), many(box(.04, y - .06, .04), [[-.55, .06, -.34], [.55, .06, -.34]], { tone: .7 }), at(box(1.18, .05, .32, { tone: .7 }), 0, y - .03, z), ['H', 'E', 'L'].map((c, i) => at(cube(c), -.485 + i * .195, y + .02, z)),
      at(group(cyl(.1, .07, .04, { tone: .3 }, 24), cyl(.022, .022, .16, { tone: .3 }, 12), at(turn(box(.42, .03, .05, { accent: 1, tone: .6 }), 0, 0, tilt), 0, .13, 0), pan(-1, 'P'), pan(1, 'L')), .335, y + .02, z)));
  },
  // It thinks, takes a tool and looks at the result, round and round. The blue blazer is for the customers.
  'ai-agents': k => {
    const { group, at, box, ball, bar, cyl, tube, turn, washer, many, extrude, pack, KIND } = k, coat = { accent: 2, tone: .35 }, y = .08, box2 = (w, h, d, r, hint) => extrude(round(w, h, r, 0, h / 2), d, hint);
    const robot = group(cyl(.17, .15, .1, { tone: .2 }, 32), at(cyl(.05, .05, .08, { tone: .6 }, 16), 0, .1, 0), at(extrude([[-.15, 0], [.15, 0], [.18, .3], [.12, .37], [-.12, .37], [-.18, .3]], .22, coat), 0, .16, 0), at(extrude([[0, .08], [.075, .37], [-.075, .37]], .02, { tone: .97 }), 0, .16, .112), at(extrude([[0, .12], [.022, .3], [-.022, .3]], .02, { accent: 3, tone: .6 }), 0, .17, .122), many(rollZ(k, .016, .02, {}, 10), [[.02, .2, .118]], { accent: 1, tone: .8 }),
      at(cyl(.045, .045, .06, { tone: .5 }, 16), 0, .52, 0), at(box2(.38, .27, .26, .06, { tone: .95 }), 0, .57, 0), at(box2(.31, .19, .02, .04, { tone: .06 }), 0, .61, .132), many(rollZ(k, .032, .02, {}, 16), [[-.075, .71, .146], [.075, .71, .146]], sig(k)), many(rollX(k, .06, .03, {}, 20), [[-.2, .7, 0], [.2, .7, 0]], { tone: .45 }), bar([0, .84, 0], [0, .95, 0], .013, { tone: .45 }), at(ball(.03, sig(k), 12), 0, .97, 0),
      [[-1, .3, .16], [1, .22, .22]].map(([s, h, z]) => group(tube([[s * .17, .47, 0], [s * .25, .36, .03], [s * .25, h, z]], .05, coat, 14, 12), at(ball(.05, { tone: .75 }, 14), s * .25, h - .01, z + .05))));
    const R = .34, book = group(at(box(.36, .015, .27, { tone: .2 }), 0, 0, 0), [-1, 1].map(s => at(turn(box(.17, .03, .25, { tone: .97 }), 0, 0, s * .1), s * .088, .014, 0)), many(box(.11, .01, .016), [-.07, -.02, .03, .08].flatMap(z => [[-.09, .046, z], [.09, .046, z]]), { tone: .3 }), bar([.13, .07, -.1], [.02, .07, .1], .013, { accent: 1, tone: .8 }));
    const tools = group(box(.32, .15, .17, { accent: 3, tone: .7 }), at(box(.33, .02, .18, { tone: .3 }), 0, .1, 0), tube([[-.1, .14, 0], [-.1, .22, 0], [.1, .22, 0], [.1, .14, 0]], .016, { tone: .2 }, 24), at(box(.05, .06, .02, { tone: .9 }), 0, .08, .085));
    const view = group(box(.42, .04, .1, { tone: .8 }), at(box(.36, .46, .02, { kind: KIND.glass, tone: .8 }), 0, .05, 0), [-.18, 0, .18].map(x => at(box(.035, .5, .05, { tone: .97 }), x, .03, 0)), [.27, .5].map(h => at(box(.39, .035, .05, { tone: .97 }), 0, h, 0)));
    return pack(group(cyl(.61, .61, y, { tone: .6 }, 64), many(box(.028, .014, .13), span(24, i => { const t = i * TAU / 24; return [Math.sin(t) * R, y, Math.cos(t) * R, t]; }), { tone: .3, eachId: false }), [R - .04, R + .025].map(r => at(washer(r + .015, r, .03, { tone: .9 }, 64), 0, y, 0)),
      at(turn(robot, 0, H / 2, 0), 0, y, 0), at(turn(book, 0, H / 2, 0), .36, y, .36), at(turn(tools, 0, H / 2, 0), .39, y, -.33), at(turn(view, 0, H / 2 + .35, 0), -.4, y, .27)));
  },
  // The planner's board at the back, three workers with their tools, and the server that they want.
  'artex': k => {
    const { group, at, box, ball, bar, cyl, many, slab, turn, washer, pack } = k, z = -.4, coat = { accent: 2, tone: .35 };
    const P = [[-.4, .92], [-.2, 1.12], [-.12, .8], [.1, .98], [.16, 1.2], [.32, .82], [.42, 1.08]], L = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [5, 6]];
    const board = group([-.42, .42].map(x => bar([x, .05, z], [x, .7, z], .025, { tone: .3 }, 10)), at(box(1.08, .66, .05, { tone: .12 }), 0, .67, z), at(box(1.0, .58, .012, { tone: .95 }), 0, .71, z + .028),
      L.map(([a, b], i) => bar([...P[a], z + .045], [...P[b], z + .045], .011, i < 5 ? { tone: .3 } : sig(k), 6)), P.map(([x, y], i) => at(ball(i === 6 ? .05 : .036, i === 6 ? sig(k) : { accent: 1, tone: .6 }, 16), x, y, z + .05)));
    const robot = tool => group([-.045, .045].map(x => at(box(.05, .06, .09, { tone: .2 }), x, 0, 0)), at(slab(.19, .17, .14, .04, coat), 0, .06, 0), at(slab(.22, .15, .16, .04, { tone: .93 }), 0, .25, 0), at(box(.17, .08, .012, { tone: .06 }), 0, .285, .078), many(box(.035, .035, .01), [[-.04, .307, .084], [.04, .307, .084]], sig(k)), bar([0, .4, 0], [0, .46, 0], .009, { tone: .4 }), at(ball(.02, sig(k), 10), 0, .47, 0),
      bar([.095, .19, .02], [.15, .19, .13], .022, coat, 10), bar([-.095, .19, 0], [-.13, .1, .04], .022, coat, 10), at(tool, .15, .19, .14));
    const lens = group(bar([0, -.06, 0], [0, .06, 0], .016, { tone: .2 }, 10), at(turn(washer(.07, .052, .02, { tone: .2 }, 28), H, 0, 0), 0, .125, -.01), at(turn(cyl(.052, .052, .006, { kind: k.KIND.glass, tone: .8 }, 24), H, 0, 0), 0, .125, 0));
    const key = group(bar([0, -.05, 0], [0, .1, 0], .013, { accent: 3, tone: .7 }, 10), at(turn(washer(.05, .024, .02, { accent: 3, tone: .7 }, 24), H, 0, 0), 0, .14, -.01), many(box(.045, .018, .02), [[.025, -.045, 0], [.025, -.012, 0]], { accent: 3, tone: .7 }));
    const crow = group(bar([0, -.08, 0], [0, .15, 0], .014, { tone: .25 }, 10), bar([0, .15, 0], [.055, .175, 0], .014, { tone: .25 }, 10));
    const server = group(slab(.34, .5, .3, .02, { tone: .4 }), [.06, .2, .34].map(y => at(box(.28, .1, .012, { tone: .8 }), 0, y, .152)), many(box(.025, .025, .01), [.1, .24, .38].map(y => [.1, y, .16]), { accent: 1, tone: .7 }), at(box(.15, .12, .05, { accent: 3, tone: .7 }), -.03, .16, .18), at(turn(washer(.055, .035, .03, { tone: .55 }, 28), H, 0, 0), -.03, .28, .165));
    return pack(group(slab(1.3, .05, 1.2, .06, { tone: .88 }), board, at(turn(robot(lens), 0, .7, 0), -.45, .05, .02), at(turn(robot(key), 0, .8, 0), -.25, .05, .36), at(turn(robot(crow), 0, .9, 0), .16, .05, .42), at(server, .38, .05, -.12)));
  },
};
