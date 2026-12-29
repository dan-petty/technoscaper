// A probe between the stars, and the battery that keeps it alive.
const H = Math.PI / 2, t = (tone, accent) => (accent ? { tone, accent } : { tone });

export default {
  voyager: k => {
    const { group, at, turn, box, cyl, ring, washer, dish, bar, many, weld, lattice, KIND } = k, gold = { kind: KIND.signal, tone: .6 };
    const probe = group(at(dish(.56, .16, .02, t(.97), 48), 0, .2, 0), at(ring(.56, .014, t(.5), 48), 0, .355, 0), at(cyl(.08, .09, .03, t(.7, 1), 20), 0, .5, 0), weld(group(...[.4, 2.5, 4.6].map(a => bar([Math.sin(a) * .34, .26, Math.cos(a) * .34], [Math.sin(a) * .07, .51, Math.cos(a) * .07], .012))), t(.35)),
      turn(cyl(.29, .29, .17, t(.75), 10), 0, -.157, 0), turn(at(turn(cyl(.075, .075, .02, gold, 28), H, 0, 0), 0, .085, .275), 0, H / 2, 0),
      turn(lattice(.07, .05, .62, 7, .009, t(.4)), 0, 0, -H), at(box(.1, .12, .24, t(.6)), .66, 0, 0), at(turn(cyl(.045, .045, .2, t(.95), 18), H, 0, 0), .66, .13, .02), at(box(.09, .1, .1, t(.55, 2)), .42, .03, 0),
      bar([-.28, .06, 0], [-.4, .04, 0], .02, t(.4)), many(turn(group(cyl(.07, .07, .13, {}, 16)), 0, 0, H).children[0].children[0].geometry.clone().rotateZ(H), [0, 1, 2].map(i => [-.4 - i * .15, .04, 0]), t(.4)), many(cyl(.055, .055, .02, {}, 14).geometry.clone().rotateZ(H), [0, 1].map(i => [-.53 - i * .15, .04, 0]), { kind: KIND.heat, tone: .7 }),
      turn(lattice(.06, .04, .8, 10, .007, t(.45)), H, 0, 0), at(box(.06, .06, .06, t(.6, 1)), 0, -.03, .82));
    return k.pack(group(cyl(.3, .34, .05, t(.7), 40), cyl(.035, .05, .55, t(.4), 14), at(probe, 0, .56, -.1)));
  },
  // One quarter is cut away: hot balls, a ring of blocks, the shell and the fins.
  'nuclear-battery': k => {
    const { group, at, turn, box, cyl, ball, washer, extrude, many, KIND } = k, n = 30, cut = a => a > Math.PI * .02 && a < Math.PI * .48, arc = (R, r, h, hint) => { const a = i => (.5 + 1.5 * i / n) * Math.PI, p = i => [Math.cos(a(i)), Math.sin(a(i))]; const o = [...Array(n + 1).keys()]; return turn(at(extrude([...o.map(i => p(i).map(v => v * R)), ...o.reverse().map(i => p(i).map(v => v * r))], h, hint), 0, 0, h / 2), -H, 0, 0); };
    // The outline lies in the x-y plane; after the turn, its open quarter (0 to 90 degrees) must look at the viewer: +x and +z.
    const shell = group(arc(.4, .36, .92, t(.6)), arc(.4, .1, .05, t(.4)), at(arc(.4, .1, .05, t(.4)), 0, .87, 0)); shell.rotation.y = -H;
    const fins = [...Array(12).keys()].map(i => i * Math.PI / 6 + .26).filter(a => !cut(H - a) && !cut(a)).map(a => turn(at(box(.03, .8, .16, t(.75)), 0, .06, .47), 0, a, 0));
    const blocks = [...Array(5).keys()].flatMap(y => [...Array(14).keys()].map(i => i / 14 * 2 * Math.PI + .1).filter(a => !cut(a)).map(a => [Math.sin(a) * .29, .1 + y * .155, Math.cos(a) * .29, a]));
    return k.pack(group(cyl(.62, .66, .05, t(.8), 48), at(group(shell, ...fins, many(box(.07, .1, .09), blocks.filter((_, i) => i % 2), t(.5, 1)), many(box(.07, .1, .09), blocks.filter((_, i) => i % 2 === 0), t(.6, 2)), many(ball(.125, {}, 26), [0, 1, 2].map(i => [0, .2 + i * .26, 0]), { kind: KIND.heat, tone: .8 }), cyl(.035, .035, .88, t(.3), 12)), 0, .05, 0)));
  },
};
