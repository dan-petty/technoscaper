// Radio for everybody: broadcasts, radar and its kitchen child, and the tags and small networks of a home.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sig = k => ({ kind: k.KIND.signal, tone: .6 }), glass = (k, tone = .3) => ({ kind: k.KIND.glass, tone }), screen = k => ({ kind: k.KIND.screen, tone: .3 });
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint, seg = 5) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, h / 2, -d / 2), hint);
/** Cylinder along z, centred on the origin. */
const rod = (k, r, l, hint, seg = 24) => { const m = k.cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** Part of a flat ring that lies on y: a wave that runs from a point, opening towards the angle `mid`. */
const arc = (k, r, mid, wide, y, thick, hint) => k.tube(times(9, i => { const a = mid + (i / 8 - .5) * wide; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), thick, hint, 20, 6);

export default {
  // A cathedral radio: the arch made room for the loudspeaker above the dial.
  'am-radio': k => {
    const { group, at, box, extrude, many, cyl } = k, arch = (w, h, n = 16) => [[-w, 0], [w, 0], ...times(n + 1, i => { const a = i / n * Math.PI; return [Math.cos(a) * w, h + Math.sin(a) * w]; })], back = (p, d, hint) => at(extrude(p, d, hint), 0, 0, -d / 2);
    return k.pack(group(box(1.12, .06, .62, { tone: .3 }), at(back(arch(.5, .72), .5, { tone: .45, accent: 2 }), 0, .06, 0), at(back(arch(.37, .28), .02, { tone: .9 }), 0, .53, .26), many(box(.035, 1, .03), [-.24, -.12, 0, .12, .24].map(x => [x, .53, .28, 0, 1, .28 + Math.sqrt(.137 - x * x), 1]), { tone: .3 }),
      at(plate(k, .36, .16, .03, .07, screen(k)), 0, .3, .265), at(box(.012, .13, .02, sig(k)), .06, .315, .285), ...[-.3, 0, .3].map(x => at(rod(k, x ? .055 : .04, .07, { tone: .15 }, 16), x, .19, .285))));
  },
  // The antenna is as long as a quarter of the wave, so it folds into the case.
  'fm-radio': k => {
    const { group, at, box, bar, many } = k, holes = times(49, i => [i % 7 - 3, Math.floor(i / 7) - 3]).filter(([x, y]) => x * x + y * y < 11);
    return k.pack(group(at(plate(k, 1.12, .66, .3, .07, { tone: .85 }), 0, .02, 0), at(plate(k, .52, .5, .02, .06, { tone: .3 }), -.25, .1, .155), many(box(.034, .034, .02), holes.map(([x, y]) => [-.25 + x * .062, .333 + y * .062, .17]), { tone: .95 }),
      at(box(.46, .15, .02, screen(k)), .27, .45, .155), many(box(.012, .06, .01), times(9, i => [.09 + i * .045, .49, .17]), { tone: .95 }), at(box(.016, .15, .02, sig(k)), .33, .45, .172), at(rod(k, .1, .07, { tone: .5, accent: 2 }, 28), .38, .24, .18), at(rod(k, .055, .06, { tone: .3 }, 20), .15, .24, .175),
      ...[-.46, .46].map(x => bar([x, .66, 0], [x, .84, 0], .025, { tone: .3 })), bar([-.48, .84, 0], [.48, .84, 0], .035, { tone: .3 }, 10),
      bar([.42, .68, -.1], [.54, .98, -.1], .02, { tone: .6 }), bar([.54, .98, -.1], [.64, 1.23, -.1], .014, { tone: .75 }), bar([.64, 1.23, -.1], [.72, 1.43, -.1], .009, { tone: .9 }), at(k.ball(.022, sig(k), 8), .72, 1.44, -.1)));
  },
  television: k => {
    const { group, at, box, bar, many } = k;
    return k.pack(group(...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => bar([x * .42, .3, z * .2], [x * .5, 0, z * .27], .022, { tone: .25 }, 8)), at(plate(k, 1.12, .8, .54, .06, { tone: .5, accent: 2 }), 0, .28, 0), at(plate(k, .8, .66, .03, .1, { tone: .92 }), -.12, .35, .275), at(plate(k, .7, .56, .04, .16, screen(k), 8), -.12, .4, .285),
      // The picture of the first test: one straight line.
      at(box(.03, .34, .02, sig(k)), -.12, .51, .3), ...[.86, .7].map(y => at(rod(k, .058, .06, { tone: .95 }, 18), .42, y, .29)), many(box(.2, .018, .02), times(5, i => [.42, .4 + i * .042, .272]), { tone: .15 }),
      at(k.cyl(.12, .07, .07, { tone: .2 }, 20), 0, 1.08, -.05), ...[-1, 1].map(s => group(bar([s * .03, 1.13, -.05], [s * .36, 1.46, -.05], .011, { tone: .7 }), at(k.ball(.022, { tone: .3 }, 8), s * .36, 1.46, -.05)))));
  },
  // The antenna turns once, the line on the screen turns with it, and each echo leaves a spot.
  radar: k => {
    const { group, at, box, bar, turn, cyl, tube } = k, W = .5, hh = .2, bow = (x, y) => .3 * (x / W) ** 2 + .1 * (y / hh) ** 2, ribs = [...[-1, -.5, 0, .5, 1].map(y => times(9, i => { const x = -W + i * W / 4, e = y * hh * Math.sqrt(1 - .75 * (x / W) ** 2); return [x, e, bow(x, e)]; })), ...times(9, i => { const x = -W + i * W / 4, e = hh * Math.sqrt(1 - .75 * (x / W) ** 2); return [-1, 0, 1].map(s => [x, s * e, bow(x, s * e)]); })];
    return k.pack(group(at(group(box(.5, .05, .5, { tone: .4 }), at(k.lattice(.34, .2, .72, 3, .018, { tone: .4 }), 0, .05, 0), at(cyl(.13, .13, .1, { tone: .25 }, 20), 0, .77, 0), at(turn(group(...ribs.map(r => tube(r, .012, { tone: .85 }, 12, 5)), bar([0, -.22, .03], [0, -.12, .34], .014, { tone: .3 }), at(box(.09, .06, .07, sig(k)), 0, -.12, .32), bar([0, -.25, 0], [0, 0, 0], .03, { tone: .3 })), 0, .35, 0), 0, 1.12, 0)), -.12, 0, -.25),
      at(turn(group(box(.5, .3, .3, { tone: .7 }), at(turn(group(rod(k, .22, .05, { tone: .25 }, 36), at(rod(k, .185, .03, screen(k), 36), 0, 0, .025), at(k.turn(k.washer(.11, .1, .01, { tone: .9 }, 32), H, 0, 0), 0, 0, .04), at(turn(box(.012, .18, .012, sig(k)), 0, 0, -.8), 0, 0, .044), ...[[-.08, .06], [.05, -.11]].map(([x, y]) => at(box(.032, .024, .014, sig(k)), x, y, .042))), -.6, 0, 0), 0, .33, .08)), 0, .15, 0), .24, 0, .36)));
  },
  // The holes of the net in the door are much smaller than the wave, so light gets out and the wave does not.
  'microwave-oven': k => {
    const { group, at, box, cyl, many, ball, turn } = k, white = { tone: .92 }, dark = { tone: .2 };
    return k.pack(group(many(cyl(.035, .035, .04, { tone: .15 }, 10), [[-.38, 0, .16], [.48, 0, .16], [-.38, 0, -.36], [.48, 0, -.36]], { tone: .15 }), ...[[.76, .05, .62, -.08, .04], [.76, .05, .62, -.08, .67]].map(([w, h, d, x, y]) => at(box(w, h, d, white), x, y, -.1)), at(box(.05, .68, .62, white), -.485, .04, -.1), at(box(.26, .68, .62, white), .43, .04, -.1), at(box(.76, .58, .04, dark), -.08, .09, -.39), at(box(.74, .02, .56, dark), -.08, .09, -.08),
      at(cyl(.24, .24, .025, glass(k), 32), -.08, .13, -.06), at(ball(.1, { accent: 2, tone: .6 }, 14), -.08, .24, -.06), ...[.42, .5, .58].map((y, i) => k.tube(times(13, n => [.26 - n * .045, y + (n % 2 ? .025 : -.025), -.2 + i * .06]), .014, sig(k), 36, 5)),
      at(turn(group(at(box(.78, .66, .05, { tone: .8 }), .39, 0, 0), at(box(.58, .44, .02, dark), .39, .11, -.027), many(box(.022, .022, .012), times(54, n => [.15 + (n % 9) * .06, .15 + Math.floor(n / 9) * .066, -.041]), { tone: .95 })), 0, -1.95, 0), -.5, .05, .23),
      at(box(.19, .09, .02, screen(k)), .43, .56, .215), many(box(.045, .045, .025), times(12, i => [.37 + (i % 3) * .06, .2 + Math.floor(i / 3) * .075, .215]), { tone: .45 }), at(box(.18, .07, .03, sig(k)), .43, .1, .215)));
  },
  rfid: k => {
    const { group, at, box, bar, turn } = k, zig = s => { const p = [[s * .07, 0]]; for (let i = 0; i < 4; i++) { const x = s * (.14 + i * .07); p.push([x, i % 2 ? -.1 : .1], [x + s * .035, i % 2 ? -.1 : .1]); } p.push([s * .42, 0], [s * .5, 0]); return p; }, line = p => p.slice(1).map((q, i) => bar([p[i][0], .05, p[i][1]], [q[0], .05, q[1]], .012, { tone: .95, accent: 2 }));
    return k.pack(group(at(turn(group(box(1.16, .035, .38, { tone: .85 }), ...[-1, 1].flatMap(s => line(zig(s))), at(box(.15, .03, .1, { tone: .35 }), 0, .03, 0), at(box(.05, .035, .05, { tone: .05 }), 0, .055, 0)), 0, 0, 0), 0, 0, .36),
      at(group(box(.4, .04, .24, { tone: .3 }), at(box(.06, .3, .05, { tone: .3 }), 0, .04, -.03), at(plate(k, .56, .56, .07, .05, { tone: .92 }), 0, .32, 0), at(plate(k, .44, .44, .02, .03, { tone: .7 }), 0, .38, .04), at(box(.05, .025, .02, sig(k)), .2, .345, .045)), 0, 0, -.38),
      ...[.16, .28, .4].map(r => at(k.tube(times(9, i => { const a = -.7 + i * .175; return [Math.sin(a) * r * 1.1, .5 - r * .75, Math.cos(a) * r]; }), .012, sig(k), 20, 6), 0, .1, -.32))));
  },
  // The coil of the card is drawn on top of it. In a real card it lies inside.
  nfc: k => {
    const { group, at, box, turn, tube, many } = k, loop = (w, h, r) => { const c = [[w - r, h], [w, h - r], [w, r - h], [w - r, -h], [r - w, -h], [-w, r - h], [-w, h - r], [r - w, h]]; return c.flatMap((p, i) => { const q = c[(i + 1) % 8]; return k.bar([p[0], .03, p[1]], [q[0], .03, q[1]], .0085, { tone: .95 }); }); };
    return k.pack(group(at(turn(group(plate(k, .56, .98, .16, .08, { tone: .3 }), at(box(.42, .26, .02, screen(k)), 0, .64, .075), many(box(.1, .06, .03), times(12, i => [(i % 3 - 1) * .14, .1 + Math.floor(i / 3) * .1, .08]), { tone: .92 }), at(box(.24, .05, .03, sig(k)), 0, .52, .08)), -1.05, 0, 0), 0, .08, .44),
      ...[0, 1, 2].map(i => at(turn(tube(times(9, j => { const a = -.75 + j * .1875; return [Math.sin(a) * (.12 + i * .08), Math.cos(a) * (.12 + i * .08), 0]; }), .011, sig(k), 18, 6), -.1, 0, 0), .02, .6 + i * .01, -.12)),
      at(turn(group(k.turn(at(plate(k, .86, .54, .025, .05, { tone: .6, accent: 1 }), 0, -.27, 0), -H, 0, 0), ...[0, 1, 2].flatMap(i => loop(.39 - i * .028, .23 - i * .028, .05)), at(box(.11, .02, .09, { tone: .9, accent: 2 }), -.24, .02, 0)), .42, .12, 0), .02, 1.08, -.1)));
  },
  // Each thing speaks with its neighbors. The sensor at the door reaches the hub in two steps.
  'zigbee-thread': k => {
    const { group, at, box, cyl, ball, bar, turn } = k, P = { hub: [-.38, .3], lamp: [.02, -.3], plug: [.4, .32], door: [.48, -.36], wall: [-.44, -.38] }, top = { hub: .2, lamp: .86, plug: .28, door: .5, wall: .4 }, link = (a, b) => bar([P[a][0], top[a], P[a][1]], [P[b][0], top[b], P[b][1]], .012, sig(k));
    return k.pack(group(box(1.2, .04, 1.1, { tone: .75 }),
      at(group(cyl(.17, .17, .1, { tone: .95 }, 32), at(cyl(.15, .15, .012, { tone: .4 }, 32), 0, .1, 0), at(ball(.03, sig(k), 8), 0, .13, 0)), P.hub[0], .04, P.hub[1]),
      at(group(cyl(.13, .13, .03, { tone: .2 }, 24), cyl(.018, .018, .5, { tone: .3 }, 8), at(cyl(.2, .11, .22, { tone: .9, accent: 2 }, 28), 0, .5, 0), at(ball(.03, sig(k), 8), 0, .8, 0)), P.lamp[0], .04, P.lamp[1]),
      at(group(plate(k, .24, .24, .12, .05, { tone: .92 }), at(rod(k, .08, .03, { tone: .3 }, 24), 0, .12, .055), ...[-.03, .03].map(x => at(rod(k, .012, .02, { tone: .95 }, 8), x, .12, .07)), at(ball(.025, sig(k), 8), 0, .25, 0)), P.plug[0], .04, P.plug[1]),
      at(group(box(.05, .62, .26, { tone: .45 }), at(box(.05, .15, .06, { tone: .95 }), -.05, .38, .06), at(ball(.025, sig(k), 8), 0, .46, 0)), P.door[0], .04, P.door[1]),
      at(group(at(turn(plate(k, .24, .3, .05, .03, { tone: .92 }), 0, .4, 0), 0, .1, 0), box(.06, .12, .06, { tone: .4 }), at(turn(at(box(.09, .13, .03, { tone: .4 }), 0, .19, .03), 0, .4, 0), 0, 0, 0), at(ball(.025, sig(k), 8), 0, .38, 0)), P.wall[0], .04, P.wall[1]),
      link('door', 'lamp'), link('lamp', 'hub'), link('plug', 'hub'), link('plug', 'lamp'), link('wall', 'lamp'), link('wall', 'hub')));
  },
  // The rings are pulses: thin and sharp, with nothing between them.
  'ultra-wideband': k => {
    const { group, at, box, cyl, turn, extrude, washer } = k, arrow = extrude([[0, .15], [.11, 0], [.04, .02], [.04, -.12], [-.04, -.12], [-.04, .02], [-.11, 0]], .02, sig(k)), c = [-.32, .3];
    return k.pack(group(at(group(cyl(.2, .2, .05, { tone: .6 }, 36), at(cyl(.2, .15, .04, { tone: .95 }, 36), 0, .05, 0), at(washer(.1, .085, .01, { tone: .5 }, 28), 0, .09, 0), at(turn(washer(.09, .06, .02, { tone: .3 }, 20), 0, 0, 0), -.24, .01, .1)), c[0], 0, c[1]), ...[.32, .46, .6].map((r, i) => at(arc(k, r, 2.4, 1.15 - i * .12, .06, .014, sig(k)), c[0], 0, c[1])),
      at(turn(group(plate(k, .5, .98, .07, .08, { tone: .25 }), at(plate(k, .44, .9, .02, .06, screen(k)), 0, .04, .035), at(turn(arrow, 0, 0, .5), 0, .6, .05), at(box(.24, .05, .02, { tone: .95 }), 0, .27, .05), at(box(.14, .03, .02, { tone: .7 }), 0, .2, .05)), -.22, -.3, 0), .26, 0, -.24)));
  },
  // Jansky's merry-go-round of 1932: two curtains of bent tube on a wooden frame, on four car wheels. The front curtain listens, the other one is its mirror.
  'radio-telescope': k => {
    const { group, at, box, cyl, bar, ring, turn, tube, extrude, washer, KIND } = k, wood = { tone: .82 }, dark = { tone: .35 }, L = .62, y0 = .2, y1 = .56, D = .1, R = .44, W = .075;
    const curtain = (z, r, hint) => times(12, i => { const a = -L + .035 + i * .105, up = i % 2, b = [a, up ? y1 : y0, z], c = [a + .105, up ? y1 : y0, z]; return [bar([a, y0, z], [a, y1, z], r, hint, 8), i < 11 ? bar(b, c, r, hint, 8) : 0]; });
    const side = z => [bar([-L, y0 - .035, z], [L, y0 - .035, z], .022, wood, 4), bar([-L, y1 + .035, z], [L, y1 + .035, z], .018, wood, 4), ...[-L, L].map(x => bar([x, y0 - .035, z], [x, y1 + .035, z], .02, wood, 4))];
    const wheel = group(turn(group(ring(W, .018, dark, 28), cyl(.022, .022, .03, dark, 12)), 0, 0, H), ...times(4, i => { const a = i * H / 2, c = Math.cos(a) * W, s = Math.sin(a) * W; return bar([0, -c, -s], [0, c, s], .008, wood, 4); }));
    const frame = group(...side(-D), ...side(D), ...[-L, 0, L].flatMap(x => [y0 - .035, y1 + .035].map(y => bar([x, y, -D], [x, y, D], .016, wood, 4))), ...curtain(-D, .013, { tone: .6 }), ...curtain(D, .024, sig(k)),
      ...[-1, 1].flatMap(s => [-1, 1].map(z => at(wheel.clone(), s * (R - .01), W + .05, z * D))), ...[-1, 1].map(s => bar([s * (R - .01), W + .05, -D - .03], [s * (R - .01), W + .05, D + .03], .016, dark, 6)), cyl(.05, .05, .2, dark, 16));
    const shed = group(box(.24, .17, .2, { tone: .72 }), at(turn(extrude([[-.13, 0], [.13, 0], [0, .1]], .28, { tone: .4 }), 0, H, 0), 0, .17, 0), at(box(.07, .12, .01, { tone: .25 }), -.04, 0, .1), at(box(.01, .06, .07, { tone: .2 }), .12, .07, 0));
    return k.pack(group(box(1.26, .03, 1.26, { kind: KIND.ground, tone: .6 }), at(washer(R + .05, R - .05, .02, { tone: .92 }, 56), 0, .03, 0), at(turn(frame, 0, .42, 0), 0, .03, 0), at(shed, -.34, .03, .46), tube([[0, .04, .06], [-.06, .04, .26], [-.2, .04, .4]], .012, sig(k), 16, 6)));
  },
};
