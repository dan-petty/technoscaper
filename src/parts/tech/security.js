// Tools and tricks of computer security: the holes, the traps, and the tools of the testers.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
const base = (k, w = 1.25, d = 1.2) => k.slab(w, .05, d, .06, t(.88));
const front = (k, r, h, hint, seg = 32) => k.turn(k.cyl(r, r, h, hint, seg), H, 0, 0);
const hoop = (k, R, r, h, hint, seg = 36) => k.turn(k.washer(R, r, h, hint, seg), H, 0, 0);
/** A magnifier that looks to the front. The middle of the lens is the origin. */
const lens = (k, R = .17) => k.group(hoop(k, R, R * .82, .04, t(.15)), k.at(front(k, R * .82, .01, glass(k, .85), 36), 0, 0, .015), k.bar([R * .7, -R * .7, .02], [R * 1.6, -R * 1.6, .02], .03, t(.2, 1), 14));
/** A small robot that looks to the front, .5 high. */
const robot = (k, coat) => k.group([-.045, .045].map(x => k.at(k.box(.05, .06, .09, t(.2)), x, 0, 0)), k.at(k.slab(.19, .17, .14, .04, coat), 0, .06, 0), k.at(k.slab(.22, .15, .16, .04, t(.93)), 0, .25, 0), k.at(k.box(.17, .08, .012, t(.06)), 0, .285, .078), k.many(k.box(.035, .035, .01), [[-.04, .307, .084], [.04, .307, .084]], sig(k)), k.bar([0, .4, 0], [0, .46, 0], .009, t(.4)), k.at(k.ball(.02, sig(k), 10), 0, .47, 0), [-1, 1].map(s => k.bar([s * .095, .19, 0], [s * .13, .15, .11], .022, coat, 10)));
/** A key that stands. Its teeth look to the right. */
const key = (k, hint) => k.group(k.bar([0, 0, 0], [0, .24, 0], .02, hint, 12), k.at(hoop(k, .075, .04, .035, hint, 28), 0, .3, -.017), k.many(k.box(.07, .03, .03), [[.035, .01, 0], [.035, .065, 0]], hint));

