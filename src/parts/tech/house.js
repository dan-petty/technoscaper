// Machines of the house and the street: the refrigerator, the elevator, and the electric car in its first and its second life.
import { icons } from '../icons.js';
const H = Math.PI / 2, TAU = Math.PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = k => ({ kind: k.KIND.signal, tone: .6 });
const base = (k, w, d) => k.slab(w, .05, d, .06, t(.88));
/** A disc that looks to the front. */
const front = (k, r, h, hint, seg = 32) => k.turn(k.cyl(r, r, h, hint, seg), H, 0, 0);
/** A flat arrow that looks to the front and points up. `down` turns it over. */
const arrow = (k, h, w, down = false) => { const s = down ? -1 : 1, y = h / 2; return k.extrude([[-w / 5, -y], [w / 5, -y], [w / 5, y - w * .7], [w / 2, y - w * .7], [0, y], [-w / 2, y - w * .7], [-w / 5, y - w * .7]].map(([a, b]) => [a * s, b * s]), .03, sig(k)); };
/** Part of a ring in the plane that looks to the front: a fender. */
const arc = (R, r, a, b, n = 14) => [...times(n + 1, i => a + (b - a) * i / n).map(q => [Math.cos(q) * R, Math.sin(q) * R]), ...times(n + 1, i => b + (a - b) * i / n).map(q => [Math.cos(q) * r, Math.sin(q) * r])];

