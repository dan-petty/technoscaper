// Computers for the home: the console that takes cartridges, the console that takes discs, and the desktop PC with its four kinds of drive.
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 });
const base = (k, w, d) => k.slab(w, .05, d, .06, t(.88));
/** A disc that looks to the front. */
const front = (k, r, h, hint, seg = 32) => k.turn(k.cyl(r, r, h, hint, seg), H, 0, 0);
/** An optical disc that lies flat, the data side up. */
const disc = (k, r) => k.group(k.washer(r, r * .12, .012, t(.9), 56), k.at(k.washer(r * .9, r * .42, .004, t(.6, 1), 56), 0, .012, 0), ...[.55, .68, .8].map(q => k.at(k.washer(r * q, r * q - .008, .007, t(.97), 56), 0, .012, 0)));
/** The cross for the thumb, on y = 0. */
const cross = (k, w, hint) => k.group(k.box(w, .02, w * .32, hint), k.box(w * .32, .02, w, hint));

export default {
  // The television shows the game at once: the slot leads straight to the processor.
  'cartridge-console': k => {
    const { group, at, box, cyl, many, tube, turn, slab, KIND } = k, px = .05;
    const sky = (list, hint) => many(box(px, px, .012), list.map(([x, y]) => [x * px, y * px, 0]), hint);
    const scene = at(group(at(box(.72, .5, .01, { kind: KIND.screen, tone: .2 }), 0, 0, 0), at(group(sky(times(14, i => [i - 6.5, 0]), t(.7)), sky([[-4.5, 3], [-3.5, 3], [-2.5, 3], [2.5, 4], [3.5, 4]], t(.75)), sky([[4.5, 1], [5.5, 1], [5.5, 2]], t(.55)), sky([[-1, 5], [-1, 6], [-.0, 6]], t(.97)), sky([[3, 6], [-3, 5]], sig(k))), 0, .03, .008)), -.07, .16, .135);
    const tv = group(at(box(1.06, .68, .26, t(.35)), 0, .07, 0), at(box(.8, .58, .02, t(.1)), -.07, .12, .125), scene, ...[.6, .48].map(y => at(front(k, .04, .03, t(.85), 20), .43, y, .13)), many(box(.12, .014, .012), times(6, i => [.43, .18 + i * .035, .134]), t(.1)), many(box(.08, .07, .2), [[-.4, 0, 0], [.4, 0, 0]], t(.2)));
    const cart = at(turn(group(box(.27, .035, .3, t(.35)), at(box(.2, .008, .17, t(.95)), 0, .035, .02), at(box(.2, .01, .04, t(.6, 1)), 0, .035, -.04), many(box(.2, .006, .01), times(3, i => [0, .035, .115 + i * .016]), t(.1))), .12, 0, 0), -.1, .125, .2);
    const body = group(at(box(.68, .09, .44, t(.3)), 0, 0, 0), at(box(.7, .1, .46, t(.88)), 0, .09, 0), at(box(.36, .075, .02, t(.05)), -.1, .1, .224), at(turn(box(.36, .012, .13, t(.75)), .5, 0, 0), -.1, .21, .17), many(box(.06, .035, .02), [[.18, .03, .221], [.27, .03, .221]], t(.95)), many(box(.07, .03, .02), [[-.28, .03, .221], [-.19, .03, .221]], t(.75)), at(box(.025, .025, .02, sig(k)), -.325, .035, .221), many(box(.014, .006, .3), times(5, i => [.17 + i * .03, .19, -.03]), t(.3)));
    const pad = turn(group(slab(.34, .045, .16, .015, t(.8)), at(box(.3, .008, .12, t(.15)), 0, .045, 0), at(cross(k, .075, t(.95)), -.1, .05, .005), many(box(.035, .012, .014), [[-.025, .052, .02], [.025, .052, .02]], t(.6)), many(cyl(.02, .02, .018, {}, 18), [[.08, .052, .015], [.13, .052, .015]], sig(k))), 0, .12, 0);
    const shelf = group(...times(3, i => at(group(box(.04, .27, .25, t(.4 + i * .2)), at(box(.006, .17, .17, t(.95)), .02, .06, .01)), i * .065, 0, 0)));
    return k.pack(group(base(k, 1.3, 1.3), at(tv, -.02, .05, -.44), at(body, -.16, .05, .06), at(cart, -.26, .185, .22), at(shelf, .36, .05, .06), at(pad, .1, .05, .52), tube([[.02, .095, .29], [.03, .065, .36], [-.02, .065, .4], [.06, .075, .44]], .011, t(.15), 24, 7)));
  },
  // The laser under the disc has to find each part of the game first, so the player waits. The tall one behind copies the disc to flash.
  'disc-console': k => {
    const { group, at, box, cyl, many, tube, turn, slab, washer } = k;
    const lid = turn(group(at(cyl(.235, .235, .025, t(.75), 48), 0, 0, .225), at(washer(.16, .15, .004, t(.45), 40), 0, .025, .225)), -1.15, 0, 0);
    const first = group(slab(.66, .13, .46, .03, t(.72)), at(cyl(.225, .225, .006, t(.12), 48), 0, .13, .0), at(disc(k, .2), 0, .145, 0), at(cyl(.026, .026, .03, t(.3), 18), 0, .145, 0), at(lid, 0, .15, -.225), many(cyl(.035, .035, .014, {}, 24), [[-.27, .13, .15], [.27, .13, .15]], t(.9)), at(cyl(.014, .014, .016, sig(k), 12), -.27, .13, .08),
      many(box(.1, .045, .02), [[-.16, .03, .225], [.16, .03, .225]], t(.1)), many(box(.13, .014, .02), [[-.16, .09, .225], [.16, .09, .225]], t(.3)), at(box(.07, .03, .05, t(.45, 1)), -.16, .085, .25));
    // Controller: two grips, the cross on the left, four buttons on the right, and two sticks.
    const pad = group(slab(.34, .05, .13, .06, t(.35)), ...[-1, 1].map(s => at(turn(slab(.085, .05, .2, .04, t(.35)), 0, s * .28, 0), s * .15, 0, .08)), at(cross(k, .075, t(.95)), -.115, .05, -.005), many(cyl(.015, .015, .014, {}, 14), [[.115, .05, -.035], [.115, .05, .025], [.085, .05, -.005], [.145, .05, -.005]], t(.95)), many(cyl(.03, .024, .025, {}, 20), [[-.05, .05, .045], [.05, .05, .045]], t(.12)));
    // The console of today stands on its edge: two pale shells around a dark core, and the slot for the disc.
    const shell = s => at(turn(k.extrude([[-.22, 0], [.2, 0], [.25, .5], [.22, 1.02], [-.2, 1.02], [-.24, .5]], .035, t(.95)), 0, H, 0), s * .115, .05, 0);
    const today = group(at(cyl(.17, .19, .05, t(.25), 40), 0, 0, 0), at(box(.19, .94, .4, t(.12)), 0, .06, -.01), shell(-1), shell(1), many(box(.19, .012, .01), times(5, i => [0, .84 + i * .028, .193]), t(.5)), at(box(.018, .3, .014, t(.95)), .03, .3, .193), at(turn(k.washer(.15, .02, .01, t(.9), 48), 0, 0, H), .035, .45, .25), at(box(.012, .09, .012, sig(k)), -.05, .7, .195));
    return k.pack(group(base(k, 1.3, 1.25), at(first, -.2, .05, -.02), at(today, .42, .05, -.3), at(pad, .12, .05, .42), tube([[-.04, .11, .22], [-.02, .065, .28], [.06, .065, .29], [.12, .08, .34]], .011, t(.15), 24, 7)));
  },
  // One case, four kinds of drive, from the back of the history to the front: floppy disk, hard disk, optical disc and flash.
  'desktop-pc': k => {
    const { group, at, box, cyl, many, tube, turn, slab, KIND } = k, w = .42, z = .26;
    const tower = group(at(box(w, 1.14, .62, t(.85)), 0, .03, -.05), many(box(.06, .03, .5), [[-.15, 0, -.05], [.15, 0, -.05]], t(.2)), at(box(w - .04, 1.1, .02, t(.72)), 0, .05, z));
    const bay = (y, h) => at(box(.34, h, .02, t(.05)), 0, y, z + .012);
    // Optical drive: a tray with the disc.
    const optical = group(bay(.98, .1), at(box(.29, .016, .3, t(.9)), 0, .99, z + .14), at(disc(k, .135), 0, 1.006, z + .145), at(box(.33, .085, .02, t(.95)), 0, .965, z + .3), at(box(.05, .018, .012, sig(k)), .11, .985, z + .316));
    // Floppy drive with the disk half in.
    const floppy = group(bay(.8, .1), at(box(.22, .02, .24, t(.55, 2)), 0, .84, z + .1), at(box(.15, .006, .09, t(.97)), 0, .86, z + .16));
    // Hard disk: the cover is off, so the platter and the arm can be seen.
    const hard = group(bay(.55, .16), at(box(.28, .07, .36, t(.3)), 0, .57, z + .17), at(cyl(.115, .115, .012, t(.97), 48), 0, .64, z + .13), at(cyl(.03, .03, .025, t(.3), 20), 0, .64, z + .13), k.bar([.1, .66, z + .31], [.03, .66, z + .17], .011, t(.1), 8), at(cyl(.025, .025, .03, t(.6), 16), .1, .64, z + .31));
    // Flash: no moving part, only chips on a stick.
    const flash = group(bay(.37, .08), at(box(.1, .014, .32, t(.5, 3)), 0, .4, z + .15), many(box(.075, .016, .07), times(3, i => [0, .414, z + .08 + i * .09]), t(.08)));
    const power = group(at(front(k, .035, .02, t(.9), 24), 0, .2, z + .01), at(box(.02, .02, .012, sig(k)), .1, .19, z + .012), many(box(.24, .012, .01), times(3, i => [0, .09 + i * .03, z + .012]), t(.3)));
    const all = group(tower, optical, floppy, hard, flash, power); all.scale.setScalar(.88);
    const screen = group(at(slab(.3, .02, .2, .05, t(.25)), 0, 0, 0), at(box(.05, .24, .04, t(.25)), 0, .02, -.03), at(box(.72, .5, .04, t(.2)), 0, .2, 0), at(box(.66, .43, .008, { kind: KIND.screen, tone: .2 }), 0, .24, .022), at(box(.34, .24, .008, t(.9)), -.1, .36, .028), at(box(.34, .035, .01, t(.5, 1)), -.1, .575, .03), many(box(.26, .014, .01), times(4, i => [-.1, .4 + i * .038, .033]), t(.35)), at(box(.24, .17, .01, t(.75)), .17, .28, .034), at(box(.24, .03, .012, t(.5, 2)), .17, .425, .036));
    const keys = group(slab(.56, .025, .2, .02, t(.3)), many(box(.034, .014, .034), times(44, i => [-.24 + i % 11 * .042, .025, -.066 + Math.floor(i / 11) * .043]), t(.95)), many(box(.05, .014, .034), times(3, i => [.235, .025, -.066 + i * .043]), t(.6))), mouse = group(slab(.07, .035, .11, .034, t(.92)), at(box(.008, .01, .03, t(.1)), 0, .035, -.025));
    return k.pack(group(base(k, 1.4, 1.3), at(all, -.33, .05, -.26), at(screen, .34, .05, -.3), at(keys, .2, .05, .34), at(mouse, .57, .05, .34), tube([[.57, .07, .28], [.6, .06, .12], [.56, .06, -.1], [.4, .06, -.3]], .009, t(.2), 24, 6)));
  },
};
