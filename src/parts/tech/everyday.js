// Technologies that people meet every day: the chip, the card in the computer, the browser, codes on packages, and keys without passwords.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
const base = (k, w = 1.25, d = 1.2) => k.slab(w, .05, d, .06, t(.88));
/** A flat disc or a tube that looks to the front. */
const front = (k, r, h, hint, seg = 32) => k.turn(k.cyl(r, r, h, hint, seg), H, 0, 0);
const hoop = (k, R, r, h, hint, seg = 32) => k.turn(k.washer(R, r, h, hint, seg), H, 0, 0);
/** A page or a box with round corners that stands and looks to the front. Its foot is on y = 0. */
const plate = (k, w, h, d, r, hint) => k.group(k.at(k.turn(k.slab(w, d, h, r, hint), H, 0, 0), 0, h / 2, -d / 2)); // the group keeps the foot at 0 when the plate is moved
/** A real QR code (version 1, level Q). It says TECHNOSCAPER. */
const CODE = ['111111100110101111111', '100000100001001000001', '101110101111001011101', '101110100010101011101', '101110101011001011101', '100000101011001000001', '111111101010101111111', '000000000000000000000', '010010101011010110100', '011111010010111101100', '110110111111101011010', '011001001011000000001', '011001100001010011111', '000000001110111100001', '111111100010100000110', '100000100100000011001', '101110101010011000101', '101110100001100000011', '101110100101001001000', '100000101010011000101', '111111100110111100011'];