export default {
  // Eight boxes for the answer, and two behind them that say where the program goes next.
  'buffer-overflow': k => {
    const { group, at, box, many, turn, bar } = k, x = i => -.525 + i * .117, z = .16, cell = (i, hint) => group(at(box(.112, .02, .24, hint), x(i), .05, z), [-1, 1].map(s => at(box(.112, .16, .014, hint), x(i), .05, z + s * .113)), at(box(.014, .16, .24, hint), x(i) - .05, .05, z));
    const block = [.078, .078, .15], fall = [[-.02, .78, -.15, .3], [-.13, .98, -.2, -.35], [.1, 1.14, -.16, .5], [-.03, 1.3, -.2, .1]];
    const chute = at(group(box(.34, .025, .62, t(.55, 1)), [-1, 1].map(s => at(box(.02, .09, .62, t(.4, 1)), s * .16, 0, 0))), 0, 0, 0);
    return k.pack(group(base(k), times(8, i => cell(i, t(.8, 1))), [8, 9].map(i => cell(i, t(.55, 3))), at(box(.014, .16, .24, t(.4, 3)), x(9) + .054, .05, z),
      many(box(...block), times(8, i => [x(i) + .004, .072, z]), t(.95)), many(box(...block), [[x(3), .152, z], [x(4), .152, z], [x(5), .152, z], [x(6), .152, z], [x(4) + .05, .232, z], [x(5) + .05, .232, z]], t(.95)),
      at(box(...block, sig(k)), x(8) + .004, .072, z), at(turn(box(...block, sig(k)), 0, 0, -.45), x(7) + .07, .17, z), at(box(...block, sig(k)), x(9) + .004, .072, z),
      at(turn(chute, .62, 0, 0), x(4) + .02, .5, -.27), [-1, 1].map(s => bar([x(4) + .02 + s * .13, .05, -.42], [x(4) + .02 + s * .13, .57, -.42], .022, t(.35), 10)),
      many(box(...block), [[-.06, .56, -.34], [.05, .5, -.24], [-.08, .43, -.13], [.03, .37, -.03]].map(([a, y, b]) => [x(4) + .02 + a, y, b]), t(.95)),
      many(box(.05, .008, .02), times(10, i => [x(i), .05, z + .19]), t(.25)), at(turn(k.extrude([[-.09, 0], [0, 0], [0, -.05], [.1, .035], [0, .12], [0, .07], [-.09, .07]], .03, t(.5, 3)), 0, 0, 0), x(9) - .06, .34, z)));
  },
  // The red plug sits in the cable. The strip of paper is what it remembers.
  keylogger: k => {
    const { group, at, box, many, slab, tube, turn } = k;
    const board = group(slab(.86, .05, .32, .03, t(.35)), many(box(.052, .03, .052), times(4, r => times(12, c => [-.363 + c * .066, .05, -.1 + r * .066])).flat(), t(.95)), at(box(.3, .03, .04, t(.95)), 0, .05, .13), at(box(.052, .032, .052, sig(k)), -.099, .05, .032));
    const pc = group(slab(.34, .78, .46, .02, t(.72)), [.6, .48].map(y => at(box(.26, .07, .012, t(.5)), 0, y, .232)), many(box(.03, .03, .02), [[.33 - .24, .3, .232]], sig(k)), at(box(.02, .4, .3, t(.4)), -.17, .16, -.02), many(box(.012, .02, .26), times(6, i => [-.182, .42 + i * .045, -.02]), t(.15)));
    const plug = group(slab(.2, .15, .17, .03, t(.5, 3)), at(box(.03, .1, .11, t(.8)), .11, .025, 0), at(box(.12, .014, .02, t(.1)), 0, .15, .02), at(box(.04, .02, .02, sig(k)), -.06, .15, .06));
    const strip = k.extrude([[0, 0], [.02, .16], [.07, .3], [.15, .4], [.25, .44], [.34, .42], [.34, .411], [.25, .43], [.157, .39], [.08, .294], [.03, .156], [.01, 0]], .11, t(.98));
    return k.pack(group(base(k), at(board, -.12, .05, .36), at(pc, .4, .05, -.28), at(plug, -.12, .05, -.2), tube([[-.12, .08, .2], [-.12, .08, .08], [-.38, .08, .04], [-.42, .12, -.14], [-.22, .125, -.2]], .022, t(.2), 40, 10), tube([[0, .125, -.2], [.08, .125, -.2], [.15, .14, -.22], [.24, .15, -.26]], .022, t(.2), 20, 10),
      at(turn(strip, 0, Math.PI, 0), -.12, .2, -.19), many(box(.034, .006, .05), [[-.267, .604, -.215], [-.33, .637, -.165], [-.395, .642, -.215], [-.445, .636, -.165]], t(.15)), many(box(.012, .02, .05), [[-.142, .28, -.215], [-.155, .36, -.165]], t(.15))));
  },
  // Above the floor all is well. Below it, the roots.
  rootkit: k => {
    const { group, at, box, many, tube, slab, bar } = k, y = .62;
    const pit = group(slab(1.25, .05, 1.2, .06, t(.35)), at(box(1.2, .55, .05, t(.2)), 0, .05, -.55), at(box(.05, .55, 1.1, t(.25)), -.575, .05, 0), many(box(.09, .55, .09), [[.55, .05, .52], [-.55, .05, .52], [.55, .05, -.5]], t(.5)));
    const root = (pts, r) => tube(pts, r, sig(k), 30, 10), roots = group(root([[0, y, 0], [.02, .48, .04], [-.1, .34, .18], [-.3, .2, .3], [-.42, .07, .44]], .036), root([[.04, y, .02], [.08, .46, .1], [.05, .3, .28], [.12, .18, .4], [.08, .07, .5]], .04), root([[.08, y, 0], [.2, .48, .06], [.36, .34, .16], [.42, .2, .34], [.5, .07, .4]], .036), root([[.02, .42, .12], [-.1, .28, .32], [-.16, .12, .48]], .022), root([[.24, .45, .08], [.26, .28, .3], [.32, .1, .46]], .022), root([[-.02, .45, .05], [-.24, .36, .14], [-.46, .3, .24]], .022), root([[.3, .4, .11], [.46, .36, .1], [.54, .26, .16]], .018));
    const pc = group(slab(.44, .04, .3, .03, t(.5)), at(box(.08, .12, .08, t(.5)), 0, .04, 0), at(slab(.74, .5, .07, .02, t(.8)), 0, .14, 0), at(box(.66, .42, .01, t(.97)), 0, .18, .037), at(box(.66, .07, .012, t(.45, 1)), 0, .53, .037), many(box(.04, .04, .012), times(4, i => [-.26, .46 - i * .08, .04]), t(.55, 2)), many(box(.36, .025, .012), times(4, i => [-.02, .468 - i * .08, .04]), t(.4)));
    const ok = at(k.extrude([[-.05, .02], [-.015, -.02], [.06, .07], [.045, .085], [-.015, .012], [-.037, .036]], .014, t(.5, 2)), .25, .3, .045); ok.scale.set(1.5, 1.5, 1);
    return k.pack(group(pit, at(slab(1.25, .05, 1.2, .06, t(.9)), 0, y - .02, 0), at(group(pc, ok), 0, y + .03, -.12), at(slab(.6, .03, .17, .02, t(.7)), -.02, y + .03, .28), many(box(.045, .015, .035), times(3, r => times(10, c => [-.263 + c * .054, y + .06, .235 + r * .045])).flat(), t(.97)), roots));
  },
  // The pot has a socket like a server. The guests think that nobody looks.
  honeypot: k => {
    const { group, at, box, ball, many, slab, turn, tube, bar } = k, hx = .02, hz = .02;
    const pot = group(k.revolve([[0, 0], [.2, 0], [.28, .08], [.32, .22], [.3, .36], [.23, .44], [.21, .47], [.25, .5], [.25, .54], [.2, .54], [.19, .5], [0, .48]], {}, t(.72, 3), 48), at(k.cyl(.195, .195, .02, sig(k), 40), 0, .5, 0), tube([[.17, .535, .14], [.2, .55, .16], [.225, .48, .185], [.235, .38, .2]], .03, sig(k), 20, 12), at(ball(.036, sig(k), 14), .238, .37, .205), tube([[-.08, .535, .21], [-.09, .55, .235], [-.105, .46, .27]], .024, sig(k), 16, 10), at(slab(.2, .17, .03, .01, t(.93)), 0, .13, .315), at(box(.11, .085, .012, t(.08)), 0, .165, .332), many(box(.008, .03, .006), times(6, i => [-.03 + i * .012, .215, .339]), t(.8, 3)), many(box(.022, .018, .01), [[-.07, .27, .332], [.07, .27, .332]], t(.6, 2)));
    const server = group(slab(.25, .78, .3, .015, t(.35)), many(box(.21, .1, .012), times(5, i => [0, .06 + i * .14, .152]), t(.7)), many(box(.022, .022, .01), times(5, i => [.07, .1 + i * .14, .16]), t(.55, 2)));
    const eye = at(turn(group(box(.2, .12, .12, t(.92)), at(front(k, .045, .04, t(.1), 24), 0, .06, .06), at(front(k, .02, .01, sig(k), 14), 0, .06, .1)), .35, .5, 0), -.5, .98, -.4);
    return k.pack(group(base(k), at(server, -.16, .05, -.42), at(server.clone(), .14, .05, -.42), at(server.clone(), .44, .05, -.42), at(pot, hx, .05, hz), bar([-.5, .05, -.46], [-.5, 1.02, -.46], .024, t(.4), 12), eye, at(turn(robot(k, t(.35, 2)), 0, H + .5, 0), -.45, .05, .3), at(turn(robot(k, t(.35, 2)), 0, -2.3, 0), .42, .05, .44)));
  },
  // Three of the doors are open.
  nmap: k => {
    const { group, at, box, ball, many, turn, slab, bar } = k, X = i => -.42 + i * .21, Y = j => .1 + j * .25, open = [[1, 2], [3, 1], [4, 3]], is = (i, j) => open.some(([a, b]) => a === i && b === j), z = -.34;
    const all = times(20, n => [n % 5, Math.floor(n / 5)]), shut = all.filter(([i, j]) => !is(i, j)), leaf = [.15, .19, .018];
    const wall = group(at(slab(1.12, 1.06, .16, .02, t(.5)), 0, .05, z - .09), many(box(.17, .21, .012), all.map(([i, j]) => [X(i), Y(j) - .01, z - .008]), t(.25)), many(box(...leaf), shut.map(([i, j]) => [X(i), Y(j), z + .004]), t(.85, 1)), many(ball(.013, {}, 10), shut.map(([i, j]) => [X(i) + .05, Y(j) + .09, z + .02]), t(.15)), many(box(.05, .022, .006), shut.map(([i, j]) => [X(i), Y(j) + .145, z + .015]), t(.97)),
      many(box(...leaf), open.map(([i, j]) => [X(i), Y(j), z + .001]), sig(k)), many(box(.018, .19, .15), open.map(([i, j]) => [X(i) - .08, Y(j), z + .08]), t(.85, 1)));
    const o = [.02, .47, .42], dish = at(turn(k.dish(.21, .07, .02, t(.93)), 1.1, Math.PI, 0), .02, .44, .4), stand = group(at(k.cyl(.16, .13, .06, t(.3), 32), .02, .05, .42), bar([.02, .1, .42], [.02, .44, .42], .03, t(.45), 12), at(slab(.2, .13, .12, .02, t(.35, 2)), .02, .2, .42));
    const shots = [[1, 2], [3, 1], [4, 3], [0, 1], [2, 3]].flatMap(([i, j]) => { const e = [X(i), Y(j) + .1, z + .06], n = is(i, j) ? 5 : 3; return times(n, m => { const u = .22 + m * (is(i, j) ? .16 : .15); return [...o.map((a, q) => a + (e[q] - a) * u), is(i, j)]; }); });
    return k.pack(group(base(k), wall, dish, stand, many(ball(.021, {}, 12), shots.filter(s => s[3]).map(s => s.slice(0, 3)), sig(k)), many(ball(.017, {}, 12), shots.filter(s => !s[3]).map(s => s.slice(0, 3)), t(.4))));
  },
  // Packets in an open pipe, one of them under the lens, and the window with its three parts.
  wireshark: k => {
    const { group, at, box, many, slab, turn, bar } = k, y = .2, z = .3;
    const W = 1.06, screen = group(at(slab(.4, .03, .24, .03, t(.4)), 0, 0, 0), at(box(.1, .14, .06, t(.4)), 0, .03, 0), at(slab(W, .82, .06, .02, t(.3)), 0, .15, 0), at(box(W - .06, .76, .01, t(.97)), 0, .18, .032), at(box(W - .06, .05, .012, t(.5, 1)), 0, .89, .032), many(box(W - .06, .012, .014), [[0, .63, .032], [0, .4, .032]], t(.3)),
      times(5, i => at(box(W - .08, .036, .012, i === 2 ? sig(k) : t([.8, .88, 0, .8, .7][i], [1, 2, 0, 1, 3][i])), 0, .845 - i * .043, .034)), many(box(.13, .012, .006), times(5, i => [-.4, .857 - i * .043, .042]), t(.15)), many(box(.42, .012, .006), times(5, i => [.05, .857 - i * .043, .042]), t(.15)),
      many(box(.4, .022, .01), times(4, i => [-.24 + i * .05, .585 - i * .05, .034]), t(.4)), many(box(.022, .022, .01), times(4, i => [-.47 + i * .05, .585 - i * .05, .036]), t(.5, 1)), many(box(.036, .024, .01), times(4, r => times(16, c => [-.42 + c * .052 + (c > 7 ? .04 : 0), .35 - r * .045, .034])).flat(), t(.55)));
    const box1 = (x, a, hot) => at(group(box(.13, .13, .13, hot ? sig(k) : t(.6, a)), at(box(.035, .132, .132, t(.95)), -.03, 0, 0)), x, y - .065, z);
    const pipe = group([-.56, -.2, .04, .24, .56].map(x => at(turn(k.washer(.135, .112, .03, t(.45), 36), 0, 0, H), x + .015, y, z)), times(4, i => { const a = H / 2 + i * H; return bar([-.56, y + Math.sin(a) * .123, z + Math.cos(a) * .123], [.56, y + Math.sin(a) * .123, z + Math.cos(a) * .123], .008, t(.5), 6); }), many(box(.07, .03, .12), [[-.5, .05, z], [.5, .05, z]], t(.35)));
    return k.pack(group(base(k), at(screen, 0, .05, -.36), pipe, box1(-.4, 1), box1(-.08, 2), box1(.14, 1, true), box1(.42, 3), at(hoop(k, .2, .165, .04, t(.15)), .14, y + .04, .5), bar([.28, .1, .52], [.42, .07, .57], .03, t(.2, 1), 14)));
  },
  // The lock in the vise is your own. Try all keys on it before somebody else does.
  metasploit: k => {
    const { group, at, box, many, slab, turn, tube, bar } = k, y = .42, lx = .3, lz = .2;
    const bench = group(at(slab(1.22, .06, .94, .03, t(.75, 3)), 0, y - .06, .06), many(box(.08, y - .1, .08), [[-.52, .05, .44], [.52, .05, .44], [-.52, .05, -.32], [.52, .05, -.32]], t(.4)), at(box(1.0, .03, .7, t(.6)), 0, .14, .06));
    const vise = group(at(slab(.4, .06, .22, .02, t(.3, 1)), lx, y, lz), [-1, 1].map(s => at(box(.05, .17, .2, t(.4, 1)), lx + s * .16, y + .06, lz)), bar([lx + .18, y + .12, lz], [lx + .33, y + .12, lz], .022, t(.7), 12), bar([lx + .32, y + .04, lz], [lx + .32, y + .2, lz], .012, t(.7), 8));
    const lock = group(at(slab(.26, .22, .12, .03, t(.85, 3)), lx, y + .1, lz), tube([[lx - .08, y + .3, lz], [lx - .08, y + .4, lz], [lx, y + .48, lz], [lx + .08, y + .4, lz], [lx + .08, y + .3, lz]], .024, t(.6), 30, 12), at(front(k, .035, .012, t(.05), 20), lx, y + .22, lz + .058), at(box(.026, .07, .012, t(.05)), lx, y + .13, lz + .062));
    const arm = group(at(k.cyl(.11, .1, .07, t(.3), 32), -.12, y, .22), tube([[-.12, y + .06, .22], [-.12, y + .34, .24], [-.08, y + .42, .3], [.04, y + .36, .42]], .034, t(.93), 30, 14), at(k.ball(.055, t(.35, 2), 20), -.12, y + .37, .25), bar([.04, y + .36, .42], [.2, y + .23, .42], .03, t(.93), 12), at(k.ball(.045, t(.35, 2), 18), .04, y + .36, .42)), probe = at(turn(key(k, sig(k)), 0, 0, -H), .19, y + .23, .42);
    const rack = group(at(box(1.12, .56, .04, t(.88)), 0, y + .02, -.36), many(box(.02, .02, .06), times(6, i => [-.45 + i * .18, y + .5, -.32]), t(.2)), times(6, i => { const o = i % 3 === 1 ? group(bar([0, 0, 0], [0, .24, 0], .02, t(.4), 12), at(box(.09, .06, .04, t(.4)), 0, .24, 0)) : i % 3 === 2 ? group(bar([0, 0, 0], [0, .15, 0], .034, t(.5, 1), 14), bar([0, .15, 0], [0, .32, 0], .013, t(.6), 8)) : key(k, t(.6, i ? 2 : 3)); return at(o, -.45 + i * .18, y + .12, -.31); }));
    return k.pack(group(base(k), bench, rack, vise, lock, arm, probe));
  },
  // A table with chains on it: only the white ends are kept. The salt shaker spoils it.
  'rainbow-table': k => {
    const { group, at, box, ball, many, slab, turn, bar } = k, y = .46, X = c => -.46 + c * .16, Z = r => -.36 + r * .165, C = [null, t(.55, 1), t(.75, 1), t(.6, 2), t(.75, 3), t(.5, 3)], hot = 3;
    const legs = many(box(.07, y - .1, .07), [[-.5, .05, .46], [.5, .05, .46], [-.5, .05, -.42], [.5, .05, -.42]], t(.4)), top = at(slab(1.2, .05, 1.06, .04, t(.93)), 0, y - .05, .02);
    const strips = times(5, i => at(box(.13, .01, .92, C[i + 1]), X(i + 1), y, -.03)), cards = many(box(.12, .035, .12), times(6, r => [[X(0), y, Z(r)], [X(6), y, Z(r)]]).flat().filter(([, , z]) => z !== Z(hot)), t(.98)), hots = [0, 6].map(c => at(box(.12, .035, .12, sig(k)), X(c), y, Z(hot)));
    const links = times(6, r => bar([X(0) + .05, y + .045, Z(r)], [X(6) - .05, y + .045, Z(r)], .01, r === hot ? sig(k) : t(.3), 8)), beads = times(5, i => many(ball(.042, {}, 16), times(6, r => r).filter(r => r !== hot).map(r => [X(i + 1), y + .045, Z(r)]), t(.4))), red = many(ball(.048, {}, 16), times(5, i => [X(i + 1), y + .05, Z(hot)]), sig(k));
    const salt = group(k.revolve([[0, 0], [.1, 0], [.105, .02], [.075, .2], [0, .2]], {}, t(.97), 32), at(k.revolve([[.08, 0], [.083, .05], [.055, .1], [0, .11]], {}, t(.45), 32), 0, .2, 0), many(ball(.008, {}, 8), [[0, .312, 0], [.03, .306, .02], [-.03, .306, .02], [0, .306, -.035]], t(.1)));
    const grains = many(box(.014, .014, .014), times(16, i => [.34 + Math.sin(i * 2.4) * .14, y + .002, .455 + Math.cos(i * 1.7) * .05, i]), t(.6)), k1 = at(turn(key(k, sig(k)), 0, .3, 0), X(0), y + .035, Z(hot)); k1.scale.setScalar(.85);
    return k.pack(group(base(k), legs, top, strips, cards, hots, links, beads, red, k1, at(salt, .1, y, .47), grains));
  },
  // The lid is the screen, and each tool has its place in the foam.
  'kali-linux': k => {
    const { group, at, box, many, slab, turn, tube, bar } = k, y = .27;
    const tray = group(at(slab(1.12, .2, .72, .05, t(.25, 1)), 0, .05, .16), at(slab(1.04, .02, .64, .03, t(.12)), 0, .25, .16), [-.34, .34].map(x => at(box(.1, .07, .02, t(.8)), x, .15, .525)), tube([[-.13, .14, .53], [-.13, .14, .59], [.13, .14, .59], [.13, .14, .53]], .02, t(.3), 24, 10));
    const lid = at(turn(group(slab(1.12, .1, .72, .05, t(.25, 1)), at(slab(1.0, .01, .6, .02, t(.06)), 0, .1, 0), many(box(.02, .006, .05), [[-.42, .11, -.2]], sig(k)), many(box(.3, .006, .02), [[-.24, .11, -.2]], t(.8)), many(box(1, .006, .02), [[-.22, .11, -.12, 0, .42, 1, 1], [-.17, .11, -.05, 0, .52, 1, 1], [-.27, .11, .02, 0, .32, 1, 1]], t(.6, 2)), many(box(.02, .006, .05), [[-.42, .11, .12]], sig(k)), at(box(.03, .006, .05, t(.97)), -.36, .11, .12),
      [[0, .13, .1], [1, .2, .16], [2, .3, .1], [3, .38, .2]].map(([i, x, h]) => at(box(.05, .006, h, t(.6, i % 2 ? 1 : 3)), x, .11, .18 - h / 2)), at(box(.36, .006, .012, t(.8)), .26, .11, .19)), H - .22, 0, 0), 0, .62, -.27);
    const flat = o => turn(o, -H, 0, 0), glassy = at(flat(lens(k, .13)), -.36, y + .02, .06), gold = at(flat(key(k, t(.7, 3))), -.05, y + .02, .4);
    const antenna = group(at(box(.15, .05, .2, t(.93)), .16, y, .3), many(box(.02, .01, .02), [[.12, y + .05, .37], [.16, y + .05, .37]], sig(k)), [-.045, .045].map(d => bar([.16 + d, y + .04, .21], [.16 + d * 1.6, y + .34, .19], .013, t(.3), 10)));
    const hammer = group(bar([.42, y + .025, .42], [.42, y + .025, .06], .02, t(.6, 3), 12), at(box(.2, .06, .07, t(.7)), .42, y, .01)), stick = group(at(slab(.09, .035, .17, .02, sig(k)), -.38, y, .37), at(box(.055, .022, .06, t(.85)), -.38, y + .006, .26)), wire = tube([[-.2, y + .02, -.06], [-.08, y + .02, -.09], [0, y + .02, 0], [.08, y + .02, -.08], [.2, y + .02, -.03]], .016, t(.6, 2), 30, 10);
    return k.pack(group(base(k), tray, lid, glassy, gold, antenna, hammer, stick, wire));
  },
};
