// The workbench: boards and printers for makers, and the small tools that test how much a computer, a phone or a shop trusts.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), screen = (k, tone = .3) => ({ kind: k.KIND.screen, tone }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
/** Points of an arc from a to b that rises by h in the middle. */
const arc = (a, b, h, n = 12) => times(n + 1, i => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * h, a[2] + (b[2] - a[2]) * u]; });

export default {
  // The board of an Uno: USB and power on the left, sockets along both long sides, the long chip in front. Its program has the lamp on.
  arduino: k => {
    const { group, at, box, cyl, ball, many, tube, turn } = k, y = .15, top = y + .03, pin = i => -.12 + i * .056;
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), many(cyl(.03, .03, .1, {}, 12), [[-.42, .05, -.13], [-.42, .05, .47], [.42, .05, -.13], [.42, .05, .47]], t(.5)),
      at(box(1.0, .03, .76, t(.5, 1)), 0, y, .17), at(box(.26, .18, .2, t(.85)), -.46, top, -.03), at(box(.02, .1, .13, t(.1)), -.592, top + .04, -.03), // the USB socket
      at(box(.24, .16, .17, t(.1)), -.44, top, .42), at(turn(cyl(.05, .05, .02, t(.7), 18), 0, 0, H), -.56, top + .09, .42), // power
      at(box(.62, .12, .06, t(.12)), .16, top, -.16), at(box(.5, .12, .06, t(.12)), .22, top, .5), many(box(.03, .008, .03), [...times(11, i => [pin(i), top + .12, -.16]), ...times(9, i => [pin(i) + .12, top + .12, .5])], t(.75)),
      at(box(.56, .07, .13, t(.08)), .2, top + .02, .28), many(box(.022, .05, .02), times(12, i => [-.05 + i * .045, top, .205]), t(.8)), many(box(.022, .05, .02), times(12, i => [-.05 + i * .045, top, .355]), t(.8)), at(box(.13, .035, .13, t(.12)), -.16, top, .06), at(cyl(.045, .045, .09, t(.8), 20), -.24, top, .24), at(cyl(.045, .045, .09, t(.8), 20), -.24, top, .37), at(box(.07, .05, .07, t(.8)), .42, top, .02), at(cyl(.022, .022, .03, sig(k), 14), .42, top + .05, .02),
      // the lamp, large: a round body with a flange and two legs in a small block
      at(box(.46, .1, .22, t(.97)), .1, .05, -.44), at(cyl(.018, .018, .3, t(.7), 10), .04, .15, -.44), at(cyl(.018, .018, .3, t(.7), 10), .16, .15, -.44), at(cyl(.17, .17, .035, sig(k), 32), .1, .44, -.44), at(cyl(.15, .15, .2, sig(k), 32), .1, .475, -.44), at(ball(.15, sig(k), 28), .1, .675, -.44),
      tube([[pin(1), top + .12, -.16], [pin(1), top + .3, -.18], [-.08, top + .28, -.36], [-.07, .15, -.44]], .017, sig(k), 24, 8), tube([[pin(8), top + .12, -.16], [pin(8), top + .3, -.18], [.3, top + .28, -.36], [.27, .15, -.44]], .017, t(.12), 24, 8)));
  },
  // The board of a Raspberry Pi: pins at the back, the tall sockets on the right, screens and power at the front, and a camera on a flat cable.
  'raspberry-pi': k => {
    const { group, at, box, cyl, many, tube, turn } = k, y = .13, top = y + .03;
    const usb = z => at(group(box(.26, .24, .19, t(.85)), many(box(.012, .06, .14), [[.132, .035, 0], [.132, .135, 0]], t(.1))), .43, top, z);
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), many(cyl(.03, .03, .08, {}, 12), [[-.47, .05, -.17], [-.47, .05, .4], [.2, .05, -.17], [.2, .05, .4]], t(.6)),
      at(k.slab(1.06, .03, .74, .05, t(.45, 2)), 0, y, .12), at(box(.74, .04, .09, t(.1)), -.13, top, -.185), many(box(.014, .1, .014), times(40, i => [-.46 + (i % 20) * .035, top + .03, i < 20 ? -.203 : -.167]), t(.7, 3)),
      at(box(.22, .05, .22, t(.85)), -.12, top, .08), at(box(.18, .008, .18, t(.7)), -.12, top + .05, .08), at(box(.18, .035, .13, t(.08)), .13, top, .06), at(box(.12, .035, .12, t(.08)), .16, top, .29), at(box(.14, .03, .11, t(.75)), -.4, top, -.02),
      usb(-.13), usb(.1), at(group(box(.28, .22, .2, t(.7)), at(box(.012, .13, .13, t(.08)), .142, .04, 0), at(box(.012, .03, .03, sig(k)), .143, .18, .06)), .42, top, .345),
      at(box(.13, .055, .09, t(.85)), -.4, top, .47), at(box(.1, .025, .012, t(.08)), -.4, top + .015, .517), ...[-.2, -.06].map(x => at(group(box(.1, .05, .09, t(.85)), at(box(.07, .022, .012, t(.08)), 0, .014, .046)), x, top, .47)),
      at(box(.03, .07, .24, t(.95)), .04, top, .36), // the holder of the flat cable, then the cable and the camera
      ...times(3, i => tube([[.02, top + .07, .28 + i * .07], [-.02, .42, .28 + i * .06], [-.12, .5, .1 + i * .05], [-.3 + i * .05, .5, -.3], [-.3 + i * .05, .62, -.44]], .016, t(.97), 26, 6)),
      at(box(.32, .32, .03, t(.45, 2)), -.26, .6, -.44), at(box(.17, .17, .05, t(.1)), -.26, .675, -.405), at(turn(cyl(.06, .068, .06, t(.2), 24), H, 0, 0), -.26, .76, -.38), at(turn(cyl(.038, .038, .012, sig(k), 20), H, 0, 0), -.26, .76, -.32), at(box(.04, .56, .04, t(.6)), -.26, .05, -.47)));
  },
  // A printer with a frame of two posts. The vase below the hot tip is half done, and its layers show.
  '3d-printing': k => {
    const { group, at, box, cyl, many, tube, turn, washer } = k, r = u => .13 + .055 * Math.sin(u * 5.2 + .4), n = 13, bed = .19, high = bed + n * .034, bar = high + .2, a = 2.1;
    const tip = [Math.cos(a) * r(1), high, Math.sin(a) * r(1)];
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), at(box(.96, .07, .2, t(.2)), 0, .05, -.28), at(box(.2, .07, .84, t(.2)), 0, .05, .1), at(box(.62, .03, .62, t(.35)), 0, bed - .04, .06), at(box(.58, .01, .58, t(.7)), 0, bed - .01, .06),
      many(box(.07, .98, .07), [[-.42, .12, -.28], [.42, .12, -.28]], t(.25)), at(box(.91, .07, .07, t(.25)), 0, 1.1, -.28), many(cyl(.014, .014, .95, {}, 10), [[-.35, .12, -.25], [.35, .12, -.25]], t(.75)), at(box(.8, .05, .05, t(.75)), 0, bar, -.22), many(box(.1, .13, .1), [[-.38, bar - .04, -.24], [.38, bar - .04, -.24]], t(.12)),
      at(group(box(.17, .17, .13, t(.12)), at(cyl(.045, .045, .02, t(.7), 20), 0, .17, 0)), tip[0], bar - .06, -.12), at(box(.12, .05, .3, t(.12)), tip[0], bar - .06, -.02), at(box(.09, .07, .09, t(.7, 2)), tip[0], bar - .13, tip[2] + .06), at(cyl(.035, .008, .07, t(.6, 2), 16), tip[0], high + .002, tip[2] + .06),
      ...times(n, i => { const q = r(i / (n - 1)); return at(washer(q, q - .035, .026, i === n - 1 ? sig(k) : t(.6, 1), 40), 0, bed + i * .034, .06); }),
      at(turn(cyl(.2, .2, .02, t(.4), 36), H, 0, 0), .16, 1.36, -.37), at(turn(cyl(.2, .2, .02, t(.4), 36), H, 0, 0), .16, 1.36, -.21), at(turn(cyl(.155, .155, .13, t(.6, 1), 36), H, 0, 0), .16, 1.36, -.35), at(box(.05, .24, .05, t(.25)), .16, 1.15, -.41), at(turn(cyl(.03, .03, .26, t(.7), 14), H, 0, 0), .16, 1.36, -.43),
      tube([[.005, 1.36, -.28], [-.03, 1.2, -.22], [tip[0], bar + .3, -.12], [tip[0], bar + .12, -.12]], .013, t(.6, 1), 24, 7), at(box(.24, .12, .03, t(.12)), .28, .06, .53), at(box(.2, .08, .01, screen(k)), .28, .08, .546)));
  },
  // The phone could go to the real access point at the back. It knows the name, so it goes to the box.
  'wifi-pineapple': k => {
    const { group, at, box, cyl, ball, many, tube, turn, bar } = k, x = .14, z = .02;
    const waves = (cx, cy, cz, hint, w = .013) => [.13, .21, .29].map(r => tube(times(13, i => { const a = Math.PI * (.22 + .56 * i / 12); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz]; }), w, hint, 22, 6));
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), at(k.slab(.6, .13, .36, .05, t(.1)), x, .05, z), at(k.slab(.48, .012, .25, .04, t(.3)), x, .18, z), at(cyl(.045, .045, .02, sig(k), 20), x, .19, z), many(box(.045, .025, .01), times(4, i => [x - .2 + i * .075, .1, z + .183]), t(.6)),
      ...[-.24, -.09, .09, .24].flatMap((a, i) => [at(cyl(.026, .026, .06, t(.7, 2), 12), x + a, .1, z - .2), bar([x + a, .16, z - .2], [x + a * 1.5, .74, z - .26], .021, t(.12), 10), at(ball(.026, t(.12), 12), x + a * 1.5, .745, z - .26)]), ...waves(x, .74, z - .26, sig(k)),
      // the real access point, a flat round one on a post
      at(cyl(.03, .04, .4, t(.75), 14), -.47, .05, -.12), at(cyl(.15, .15, .05, t(.97), 32), -.47, .45, -.12), at(cyl(.12, .15, .03, t(.97), 32), -.47, .5, -.12), ...waves(-.47, .5, -.12, t(.6), .011),
      at(group(turn(k.slab(.2, .025, .36, .03, t(.1)), .5, .5, 0), at(turn(box(.17, .008, .3, screen(k)), .5, .5, 0), 0, .027, .006)), -.36, .13, .36), at(box(.1, .07, .08, t(.6)), -.38, .05, .3),
      tube([[-.33, .19, .33], [-.2, .42, .26], [0, .42, .16], [x, .21, z + .02]], .02, sig(k), 28, 8), ...times(5, i => at(ball(.016, t(.55), 10), -.38 - i * .016, .27 + i * .035, .24 - i * .07))));
  },
  // The cover is off: the chip is no memory. Keys come out of the plug and type on the screen.
  'usb-rubber-ducky': k => {
    const { group, at, box, many, turn } = k, p = arc([-.12, .3, .2], [.3, .62, -.3], .3, 5);
    const key = (at3, i) => at(turn(group(box(.13, .05, .13, t(.3)), at(box(.1, .04, .1, i % 2 ? sig(k) : t(.97)), 0, .05, 0)), .35 - i * .08, .5, .25 - i * .1), ...at3);
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), at(turn(group(k.slab(.24, .05, .5, .04, t(.12)), at(box(.18, .02, .42, t(.45, 2)), 0, .05, 0), at(box(.1, .03, .1, t(.08)), 0, .07, -.04), at(box(.08, .02, .12, t(.75)), 0, .07, .13), at(box(.03, .02, .03, sig(k)), .06, .07, -.15),
      at(box(.17, .02, .22, t(.8)), 0, .02, -.35), at(box(.17, .02, .22, t(.8)), 0, .09, -.35), ...[-1, 1].map(s => at(box(.015, .09, .22, t(.8)), s * .078, .02, -.35)), at(box(.14, .025, .18, t(.1)), 0, .04, -.34), many(box(.02, .008, .13), times(4, i => [-.048 + i * .032, .065, -.36]), t(.7, 3))), 0, -.6, 0), -.28, .05, .3),
      at(turn(k.slab(.24, .05, .5, .04, t(.2)), 0, .25, 0), .22, .05, .36), // the cover
      at(box(.32, .03, .22, t(.3)), .14, .05, -.4), at(box(.06, .26, .05, t(.3)), .14, .08, -.43), at(box(.82, .56, .05, t(.15)), .14, .28, -.42), at(box(.75, .49, .012, screen(k)), .14, .315, -.394), many(box(.05, .022, .008), [[-.18, .73, -.386], [-.18, .66, -.386], [-.18, .59, -.386], [-.18, .52, -.386]], sig(k)), ...[[.36, .73], [.5, .66], [.28, .59], [.16, .52]].map(([w, y]) => at(box(w, .022, .008, sig(k)), -.13 + w / 2, y, -.386)),
      ...p.slice(0, 5).map(key)));
  },
  // A card slides through the reader. The rows of bits of its stripe go over to a blank card.
  'magnetic-card-cloner': k => {
    const { group, at, box, many, turn, tube } = k, bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1];
    const card = (blank, w = .56, h = .36) => group(box(w, h, .014, blank ? t(.97) : t(.55, 2)), at(box(w, .1, .004, t(.06)), 0, h - .15, .009), ...(blank ? [] : [at(box(.22, .03, .004, t(.95)), -.12, .06, .009), at(box(.1, .03, .004, t(.95)), .18, .06, .009)]));
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), at(k.slab(.98, .13, .13, .04, t(.15)), 0, .05, .4), at(k.slab(.98, .13, .13, .04, t(.15)), 0, .05, .22), at(box(.96, .06, .06, t(.15)), 0, .05, .31), at(box(.14, .04, .02, t(.6)), .28, .11, .47), many(box(.035, .02, .012), [[-.36, .12, .468], [-.29, .12, .468]], sig(k)),
      at(card(false), -.14, .12, .31), at(box(.5, .06, .2, t(.35)), .1, .05, -.38), at(card(true), .1, .11, -.38),
      ...times(3, r => many(box(.03, .03, .03), bits.flatMap((b, i) => ((b + r * i) % 2 ? [] : [[-.32 + i * .034 + (i / 11) * .1, .56 + r * .07 + Math.sin(i / 11 * Math.PI) * .12, .26 - i * .05]])), r === 1 ? sig(k) : t(.45, r ? 2 : 0))),
      tube([[-.36, .5, .31], [-.3, .74, .2], [0, .94, -.05], [.16, .8, -.28], [.16, .53, -.38]], .014, sig(k), 28, 7)));
  },
  // A milling machine: the frame carries the head, and the cutter follows a path in the block. Chips lie around it.
  'cnc-machine': k => {
    const { group, at, box, cyl, many, tube, turn, washer } = k, top = .62, path = times(41, i => { const a = i / 40 * Math.PI * 2 * .8 + .9; return [-.04 + Math.cos(a) * .13, top + .004, .16 + Math.sin(a) * .1]; }), e = path[40];
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), at(box(.8, .26, .86, t(.35)), -.06, .05, .02), at(box(.92, .06, .42, t(.75)), -.06, .31, .16), many(box(.92, .015, .03), [[-.06, .365, .06], [-.06, .365, .16], [-.06, .365, .26]], t(.15)),
      at(box(.46, .24, .32, t(.6, 1)), -.04, .38, .16), many(box(.07, .16, .14), [[-.31, .38, .16], [.23, .38, .16]], t(.2)), tube(path, .017, sig(k), 60, 8),
      at(box(.34, 1.0, .24, t(.5)), -.06, .31, -.3), at(box(.3, .34, .5, t(.75)), e[0], .94, -.02 + (e[2] - .16)), at(box(.31, .06, .3, t(.5, 1)), e[0], 1.12, .1 + (e[2] - .16)), at(cyl(.09, .075, .1, t(.25), 24), e[0], .84, e[2]), at(cyl(.045, .06, .07, t(.8), 20), e[0], .775, e[2]), at(cyl(.024, .024, .17, t(.95), 14), e[0], .61, e[2]), at(cyl(.1, .1, .16, t(.2), 24), e[0], 1.28, .02),
      many(box(.035, .015, .02), [[-.3, .38, .33, .4], [-.2, .38, .35, 1.2], [.02, .38, .345, .2], [.12, .38, .34, .9], [.24, .38, .3, 1.5], [-.1, .625, .3, .6], [.1, .625, .05, 1.1], [.3, .38, .08, .3]], t(.6, 1)),
      at(box(.05, .5, .05, t(.3)), .48, .05, .3), at(turn(group(box(.24, .3, .06, t(.2)), at(box(.18, .14, .01, screen(k)), 0, .13, .032), many(box(.03, .03, .012), times(4, i => [-.07 + i * .047, .05, .034]), t(.8))), 0, .3, 0), .48, .55, .3)));
  },
  // One foot is in the air. The box in its hands comes from the shelf behind it.
  'humanoid-robot': k => {
    const { group, at, box, cyl, ball, bar, many, turn } = k, light = t(.95), dark = t(.2), hip = .56, x = .1, z = .12;
    const limb = (p, r, a = light) => group(...p.slice(1).map((q, i) => bar(p[i], q, r * (1 - i * .15), a, 14)), ...p.map((q, i) => at(ball(r * 1.18, i === 1 ? sig(k) : dark, 16), ...q)));
    const foot = (px, py, pz, a) => at(turn(k.slab(.1, .05, .2, .03, dark), a, 0, 0), px, py, pz);
    return k.pack(group(k.slab(1.2, .05, 1.2, .06, t(.88)), // the shelf
      many(box(.04, .95, .04), [[-.5, .05, -.5], [.3, .05, -.5], [-.5, .05, -.24], [.3, .05, -.24]], t(.35)), many(box(.86, .03, .3), [[-.1, .2, -.37], [-.1, .55, -.37], [-.1, .9, -.37]], t(.6)), at(box(.26, .2, .22, t(.6, 2)), -.33, .23, -.37), at(box(.26, .2, .22, t(.6, 2)), .1, .23, -.37), at(box(.26, .2, .22, t(.6, 2)), -.33, .58, -.37), at(box(.26, .2, .22, t(.6, 2)), -.3, .93, -.37),
      limb([[x - .08, hip, z], [x - .085, .33, z + .06], [x - .085, .12, z - .02]], .05), foot(x - .085, .05, z + .02, 0), limb([[x + .08, hip, z], [x + .085, .42, z + .19], [x + .085, .2, z + .22]], .05), foot(x + .085, .13, z + .27, -.25),
      at(box(.22, .08, .13, dark), x, hip - .02, z), at(k.slab(.26, .3, .17, .06, light), x, .64, z), at(box(.12, .1, .012, screen(k)), x, .78, z + .088), at(cyl(.035, .035, .05, dark, 14), x, .94, z), at(ball(.09, light, 26), x, 1.055, z), at(box(.125, .06, .05, t(.08)), x, 1.03, z + .055), many(ball(.013, {}, 10), [[x - .03, 1.06, z + .082], [x + .03, 1.06, z + .082]], sig(k)),
      limb([[x - .18, .89, z], [x - .22, .7, z + .05], [x - .17, .7, z + .26]], .038), limb([[x + .18, .89, z], [x + .22, .7, z + .05], [x + .17, .7, z + .26]], .038), at(box(.28, .2, .22, t(.6, 2)), x, .6, z + .3), at(box(.05, .2, .222, t(.8)), x, .601, z + .3)));
  },
  // Rotors of one color turn the same way: two to the left, two to the right.
  drone: k => {
    const { group, at, box, cyl, ball, bar, many, turn } = k, light = t(.95), dark = t(.2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const craft = group(at(k.slab(.3, .12, .46, .06, light), 0, -.06, 0), at(k.slab(.2, .05, .28, .03, dark), 0, .06, -.03), at(box(.2, .045, .012, screen(k)), 0, -.02, .228),
      at(box(.06, .08, .06, dark), 0, -.13, .22), at(ball(.09, dark, 22), 0, -.15, .27), at(turn(cyl(.055, .055, .05, sig(k), 20), H, 0, 0), 0, -.15, .335),
      ...c.flatMap(([x, z]) => { const X = x * .37, Z = z * .34, tint = x * z > 0 ? t(.55, 1) : t(.9); return [bar([x * .11, 0, z * .15], [X, .02, Z], .028, dark, 12), at(cyl(.046, .046, .11, light, 18), X, -.02, Z), at(k.washer(.235, .212, .035, tint, 40), X, .1, Z), at(turn(box(.42, .014, .045, tint), 0, x * z * .6, 0), X, .105, Z), at(cyl(.02, .02, .035, dark, 12), X, .1, Z), bar([X, -.02, Z], [X, -.14, Z], .012, dark, 8)]; }));
    const remote = group(k.slab(.44, .07, .2, .04, t(.45)), at(box(.2, .012, .13, screen(k)), 0, .07, 0), ...[-.16, .16].flatMap(x => [at(cyl(.034, .034, .012, dark, 18), x, .07, .01), bar([x, .08, .01], [x, .125, .01], .012, light, 8)]));
    return k.pack(group(k.slab(1.25, .05, 1.2, .06, t(.88)), at(cyl(.36, .36, .025, t(.4), 44), 0, .05, -.12), at(k.washer(.31, .28, .012, light, 44), 0, .075, -.12), many(box(.04, .012, .26), [[-.08, .075, -.12], [.08, .075, -.12]], light), at(box(.14, .012, .04, light), 0, .075, -.12),
      at(turn(craft, 0, H / 2, 0), 0, .54, -.06), at(remote, .3, .05, .44)));
  },
};