export default {
  // The Monitor-Top of 1927: the machine sits on the roof, with the warm pipe around it. Inside hangs the cold box with the ice.
  refrigerator: k => {
    const { group, at, box, cyl, ball, many, ring, tube, slab, turn } = k, w = .68, h = .74, y = .2, z = -.24, o = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], e = .055, hole = [[-w / 2 + e, e], [-w / 2 + e, h - e], [w / 2 - e, h - e], [w / 2 - e, e]];
    const legs = many(cyl(.022, .034, .16, {}, 14), [-.28, .28].flatMap(x => [-.2, .2].map(q => [x, .05, z + q])), t(.3));
    const shelf = v => at(box(w - 2 * e, .018, .46, t(.97)), 0, y + v, z), bottle = (x, v, q, tone) => at(group(cyl(.04, .04, .12, t(tone), 18), at(cyl(.04, .016, .05, t(tone), 18), 0, .12, 0), at(cyl(.018, .018, .02, t(.2), 12), 0, .17, 0)), x, y + v, z + q);
    const cold = group(at(box(.27, .17, .34, t(.55, 1)), 0, 0, 0), at(box(.21, .045, .012, t(.97)), 0, .025, .174), at(box(.21, .045, .012, t(.97)), 0, .095, .174));
    const door = turn(group(at(box(.05, h, w - .02, t(.96)), 0, 0, w / 2), at(box(.014, h - .14, w - .16, t(.75)), .03, .07, w / 2), at(box(.03, .12, .03, t(.25)), .03, h / 2 - .06, w - .07)), 0, -.16, 0);
    const top = y + h, heat = (x, q) => at(arrow(k, .2, .12), x, top + .47, z + q);
    return k.pack(group(base(k, 1.05, 1.4), legs, at(k.extrude(o, .52, t(.95), [hole]), 0, y, z), at(box(w, h, .03, t(.4)), 0, y, z - .245), at(box(w - .1, .015, .46, t(.8)), 0, y + e, z), shelf(.27), at(door, -w / 2 - .03, y, z + .27),
      at(cold, 0, y + h - e - .18, z + .03), bottle(-.2, .29, .1, .5), bottle(-.1, .29, .1, .5), many(ball(.034, {}, 14), [[.06, 0], [.14, 0], [.22, 0], [.1, .07], [.18, .07]].map(([a, b]) => [a, y + .322, z + .06 + b]), t(.95)),
      at(slab(.2, .09, .16, .02, t(.3, 2)), -.14, y + .07, z + .1), at(cyl(.09, .07, .07, t(.65), 24), .14, y + .07, z + .1), at(ball(.055, t(.3), 16), .14, y + .15, z + .1),
      at(cyl(.3, .3, .03, t(.6), 40), 0, top, z), at(cyl(.2, .2, .2, t(.92), 40), 0, top + .03, z), at(k.revolve([[0, .07], [.1, .06], [.17, .035], [.2, 0]], { open: 0 }, t(.92), 40), 0, top + .23, z),
      many(ring(.25, .022, {}, 44), times(3, i => [0, top + .075 + i * .062, z]), t(.55, 2)), heat(-.15, 0), heat(.05, -.05), tube([[.25, top + .075, z], [.3, top + .02, z - .1], [.3, y + .5, z - .27]], .014, t(.5, 2), 20, 8)));
  },
  // Otis stopped the falling car with teeth on the rails. The counterweight does half of the work, so the motor can be small.
  elevator: k => {
    const { group, at, box, cyl, bar, many, turn, washer } = k, top = 1.1, cx = -.12, wx = .34, R = (wx - cx) / 2, sx = (cx + wx) / 2, cy = .1, dark = t(.3);
    const posts = [[-.48, -.3], [.54, -.3], [-.48, .3]], frame = group(many(box(.045, top, .045), posts.map(([x, z]) => [x, .05, z]), dark), ...[.42, .78].map(y => group(at(box(1.02, .03, .03, t(.55)), .03, y, -.3), at(box(.03, .03, .6, t(.55)), -.48, y, 0))), at(box(1.07, .06, .06, dark), .03, top, -.3), at(box(.06, .06, .66, dark), -.48, top, 0));
    const rail = (x, z, n) => group(at(box(.03, top - .05, .03, t(.75)), x, .05, z), many(box(.03, .024, .03), times(n, i => [x + .025, .12 + i * .075, z]), t(.75)));
    const W = .5, D = .46, T = .48, who = icons.user(k); who.scale.setScalar(.31);
    const car = group(box(W, .035, D, t(.35)), at(box(W, .04, D, t(.35)), 0, T, 0), at(box(W, T, .02, t(.97)), 0, 0, -D / 2 + .01), at(box(.02, T, D, t(.97)), -W / 2 + .01, 0, 0), at(box(.02, T, D, t(.7)), W / 2 - .01, 0, 0), ...[-1, 1].map(s => at(box(.07, T - .035, .02, t(.55)), s * (W / 2 - .035), .035, D / 2 - .01)), at(who, -.03, .035, .13), at(box(.16, .05, .1, dark), 0, T + .04, 0));
    const weight = group(many(box(.17, .05, .3), times(6, i => [0, .03 + i * .054, 0]), t(.45)), at(box(.2, .03, .34, dark), 0, 0, 0), at(box(.2, .04, .34, dark), 0, .355, 0));
    const spoke = (i, r) => [Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r, .05], wheel = group(turn(washer(R, R - .05, .1, t(.8), 48), H, 0, 0), front(k, .05, .12, t(.3), 24), ...times(6, i => bar(spoke(i, .03), spoke(i, R - .03), .018, t(.6), 8)));
    const axis = top + .16, motor = group(front(k, .11, .16, t(.5, 2), 36), ...[.03, .09].map(z => at(front(k, .122, .02, t(.35, 2), 36), 0, 0, z))), rope = (x, z, y) => at(cyl(.0125, .0125, axis - y, t(.12), 8), x, y, z);
    return k.pack(group(base(k, 1.25, .95), frame, at(box(.1, .05, .5, dark), sx, axis - .2, -.1), at(box(.05, .2, .05, dark), sx, axis - .2, -.07), rail(-.41, 0, 12), rail(wx, -.2, 0), at(car, cx, cy, 0), at(weight, wx, .52, 0), at(wheel, sx, axis, .02), at(motor, sx, axis, -.26), ...[.05, .09].flatMap(z => [rope(cx, z, cy + T + .08), rope(wx, z, .9)]),
      at(arrow(k, .27, .17), cx - .19, .84, .12), at(arrow(k, .27, .17, true), wx + .1, .27, .12)));
  },
  // A city car of about 1910: high, quiet, with a lever to steer. The front hood is off, so you see the batteries.
  'early-electric-car': k => {
    const { group, at, box, cyl, bar, many, turn, washer, slab, extrude } = k, R = .2, X = .43, Z = .29, y = .3, body = t(.3), W = .46;
    const wheel = (x, z) => at(group(turn(washer(R, R - .038, .05, t(.15), 40), H, 0, 0), front(k, .045, .07, t(.55, 2), 20), ...times(10, i => { const a = i * TAU / 10 + .2; return bar([Math.cos(a) * .03, Math.sin(a) * .03, .025], [Math.cos(a) * (R - .03), Math.sin(a) * (R - .03), .025], .0095, t(.85), 6); })), x, .05 + R, z - .025);
    const fender = x => [-1, 1].map(s => at(extrude(arc(R + .055, R + .03, .25, Math.PI - .25), .09, t(.2)), x, .05 + R, s * Z));
    const low = extrude([[-.6, 0], [.3, 0], [.3, .24], [-.3, .24], [-.34, .2], [-.5, .19], [-.57, .15], [-.6, .08]], W, body), cab = group(many(box(.035, .46, .035), [-.28, .0, .28].flatMap(x => [-1, 1].map(s => [x, .24, s * (W / 2 - .018)])), body), at(slab(.68, .05, W + .06, .06, t(.2)), 0, .7, 0), at(slab(.5, .03, W - .08, .06, t(.35)), 0, .75, 0));
    const seat = group(at(box(.2, .1, W - .06, t(.5, 2)), -.14, .24, 0), at(box(.05, .28, W - .06, t(.5, 2)), -.255, .24, 0)), tiller = bar([.2, .26, .02], [.0, .46, .06], .016, t(.95), 10);
    const jars = group(at(box(.3, .05, W, body), .45, 0, 0), at(box(.02, .1, W, body), .59, .04, 0), many(box(.075, .15, .125), [0, 1, 2].flatMap(i => [-1, 0, 1].map(j => [.35 + i * .09, .05, j * .14])), t(.45, 1)), many(cyl(.012, .012, .02, {}, 8), [0, 1, 2].flatMap(i => [-1, 0, 1].flatMap(j => [-.035, .035].map(d => [.35 + i * .09, .2, j * .14 + d]))), t(.95)));
    const lamp = z => at(group(turn(cyl(.045, .05, .06, t(.55, 2), 20), 0, 0, -H), at(turn(cyl(.04, .04, .008, t(.98), 20), 0, 0, -H), .06, 0, 0)), .33, y + .32, z);
    const motor = group(at(turn(cyl(.085, .085, .24, t(.5, 2), 28), 0, 0, -H), -.16, .2, .05), at(turn(cyl(.02, .02, .12, t(.8), 10), 0, 0, -H), -.3, .2, .05));
    return k.pack(group(base(k, 1.5, 1), ...[-X, X].flatMap(x => [-Z, Z].map(z => wheel(x, z))), many(bar([0, 0, -Z], [0, 0, Z], .018, {}, 10), [[-X, .25, 0], [X, .25, 0]], t(.5)), fender(-X), fender(X), at(low, 0, y, 0), at(cab, 0, y, 0), at(seat, 0, y, 0), at(tiller, 0, y, 0), at(jars, 0, y, 0), lamp(.2), lamp(-.2), motor,
      at(box(.56, .025, .09, t(.45)), 0, .2, .29), k.tube([[.53, y + .215, .14], [.45, y + .24, .2], [.36, y + .2, .25], [.28, y + .08, .25], [.0, y + .07, .25], [-.07, y - .01, .24], [-.1, .22, .12]], .016, sig(k), 44, 8)));
  },
  // A car of today, cut in half along its length. The battery is the floor, and the motor is not larger than a bag.
  'electric-car': k => {
    const { group, at, box, cyl, bar, many, turn, slab, extrude, ring } = k, X = .43, r = .15, Z = .3, y = .05;
    const arch = x => times(9, i => Math.PI - i * Math.PI / 8).map(a => [x + Math.cos(a) * (r + .03), .15 + Math.max(0, Math.sin(a)) * (r + .03)]);
    const out = [[-.7, .15], ...arch(-X), ...arch(X), [.69, .15], [.71, .27], [.66, .36], [.46, .43], [.3, .46], [.12, .62], [-.06, .67], [-.3, .66], [-.52, .54], [-.68, .48], [-.71, .36]];
    const room = [[-.25, .2], [.25, .2], [.25, .4], [.1, .58], [-.07, .625], [-.28, .615], [-.47, .51], [-.25, .46]].reverse(), pane = [[-.02, .4], [.19, .42], [.09, .56], [-.02, .6]].reverse(), rear = [[-.06, .4], [-.06, .605], [-.27, .6], [-.43, .5], [-.3, .4]];
    const far = group(at(extrude(out, .26, t(.5), [room]), 0, 0, -.15), at(extrude(out, .03, t(.62), [pane, rear]), 0, 0, -.295));
    const chair = x => at(extrude([[-.11, 0], [.1, 0], [.11, .09], [-.05, .08], [-.13, .32], [-.19, .31]], .17, t(.28)), x, .2, -.14);
    const wheel = (x, z, s) => at(group(front(k, r, .085, t(.14), 36), at(front(k, .085, .012, t(.9), 28), 0, 0, s > 0 ? .083 : -.01), ...times(5, i => at(front(k, .014, .012, t(.2), 8), Math.cos(i * TAU / 5) * .05, Math.sin(i * TAU / 5) * .05, s > 0 ? .09 : -.02))), x, r, z - .0425);
    const pack = group(at(slab(.56, .075, .56, .03, t(.35)), 0, .08, 0), many(box(.115, .05, .165), times(4, i => i).flatMap(i => [-1, 0, 1].map(j => [-.2 + i * .1335, .125, j * .18])), t(.45, 1)));
    const motor = group(at(front(k, .085, .2, t(.55, 2), 32), -X, r, .02), ...[.05, .1, .15].map(z => at(front(k, .094, .018, t(.35, 2), 32), -X, r, z)), at(box(.17, .07, .16, t(.9)), -X, r + .08, .12));
    return k.pack(group(base(k, 1.6, .95), at(group(far, chair(.05), chair(-.27), at(turn(ring(.05, .011, t(.15), 24), 0, 0, 1.05), .19, .42, -.14), wheel(-X, -Z, -1), wheel(X, -Z, -1), wheel(-X, Z, 1), wheel(X, Z, 1), pack, motor, bar([X, r, -Z], [X, r, Z], .02, t(.5), 10), bar([-X, r, -Z], [-X, r, Z], .02, t(.5), 10), at(box(.16, .04, .34, t(.5)), .36, .1, .08),
      k.tube([[-.24, .16, .2], [-.31, .2, .2], [-.33, .27, .16], [-.37, .29, .13]], .02, sig(k), 24, 8)), 0, y, 0)));
  },
};