export default {
  // The large case is cut open. The parts in front are what one chip replaces.
  'integrated-circuit': k => {
    const { group, at, box, many, cyl, tube, bar, slab } = k, x = i => -.27 + i * .15, y = .2;
    const leg = s => many(box(.05, .02, .12), times(6, i => [x(i), y + .06, s * .36]), t(.93)), foot = s => many(box(.05, y + .02, .02), times(6, i => [x(i), .05, s * .42]), t(.93));
    const chip = group(at(slab(.98, .1, .6, .02, t(.18)), .1, y, 0), at(k.extrude([[-.49, -.3], [.49, -.3], [.49, .3], [-.49, .3]], .08, t(.18), [[[-.24, -.19], [.24, -.19], [.24, .19], [-.24, .19]]]), 0, 0, 0));
    chip.children[1].rotation.x = -H; chip.children[1].position.set(.1, y + .14, 0);
    const die = group(at(box(.46, .01, .36, t(.75, 2)), .1, y + .1, 0), at(box(.24, .025, .2, t(.6, 1)), .1, y + .11, 0), many(box(.2, .006, .012), times(5, i => [.1, y + .135, -.07 + i * .035]), t(.95)), many(box(.012, .006, .15), [[.04, y + .137, 0], [.16, y + .137, 0]], t(.95)),
      [-1, 1].flatMap(s => times(5, i => tube([[.02 + i * .04, y + .14, s * .09], [.0 + i * .05, y + .185, s * .125], [-.02 + i * .06, y + .115, s * .165]], .006, sig(k), 10, 6))));
    const can = (x, r, h) => group(at(cyl(r, r, h, t(.8), 24), x, .15, 0), [-.03, 0, .03].map(d => bar([x + d, .05, d ? .015 : -.02], [x + d, .15, d ? .015 : -.02], .007, t(.5), 6)));
    const resistor = (x, a) => group(bar([x - .08, .1, 0], [x + .08, .1, 0], .036, t(.75, 3), 16), [-.05, -.01, .04].map((d, i) => bar([x + d - .008, .1, 0], [x + d + .008, .1, 0], .039, t(i === 1 ? .95 : .15), 16)), [-1, 1].map(s => k.tube([[x + s * .08, .1, 0], [x + s * .12, .1, 0], [x + s * .125, .05, 0]], .007, t(.5), 10, 6)));
    const old = at(group(can(-.46, .06, .1), resistor(-.2), can(.04, .06, .1), resistor(.3)), 0, 0, .46);
    const all = at(group(chip, die, [-1, 1].map(s => group(leg(s), foot(s)))), -.02, .005, -.15); all.scale.setScalar(.9);
    return k.pack(group(base(k), all, old));
  },
  // Two fans blow through the fins. The gold edge goes into the slot.
  'graphics-card': k => {
    const { group, at, box, many, turn, washer, slab } = k, y = .2, z = .06;
    const fan = x => group(at(hoop(k, .2, .175, .03, t(.75), 40), x, y + .3, z + .1), at(front(k, .176, .01, t(.08), 40), x, y + .3, z + .09), times(9, i => at(turn(box(.05, .13, .012, t(.55)), 0, .5, 0), 0, .035, 0)).map((o, i) => at(turn(o, 0, 0, i * TAU / 9), x, y + .3, z + .112)), at(front(k, .05, .025, sig(k), 24), x, y + .3, z + .105));
    return k.pack(group(base(k), at(slab(1.12, .05, .62, .03, t(.3, 2)), 0, .05, 0), at(box(.9, .07, .1, t(.15)), .06, .1, 0), at(box(.78, .06, .02, t(.8, 3)), .06, .15, 0), at(box(1.02, .56, .025, t(.35, 2)), .02, y, 0), many(box(.012, .5, .08), times(38, i => [-.44 + i * .025, y + .04, .05]), t(.85)),
      at(k.extrude([[-.5, 0], [.5, 0], [.5, .54], [.44, .6], [-.5, .6]], .02, t(.25), [-.25, .25].map(x => k.circle(.19, 0, 40).map(([a, , b]) => [x + a, .3 + b]).slice(1))), 0, y, z + .08), fan(-.25), fan(.25),
      at(box(.02, .78, .2, t(.95)), -.52, .07, .06), many(box(.03, .06, .1), [.25, .4, .55].map(h => [-.53, h, .07]), t(.1)), many(box(.03, .025, .025), times(4, i => [.3 + i * .035, y + .56, -.03]), t(.7, 3)), at(box(.18, .06, .06, t(.12)), .36, y + .56, -.02)));
  },
  // The same page twice: as the text that comes from the network, and as the picture in the window.
  'web-browser': k => {
    const { group, at, box, many, turn, extrude } = k, W = 1.04, h = .84;
    const screen = group(plate(k, W, h, .05, .04, t(.3)), at(box(W - .06, .62, .01, t(.97)), 0, .03, .026), at(box(W - .06, .09, .012, t(.7)), 0, .655, .026), at(plate(k, .7, .055, .01, .025, t(.98)), .06, .672, .036), at(plate(k, .26, .06, .012, .02, t(.7)), -.33, .755, .03), at(plate(k, .22, .05, .012, .02, t(.5)), -.07, .757, .03),
      [-.45, -.39].map((x, i) => at(front(k, .018, .006, t(i ? .5 : .2), 14), x, .7, .036)), at(front(k, .02, .008, t(.6, 2), 14), -.255, .7, .042),
      at(box(.42, .3, .012, t(.8, 1)), -.24, .25, .03), at(extrude([[-.21, 0], [.21, 0], [.21, .06], [.1, .17], [.02, .08], [-.07, .2], [-.21, .05]], .01, t(.45, 2)), -.24, .25, .042), at(front(k, .03, .008, t(.7, 3), 16), -.12, .49, .038),
      many(box(.4, .025, .01), [.52, .46, .4, .34, .28].map((y, i) => [.25 - i % 2 * .03, y, .032, 0, 1 - i % 2 * .15, 1, 1]), t(.35)), many(box(.86, .022, .01), [.19, .13].map(y => [0, y, .032]), t(.35)), at(box(.2, .02, .012, sig(k)), .15, .07, .032));
    const lines = [[0, .16], [1, .3], [2, .22], [2, .34], [1, .12], [0, .16]], source = group(k.slab(.6, .012, .4, .02, t(.98)), lines.map(([d, w], i) => at(box(w, .008, .022, i % 5 ? t(.35) : t(.6, 1)), -.24 + d * .05 + w / 2, .012, -.14 + i * .056)));
    const arrow = at(turn(extrude([[0, 0], [0, .2], [.05, .155], [.085, .225], [.12, .205], [.085, .14], [.15, .135]].map(([x, y]) => [x, y - .2]), .025, t(.05)), 0, 0, 0), .2, .12, .07);
    return k.pack(group(base(k), at(turn(group(screen, arrow), -.1, 0, 0), 0, .06, -.32), at(box(.5, .03, .2, t(.5)), 0, .05, -.34), at(source, .08, .05, .3), k.tube([[-.22, .07, .3], [-.42, .1, .28], [-.5, .2, .1], [-.46, .26, -.22]], .013, sig(k), 30, 8)));
  },
  // The drawers are the index. One is open: the word leads to the pages that have it.
  'search-engine': k => {
    const { group, at, box, many, bar, turn, cyl } = k, w = .72, X = i => -.225 + i * .225, Y = j => .16 + j * .2;
    const drawers = times(12, n => [n % 3, Math.floor(n / 3)]).filter(([i, j]) => !(i === 1 && j === 1));
    const cabinet = group(at(box(w, .9, .46, t(.4, 3)), 0, .05, 0), at(box(w + .06, .04, .5, t(.25)), 0, .95, 0), many(box(.205, .18, .02), drawers.map(([i, j]) => [X(i), Y(j) - .06, .235]), t(.75, 3)), many(box(.1, .045, .008), drawers.map(([i, j]) => [X(i), Y(j) + .04, .248]), t(.97)), many(k.ball(.016, {}, 12), drawers.map(([i, j]) => [X(i), Y(j) - .015, .252]), t(.2)),
      at(box(.205, .18, .02, t(.1)), X(1), Y(1) - .06, .235), at(box(.2, .02, .4, t(.65, 3)), X(1), Y(1) - .055, .44), [-.095, .095].map(d => at(box(.012, .11, .4, t(.65, 3)), X(1) + d, Y(1) - .05, .44)), at(box(.205, .18, .02, t(.75, 3)), X(1), Y(1) - .06, .64), at(box(.1, .045, .008, t(.97)), X(1), Y(1) + .04, .653),
      many(box(.165, .13, .008), times(11, i => [X(1), Y(1) - .03, .28 + i * .032]), t(.97)), at(box(.165, .13, .01, sig(k)), X(1), Y(1) + .05, .456));
    const steps = times(3, i => at(box(.17, .26 - i * .08, .17, t(.9 - i * .15)), .5, .05, .02 + i * .19)), cards = times(3, i => at(turn(group(plate(k, .12, .15, .01, .01, t(.98)), many(box(.08, .012, .004), [.1, .07, .04].map(y => [0, y, .008]), t(.35))), -.15, 0, 0), .5, .31 - i * .08, .02 + i * .19));
    const lens = at(turn(group(hoop(k, .17, .14, .04, t(.15), 40), at(front(k, .14, .01, glass(k, .8), 36), 0, 0, .015), bar([.12, -.12, .02], [.27, -.27, .02], .032, t(.2, 1), 14)), -.2, .15, .25), -.28, .37, .44);
    return k.pack(group(base(k), at(cabinet, -.1, 0, -.3), steps, cards, lens));
  },
  // A closed tube through the open land between the house and the office.
  vpn: k => {
    const { group, at, box, many, extrude, bar, tube, turn } = k, y = .27, P = [[-.42, y, .2], [-.18, y, .2], [.12, y, .0], [.36, y, -.16]];
    const house = group(box(.3, .24, .28, t(.92)), at(turn(extrude([[-.19, 0], [.19, 0], [0, .16]], .32, t(.6, 3)), 0, 0, 0), 0, .24, 0), at(box(.08, .14, .01, t(.3)), -.07, 0, .142), at(box(.09, .08, .01, glass(k, .8)), .07, .09, .142));
    const office = group(box(.32, .72, .32, t(.75, 1)), [0, 1].map(s => many(box(.055, .07, .01), times(15, i => [-.1 + i % 3 * .1, .12 + Math.floor(i / 3) * .115, 0]), t(.98))).map((o, s) => (s ? at(turn(o, 0, H, 0), .163, 0, 0) : at(o, 0, 0, .163))), at(box(.36, .03, .36, t(.35)), 0, .72, 0));
    const Q = [[-.28, .2], [-.18, .2], [.12, 0], [.26, -.1]], tunnel = group(times(11, i => { const x = -.27 + i * .05, z = x < -.18 ? .2 : .2 - (x + .18) * .667, a = x < -.18 ? 0 : .59; return at(turn(k.washer(.105, .088, .022, t(i % 10 ? .95 : .3), 30), 0, a, H), x, y, z); }), [.3, 2.6].map(q => tube(Q.map(([x, z]) => [x, y - Math.sin(q) * .097, z + Math.cos(q) * .097]), .009, t(.6), 24, 6)));
    const eye = (x, z) => group(at(bar([0, 0, 0], [0, .15, 0], .035, t(.15), 12), x, .05, z), at(k.ball(.045, t(.8), 16), x, .245, z)), lock = group(plate(k, .17, .14, .06, .02, t(.7, 3)), at(hoop(k, .062, .04, .03, t(.4), 28), 0, .15, -.015), at(front(k, .02, .008, t(.1), 14), 0, .08, .03));
    return k.pack(group(base(k), at(k.slab(.5, .02, .4, .05, t(.7, 2)), .1, .05, .38), at(house, -.43, .05, .12), at(office, .42, .05, -.34), tunnel, tube([[-.3, y, .2], ...P.slice(1)], .022, sig(k), 40, 10), at(lock, .0, y + .1, .08), eye(.0, .46), eye(.22, .4), many(box(.03, y - .1, .03), [[-.1, .05, .15], [.2, .05, -.05]], t(.45))));
  },
  // At the back the machine of 1865 with its long pendulum. In front the machine that stood in each office of the 1980s.
  fax: k => {
    const { group, at, box, many, bar, turn, slab, tube, extrude } = k, z = -.38;
    const frame = group([-.5, .5].map(x => bar([x, .05, z], [x * .86, 1.32, z], .025, t(.35, 3), 10)), bar([-.47, 1.32, z], [.47, 1.32, z], .035, t(.35, 3), 12), bar([0, 1.32, z], [.2, .62, z], .012, t(.85), 8), at(front(k, .1, .05, t(.7, 3), 30), .2, .6, z - .02), [-1, 1].map(s => at(box(.09, .16, .1, t(.4, 1)), s * .37, .56, z)), at(front(k, .05, .05, t(.9), 24), 0, 1.32, z + .02));
    const machine = group(extrude([[-.3, 0], [.3, 0], [.3, .12], [.05, .24], [-.3, .24]], .74, t(.8)));
    machine.rotation.y = -H; const body = at(group(machine), 0, .05, 0);
    const sheet = (w, h) => group(box(w, h, .008, t(.98)), many(box(w * .7, .016, .003), times(5, i => [0, h * .85 - i * h * .13, .006]), t(.35)));
    const front2 = group(at(turn(box(.44, .012, .16, t(.3)), .44, 0, 0), .11, .235, .37), many(box(.04, .02, .03), times(12, i => [.02 + i % 4 * .06, .262 - Math.floor(i / 4) * .02, .32 + Math.floor(i / 4) * .045]), t(.95)), at(box(.12, .012, .06, sig(k)), .29, .25, .335));
    const hand = group(at(slab(.13, .06, .46, .04, t(.2)), -.28, .3, .16), many(box(.13, .05, .11), [[-.28, .27, -.02], [-.28, .27, .34]], t(.2)), tube([[-.3, .28, .4], [-.42, .15, .46], [-.38, .1, .3], [-.44, .12, .2], [-.37, .14, .08]], .014, t(.25), 40, 8));
    return k.pack(group(base(k), frame, at(group(body, at(group(front2, hand, at(turn(sheet(.42, .36), -.25, 0, 0), .11, .28, .02)), 0, 0, -.2), at(turn(sheet(.42, .24), -1.45, 0, 0), .11, .085, .53)), 0, 0, .06)));
  },
  // Two generations: the typewriter of 1964 that writes on tape, and a machine with a screen and diskettes.
  'word-processor': k => {
    const { group, at, box, many, cyl, slab, turn, bar } = k, keys = (w, n, rows, z) => many(box(w * .75, .02, w * .75), times(n * rows, i => [(i % n - (n - 1) / 2) * w, 0, z + Math.floor(i / n) * w]), t(.95));
    const reel = (x, y) => group(at(front(k, .075, .02, t(.35, 3), 28), x, y, .012), at(front(k, .025, .03, t(.95), 16), x, y, .02));
    const type = group(at(slab(.44, .1, .4, .05, t(.72, 2)), 0, 0, 0), at(slab(.44, .09, .2, .04, t(.72, 2)), 0, .1, -.1), at(keys(.038, 10, 3, .06), 0, .11, 0), at(turn(cyl(.035, .035, .5, t(.2), 20), 0, 0, H), .25, .21, -.12), at(turn(box(.32, .26, .006, t(.99)), -.18, 0, 0), 0, .22, -.15), many(box(.22, .012, .004), times(4, i => [0, .42 - i * .035, -.17 + i * .006]), t(.3)));
    const tape = group(at(box(.46, .52, .22, t(.82)), 0, 0, 0), at(box(.4, .2, .01, t(.6)), 0, .28, .112), at(box(.4, .2, .01, t(.6)), 0, .05, .112), at(group(reel(-.1, .38), reel(.1, .38), reel(-.1, .15), reel(.1, .15)), 0, 0, .118));
    const screen = group(at(slab(.5, .1, .5, .03, t(.86)), 0, 0, 0), at(box(.46, .4, .34, t(.86)), 0, .1, -.06), at(box(.28, .28, .01, t(.12)), -.06, .16, .112), at(box(.25, .24, .008, t(.1)), -.06, .18, .118), many(box(1, .016, .006), [.2, .17, .22, .12, .2, .15].map((w, i) => [-.17 + w / 2, .39 - i * .034, .125, 0, w, 1, 1]), sig(k)), at(box(.05, .28, .01, t(.2)), .16, .16, .112), at(box(.012, .2, .012, t(.9)), .16, .2, .118), at(keys(.042, 10, 3, .14), 0, .11, 0));
    const disk = group(at(turn(slab(.2, .008, .2, .01, t(.15)), 0, .3, 0), 0, 0, 0), at(cyl(.025, .025, .012, t(.95), 18), 0, 0, 0)), page = group(at(turn(slab(.24, .006, .32, .005, t(.99)), 0, -.15, 0), 0, 0, 0));
    return k.pack(group(base(k), at(tape, -.33, .05, -.42), at(type, -.33, .05, .1), at(screen, .3, .05, -.1), at(disk, .44, .056, .43), at(page, .14, .056, .4), many(box(.15, .004, .01), times(5, i => [.14, .064, .32 + i * .04, .15]), t(.4))));
  },
  // The front is open. Light goes from the page to the drum, and the drum prints with powder.
  photocopier: k => {
    const { group, at, box, many, cyl, slab, turn, bar, tube, washer } = k, y = .05, w = .92, d = .72, round = (r, l, hint, x, h) => at(turn(cyl(r, r, l, hint, 40), H, 0, 0), x, h, 0);
    const shell = group(at(box(w, .1, d, t(.85)), 0, y, 0), at(box(w, .72, .03, t(.62)), 0, y + .1, -d / 2 + .015), at(box(.04, .72, d, t(.8)), -w / 2 + .02, y + .1, 0), at(box(.04, .1, d, t(.8)), w / 2 - .02, y + .1, 0), at(box(.04, .44, d, t(.8)), w / 2 - .02, y + .38, 0), at(box(w, .05, .12, t(.85)), 0, y + .8, d / 2 - .06), at(box(w, .05, .08, t(.85)), 0, y + .8, -d / 2 + .04), many(box(.16, .05, d), [[-w / 2 + .08, y + .8, 0], [w / 2 - .08, y + .8, 0]], t(.85)));
    const glassTop = at(box(.6, .02, .52, t(.7, 2)), 0, y + .815, 0), original = group(at(slab(.42, .008, .32, .005, t(.99)), 0, y + .84, .02), many(box(.32, .004, .016), times(5, i => [0, y + .849, -.08 + i * .05]), t(.3)));
    const lid = at(turn(box(.86, .04, .6, t(.4)), -1.15, 0, 0), 0, y + 1.1, -.25);
    const drum = group(round(.19, .5, t(.55, 1), 0, y + .4), round(.05, .56, t(.9), 0, y + .4), many(box(.008, .02, .36), times(5, i => [Math.sin(-.9 + i * .22) * .192, y + .4 + Math.cos(-.9 + i * .22) * .185, .03]), t(.05)));
    const toner = group(at(box(.14, .16, .5, t(.15)), -.3, y + .36, 0), round(.045, .5, t(.3), -.215, y + .44)), heat = group(round(.05, .5, t(.6, 3), .34, y + .26), round(.05, .5, t(.25), .34, y + .16));
    const lamp = group(round(.022, .54, sig(k), -.2, y + .72), many(bar([-.17, y + .71, .2], [-.05, y + .6, .2], .007, sig(k), 8), [[0, 0, 0], [0, 0, -.12], [0, 0, -.24]], sig(k)));
    const copy = group(at(slab(.34, .008, .42, .005, t(.99)), .58, y + .21, .02), many(box(.012, .004, .3), times(5, i => [.5 + i * .05, y + .219, .02]), t(.3))), stock = group(at(box(.3, .1, .44, t(.97)), -.28, y + .1, .02));
    return k.pack(group(base(k, 1.4, 1.1), at(group(shell, glassTop, original, lid, drum, toner, heat, lamp, copy, stock), -.1, 0, 0)));
  },
  // 9 turns on the left and 3 on the right, so a third of the voltage comes out. The arrows are the magnetic field in the iron.
  transformer: k => {
    const { group, at, box, cyl, many, ring, tube, ball, turn, slab } = k, y = .1, w = 1.04, h = .98, a = .21, d = .05, L = -w / 2 + a / 2, top = y + h, z = .136;
    const frame = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], hole = [[-w / 2 + a, a], [-w / 2 + a, h - a], [w / 2 - a, h - a], [w / 2 - a, a]];
    const arrow = (x, v, r) => at(turn(cyl(.042, .002, .1, sig(k), 12), 0, 0, r), x, v, z), run = (x, v, l, m) => at(box(l, m, .012, sig(k)), x, v - m / 2, z);
    const post = (x, q, r, n) => group(at(cyl(r, r * .8, .05 * n, t(.97), 20), x, .05, q), many(cyl(r * 1.25, r * 1.25, .022, {}, 20), times(n, i => [x, .07 + i * .05, q]), t(.97)), at(cyl(.018, .018, .05, t(.3), 10), x, .05 + .05 * n, q));
    const lamp = group(at(cyl(.09, .1, .05, t(.35), 24), 0, 0, 0), at(cyl(.05, .05, .08, t(.9), 20), 0, .05, 0), at(ball(.115, glass(k, .97), 28), 0, .22, 0), many(box(.012, .09, .012), [[-.17, .18, 0], [.17, .18, 0], [0, .37, 0], [-.12, .3, 0], [.12, .3, 0]], sig(k)));
    return k.pack(group(base(k, 1.5, 1.1), many(box(.16, .05, .5), [[L, .05, 0], [-L, .05, 0]], t(.55)), ...times(5, i => at(k.extrude(frame, d, t(i % 2 ? .62 : .4), [hole]), 0, y, (i - 2) * d)),
      many(ring(.2, .021, {}, 40), times(9, i => [L, y + .255 + i * .0585, 0]), t(.6, 1)), many(ring(.21, .046, {}, 40), times(3, i => [-L, y + .35 + i * .14, 0]), t(.6, 2)),
      run(0, top - a / 2, .5, .022), run(0, y + a / 2, .5, .022), arrow(.2, top - a / 2, -H), arrow(-.2, y + a / 2, H),
      post(-.62, .34, .045, 5), post(-.4, .44, .045, 5), tube([[L - .15, y + .76, .13], [-.58, .62, .3], [-.62, .36, .34]], .014, t(.5, 1), 20, 8), tube([[L + .02, y + .25, .2], [-.4, .4, .36], [-.4, .36, .44]], .014, t(.5, 1), 20, 8),
      at(lamp, .2, .05, .46), tube([[-L - .1, y + .35, .19], [.33, .24, .3], [.3, .085, .4], [.22, .085, .45]], .02, t(.6, 2), 26, 8), tube([[-L + .02, y + .63, .215], [.52, .4, .33], [.48, .075, .46], [.34, .075, .5], [.22, .08, .48]], .02, t(.6, 2), 34, 8)));
  },
  // The kind that became usual around 1900: the type bars strike the front of the paper, so the typist sees the words at once.
  typewriter: k => {
    const { group, at, box, cyl, bar, many, turn, slab, washer } = k, rows = [[10, 0], [10, .035], [9, .055], [8, .085]], key = (r, i) => [-.36 + rows[r][1] + i * .078, .4 - r * .062, .17 + r * .095], on = [1, 6], dark = t(.1);
    const keys = rows.flatMap(([n], r) => times(n, i => [r, i])).filter(([r, i]) => !(r === on[0] && i === on[1])), [px, py, pz] = key(...on), P = [0, .74, -.2];
    const arm = (i, n) => { const a = (i / (n - 1) - .5) * 2.3; return bar([Math.sin(a) * .3, .5 + (1 - Math.cos(a)) * .1, -.16 + Math.cos(a) * .24], [Math.sin(a) * .1, .44, -.13 + Math.cos(a) * .07], .0125, t(.9), 5); };
    const body = group(at(slab(1.02, .09, 1.04, .07, dark), 0, .05, 0), ...[-.47, .47].map(x => group(at(box(.07, .44, .44, dark), x, .14, -.26), at(turn(box(.07, .06, .5, dark), .5, 0, 0), x, .32, .17))), at(box(.9, .42, .06, t(.2)), 0, .14, -.45), at(box(.9, .02, .5, t(.2)), 0, .13, .25));
    const carriage = group(at(box(1.2, .05, .2, t(.35)), 0, .6, -.24), at(turn(cyl(.078, .078, 1.02, t(.22), 32), 0, 0, H), .51, P[1], P[2]), ...[-.56, .62].map(x => at(turn(cyl(.06, .06, .06, t(.55), 24), 0, 0, H), x, P[1], P[2])), ...[-.54, .54].map(x => at(box(.03, .18, .18, t(.4)), x, .62, -.24)), bar([-.58, .72, -.14], [-.66, .8, .12], .018, t(.9), 8));
    const page = at(turn(group(at(box(.66, .62, .008, t(.99)), 0, 0, 0), many(box(1, .016, .006), [.5, .44, .52, .48, .3].map((l, i) => [l / 2 - .27, .5 - i * .075, .008, 0, l, 1, 1]), t(.2))), -.2, 0, 0), 0, .78, -.24);
    return k.pack(group(base(k, 1.4, 1.25), body, carriage, page, at(box(.6, .012, .012, t(.9)), 0, .815, -.115),
      many(cyl(.034, .034, .016, {}, 20), keys.map(a => key(...a)), t(.97)), many(cyl(.01, .01, .1, {}, 6), keys.map(a => { const [x, v, q] = key(...a); return [x, v - .1, q]; }), t(.5)),
      at(cyl(.036, .036, .016, sig(k), 20), px, py - .03, pz), at(box(.5, .022, .05, t(.9)), 0, .165, .535), ...times(15, i => arm(i, 15)), bar([.0, .46, .02], [0, .735, -.11], .016, sig(k), 6), at(box(.035, .05, .035, sig(k)), 0, .705, -.1),
      ...[-.32, .32].map(x => group(at(cyl(.115, .115, .05, t(.3), 32), x, .56, -.02), at(cyl(.03, .03, .03, t(.9), 16), x, .61, -.02)))));
  },
  // The first pictures: a glass tube above a plate for photographs. The hand on it is a print: bones and the ring are its shadows.
  'x-ray-machine': k => {
    const { group, at, box, cyl, bar, many, turn, slab, tube, washer, revolve } = k, top = .1, finger = [[-.155, .02, -.3, .24, .05], [-.085, -.1, -.12, .3, .056], [0, -.13, .0, .33, .058], [.085, -.1, .1, .3, .054], [.16, -.03, .22, .23, .046]];
    const along = ([x, z, a, l], s, w, h, len, hint, y) => at(turn(slab(w, h, len, w / 2, hint), 0, -a, 0), x + Math.sin(a) * s, y, z - Math.cos(a) * s);
    const flesh = k.weld(group(at(slab(.36, .01, .36, .12, {}), 0, 0, .14), at(slab(.23, .01, .3, .04, {}), 0, 0, .36), finger.map(f => along(f, f[3] / 2, f[4] + .024, .01, f[3] + .1, {}, 0))), t(.3));
    const bones = k.weld(group(finger.flatMap(f => [[-.16, .19], [.05, .13], [.195, .1]].filter(([v]) => v < f[3]).map(([v, l]) => along(f, v + l / 2, f[4] * .62, .008, l - .018, {}, 0))), at(slab(.2, .008, .075, .03, {}), 0, 0, .345), ...[-.05, .05].map(x => at(slab(.06, .008, .12, .02, {}), x, 0, .45))), t(.35, 1));
    const hand = group(at(slab(.84, .05, 1.06, .02, t(.97)), 0, 0, 0), at(group(flesh, at(bones, 0, .011, 0), along(finger[3], .11, .08, .014, .04, sig(k), .014)), 0, .05, 0));
    const pear = [[0, 0], [.1, .015], [.17, .09], [.185, .18], [.15, .32], [.075, .46], [.05, .6], [.05, .68], [0, .7]], inner = pear.slice(1, -1).map(([r, v]) => [Math.max(r - .016, 0), v]).reverse();
    const bulb = group(revolve([...pear, [0, .684], ...inner, [0, .016]], { open: 2.2 }, glass(k, .8), 44), at(cyl(.07, .07, .018, t(.35), 28), 0, .47, 0), bar([0, .48, 0], [0, .76, 0], .012, t(.3), 8), many(bar([0, .46, 0], [0, .06, 0], .007, sig(k), 6), [[-.035, 0, 0], [.035, 0, 0]], sig(k)));
    const coil = group(at(box(.66, .12, .3, t(.45)), 0, 0, 0), at(turn(cyl(.12, .12, .46, t(.3, 1), 36), 0, 0, H), .23, .27, 0), ...[-.25, .25].map(x => at(turn(cyl(.15, .15, .03, t(.15), 36), 0, 0, H), x + .015, .27, 0)), ...[-.16, .16].map(x => group(at(cyl(.014, .014, .14, t(.9), 10), x, .38, 0), at(k.ball(.03, t(.95), 16), x, .53, 0))));
    const q = [-.1, .62, .08], ray = (x, z) => bar([q[0] + x * .25, q[1] - .01, q[2] + z * .25], [q[0] + x, top + .06, q[2] + z], .007, sig(k), 6);
    return k.pack(group(base(k, 1.5, 1.35), at(hand, q[0], .05, q[2] + .04), at(bulb, ...q), at(cyl(.1, .12, .04, t(.3), 24), -.62, .05, -.3), at(cyl(.022, .022, 1.14, t(.55), 12), -.62, .09, -.3), bar([-.62, 1.16, -.3], [q[0], 1.16, q[2]], .018, t(.55), 8), at(washer(.075, .05, .06, t(.3), 24), q[0], 1.13, q[2]),
      at(coil, .36, .05, -.46), tube([[.2, .58, -.46], [.16, .9, -.34], [.0, 1.34, -.06], [q[0], 1.38, q[2]]], .012, t(.3), 30, 8), tube([[.52, .58, -.46], [.5, .8, -.2], [.25, .84, .06], [q[0] + .17, .8, q[2]]], .012, t(.3), 30, 8), ray(-.38, .48), ray(.38, -.48)));
  },
  // The red line of the scanner crosses all bars at once, so the package can lie in almost any way.
  barcode: k => {
    const { group, at, box, many, bar, turn, slab, extrude } = k, B = '10101100011011001100101101110100110101010111001011100110110011010001011101001101';
    const bars = [...B].reduce((l, c, i) => (c === '0' ? l : l.length && l.at(-1)[1] === i ? [...l.slice(0, -1), [l.at(-1)[0], i + 1]] : [...l, [i, i + 1]]), []), u = .56 / B.length;
    const pack = group(box(.74, .5, .26, t(.75, 3)), at(box(.74, .07, .262, t(.55, 3)), 0, .43, 0), at(box(.64, .33, .006, t(.98)), 0, .05, .131), many(box(1, .24, .004), bars.map(([a, b]) => [-.28 + (a + b) / 2 * u, .11, .136, 0, (b - a) * u, 1, 1]), t(.04)), many(box(.03, .025, .004), times(12, i => [-.25 + i * .045 + (i > 5 ? .01 : 0), .07, .136]), t(.2)));
    const gun = group(extrude([[-.05, 0], [.06, 0], [.09, .3], [-.02, .3]], .09, t(.2)), at(slab(.36, .13, .16, .05, t(.35, 1)), -.02, .28, 0), at(box(.02, .08, .13, glass(k, .3)), -.205, .305, 0), at(box(.05, .06, .03, t(.7, 3)), -.06, .2, 0));
    return k.pack(group(base(k), at(box(1.2, .1, .5, t(.3)), 0, .05, -.24), many(box(.02, .012, .5), times(11, i => [-.55 + i * .11, .15, -.24]), t(.55)), at(pack, -.14, .16, -.28), at(box(.62, .012, .01, sig(k)), -.14, .4, -.142), at(turn(gun, 0, -1.9, 0), -.42, .05, .42),
      [[-.42, .406, -.14], [.14, .406, -.14]].map(p => bar([-.35, .39, .22], p, .005, sig(k), 6)), at(k.cyl(.12, .14, .03, t(.6), 28), -.42, .05, .42)));
  },
  // The three large squares show a camera where the code is and how it is turned.
  'qr-code': k => {
    const { group, at, box, many, turn } = k, n = 21, W = .84, u = W / n, dark = CODE.flatMap((r, j) => [...r].map((c, i) => [c, i, j]).filter(c => c[0] === '1').map(([, i, j]) => [-W / 2 + (i + .5) * u, W - (j + 1) * u + .1, .03]));
    const corner = (x, y) => (x < -W / 2 + 7 * u && (y > .1 + W - 7.5 * u || y < .1 + 6.5 * u)) || (x > W / 2 - 7 * u && y > .1 + W - 7.5 * u);
    const sign = group(plate(k, 1.04, 1.04, .05, .04, t(.98)), [0, 1].map(s => many(box(u, u, .012), dark.filter(([x, y]) => corner(x, y) === !!s), { ...(s ? t(.3, 1) : t(.04)), eachId: false })));
    const phone = group(plate(k, .24, .46, .035, .04, t(.2)), at(box(.205, .4, .006, t(.95)), 0, .03, .018), many(box(.05, .05, .006), [[-.05, .3, .024], [.05, .3, .024], [-.05, .2, .024]], t(.1)), many(box(.025, .025, .006), [[.03, .2, .024], [.06, .23, .024], [.06, .19, .024]], t(.1)), at(box(.16, .05, .008, sig(k)), 0, .08, .022));
    return k.pack(group(base(k), at(box(.9, .06, .2, t(.45)), -.06, .05, -.36), at(turn(sign, -.08, 0, 0), -.06, .1, -.34), at(turn(phone, -.25, .5, 0), .42, .07, .3), at(box(.26, .04, .16, t(.4)), .42, .05, .27)));
  },
  // The large one folds like a shell. The small one beside it has a printer for narrow paper.
  laptop: k => {
    const { group, at, box, many, slab, turn, cyl } = k, y = .05;
    const keys = many(box(.052, .018, .05), times(44, i => [-.33 + i % 11 * .066, .065, -.05 + Math.floor(i / 11) * .066]), t(.93)), lid = group(plate(k, .86, .56, .035, .03, t(.3)), at(box(.76, .45, .008, t(.12)), 0, .06, .02), at(box(.7, .39, .01, sig(k)), 0, .09, .022), many(box(.4, .02, .006), [.41, .36, .31, .26].map((h, i) => [-.12 + (i % 2) * -.04, h, .03, 0, 1 - i % 2 * .2, 1, 1]), t(.05)), at(box(.2, .1, .006, t(.05)), .2, .14, .03));
    const big = group(slab(.86, .06, .56, .03, t(.3)), at(keys, 0, 0, 0), at(box(.26, .006, .1, t(.6)), 0, .06, .21), many(turn(cyl(.022, .022, .12, {}, 14), 0, 0, H).children[0], [], {}), at(turn(lid, -.28, 0, 0), 0, .06, -.27));
    big.children.splice(3, 1);
    const small = group(slab(.42, .07, .3, .02, t(.8)), at(box(.17, .008, .06, t(.35, 2)), -.09, .07, -.09), many(box(.028, .012, .026), times(27, i => [-.17 + i % 9 * .042, .07, .02 + Math.floor(i / 9) * .04]), t(.25)), at(box(.12, .04, .09, t(.55)), .13, .07, -.08), at(turn(box(.07, .16, .004, t(.98)), -.35, 0, 0), .13, .1, -.09));
    return k.pack(group(base(k), at(turn(big, 0, .12, 0), -.1, y, -.2), at(turn(small, 0, -.12, 0), .3, y, .38)));
  },
  // It only listens. The sender never learns whether the message came.
  pager: k => {
    const { group, at, box, many, turn, slab, bar, ball } = k;
    const body = group(plate(k, .72, .46, .2, .06, t(.2)), at(plate(k, .56, .16, .012, .02, t(.75, 2)), 0, .23, .104), many(box(.03, .07, .006), times(7, i => [-.19 + i * .062, .275, .112]), t(.05)), many(box(.09, .05, .03), [-.18, -.06, .06].map(x => [x, .09, .1]), t(.7)), at(front(k, .035, .03, t(.7, 3), 20), .2, .115, .1), at(box(.14, .03, .08, sig(k)), .2, .46, 0), at(box(.2, .4, .02, t(.6)), 0, .05, -.13));
    const mast = group([[-.07, 0], [.07, 0]].map(([x]) => bar([x, 0, 0], [0, .95, 0], .014, t(.4), 8)), times(4, i => bar([-.057 + i * .013, .18 + i * .18, 0], [.057 - i * .013, .18 + i * .18, 0], .009, t(.4), 6)), at(ball(.03, t(.7, 3), 14), 0, .97, 0));
    const wave = r => k.tube(times(13, i => { const a = -.75 + i * .125; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), .013, sig(k), 24, 8);
    return k.pack(group(base(k), at(turn(body, -.18, 0, 0), .1, .06, .22), at(mast, -.42, .05, -.36), [.14, .24, .34].map(r => at(turn(wave(r), 0, -.35, -.15), -.42, 1.02, -.36))));
  },
  // One half of the key stays in the phone. The website has only the lock that fits.
  passkey: k => {
    const { group, at, box, turn, tube, bar } = k;
    const arc = (r, a, b) => tube(times(15, i => { const q = a + (b - a) * i / 14; return [Math.sin(q) * r, Math.cos(q) * r * 1.2, 0]; }), .008, sig(k), 28, 6);
    const phone = group(plate(k, .5, .96, .07, .07, t(.2)), at(plate(k, .44, .88, .01, .05, t(.95)), 0, .04, .037), at(group([.035, .07, .105, .14].map((r, i) => arc(r, -2.2 + i * .15, 2.2 - i * .25))), 0, .55, .05), at(box(.2, .03, .008, t(.4)), 0, .24, .044), at(box(.12, .02, .008, t(.6)), 0, .18, .044));
    const key = group(hoop(k, .1, .055, .04, t(.7, 3), 30), bar([.09, 0, .02], [.4, 0, .02], .022, t(.7, 3), 12), [.29, .37].map(x => at(box(.03, .08, .03, t(.7, 3)), x, -.09, .02)));
    const lock = group(plate(k, .36, .3, .14, .04, t(.45, 1)), at(hoop(k, .13, .09, .05, t(.75), 36), 0, .32, -.025), at(front(k, .035, .012, t(.05), 18), 0, .17, .07), at(k.extrude([[-.015, 0], [.015, 0], [.025, -.08], [-.025, -.08]], .012, t(.05)), 0, .165, .076)), page = group(plate(k, .5, .7, .03, .03, t(.98)), at(box(.5, .08, .034, t(.6)), 0, .6, 0), [-.19, -.14].map(x => at(front(k, .015, .006, t(.2), 12), x, .64, .018)));
    return k.pack(group(base(k), at(box(.5, .05, .2, t(.45)), -.33, .05, .04), at(turn(phone, -.12, .2, 0), -.33, .09, .05), at(turn(key, 0, .2, 0), -.24, .36, .19), at(turn(page, -.06, 0, 0), .34, .05, -.4), at(lock, .36, .05, -.16)));
  },
  // The first one, as large as a toaster, keeps its pictures on a cassette. A small one of 25 years later stands in front.
  'digital-camera': k => {
    const { group, at, box, many, turn, slab } = k, y = .05;
    const old = group(box(.56, .62, .5, t(.55, 1)), at(box(.5, .02, .44, t(.25)), 0, .62, 0), at(front(k, .13, .12, t(.12), 36), -.08, .47, .25), at(front(k, .1, .02, glass(k, .3), 32), -.08, .47, .36), at(hoop(k, .14, .11, .03, t(.75), 36), -.08, .47, .33), many(box(.05, .05, .02), [[.17, .52, .25], [.17, .42, .25]], t(.9)), at(box(.42, .22, .012, t(.3, 2)), 0, .06, .25), many(box(.05, .06, .014), times(8, i => [-.15 + i % 4 * .1, .09 + Math.floor(i / 4) * .09, .257]), t(.1)), at(box(.1, .05, .1, t(.2)), -.08, .64, .05));
    const wheel = z => group(at(turn(k.washer(.05, .025, .015, t(.97), 22), 0, 0, -H), .055, .16, z)), tape = group(box(.1, .3, .46, t(.25)), at(box(.012, .2, .34, t(.95)), .05, .07, 0), wheel(-.09), wheel(.09), at(box(.014, .03, .34, sig(k)), .051, .235, 0));
    const neu = group(slab(.42, .24, .12, .04, t(.93)), at(front(k, .085, .05, t(.75), 32), .03, .12, .06), at(front(k, .062, .012, glass(k, .3), 28), .03, .12, .105), at(box(.08, .04, .01, t(.98)), .13, .18, .06), at(k.cyl(.025, .025, .015, t(.7, 3), 16), -.13, .24, 0), at(box(.025, .08, .01, t(.4)), -.17, .08, .06));
    return k.pack(group(base(k), at(group(old, at(tape, .28 + .05, .16, -.01)), -.16, y, -.26), at(turn(neu, 0, .15, 0), .22, y, .4)));
  },
};
