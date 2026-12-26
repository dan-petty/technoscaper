// An EUV scanner of the class that prints 300 mm wafers with light of 13.5 nm. x: the way of the light from the source at +x to the wafers, which come in at -x. The front (+z) of the housing and of the vacuum chamber is left out, so the inside shows.
// The sizes of the inner parts and the angles of the light are simplified; makers do not publish drawings.
export const meta = {
  id: 'scanner', name: 'EUV scanner', tier: 'Interior',
  caption: 'An EUV scanner prints the finest patterns of a chip with light that only mirrors in a vacuum can guide.',
  source: ['https://www.asml.com/en/products/euv-lithography-systems', 'https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography'],
  view: { target: [1.0, 2.35, -2.0], height: 12.8, radius: 11 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, ball, tube, bar, many, weld, extrude, revolve, washer, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], disc = (x, y, r, n = 36) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]);
  const gx = o => o.geometry.clone().rotateZ(-Q), gz = o => o.geometry.clone().rotateX(Q), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0), ray = (pts, r = .016) => weld(group(pts.slice(1).map((p, i) => bar(pts[i], p, r, {}, 8))), { kind: KIND.signal, accent: 1, tone: .9 });
  /** Turns an object that looks along +y so that it looks along the direction (x, y). */
  const face = (o, x, y) => turn(o, 0, 0, Math.atan2(y, x) - Q);

  // Housing: a stepped shell with roof panels, louvres and a door at the source end.
  const prof = [[-3.75, .34], [4.75, .34], [4.75, 2.35], [2.35, 2.35], [2.1, 3.62], [-2.15, 3.62], [-2.15, 2.75], [-3.75, 2.75]], inner = [[-3.69, .4], [-3.69, 2.69], [-2.09, 2.69], [-2.09, 3.56], [2.05, 3.56], [2.3, 2.29], [4.69, 2.29], [4.69, .4]];
  const housing = group(at(extrude(prof, 2.6, { tone: .92 }, [inner]), 0, 0, -.25), at(extrude(prof, .05, { tone: .7 }), 0, 0, -1.58), ...[-.9, .37].flatMap(z => [-1.1, 1.05].map(x => b(1.8, .03, 1.1, x, 3.62, z, { tone: .8 }))), many(box(1.9, .02, .07), each(6, i => [3.55, 2.35, -.65 + i * .16]), { tone: .25, eachId: false }), b(1.0, .025, 1.6, -2.95, 2.75, -.25, { tone: .8 }), b(.03, 1.6, 1.0, 4.75, .5, .33, { tone: .82 }), b(.03, 1.6, 1.0, 4.75, .5, -.83, { tone: .82 }), many(box(.02, .03, .7), each(7, i => [4.785, 1.5 + i * .07, .33]), { tone: .2, eachId: false }), b(.04, .25, .04, 4.79, 1.1, -.08, { tone: .2 }), b(.04, .25, .04, 4.79, 1.1, -.42, { tone: .2 }));

  // Vacuum chamber: heavy ribbed walls, open to the front, with a round port for the light.
  const X0 = -1.95, X1 = 1.85, Yb = .62, Yt = 3.3, wall = .09;
  const side = turn(extrude(rect(-.85, Yb, 1.25, Yt), wall, { tone: .6 }, [disc(0, 1.5, .34)]), 0, Q, 0), far = turn(extrude(rect(-.85, Yb, 1.25, Yt), wall, { tone: .6 }, [rect(-.5, .95, .5, 1.45)]), 0, Q, 0);
  const chamber = group(b(X1 - X0, Yt - Yb, wall, (X0 + X1) / 2, Yb, -1.2, { tone: .5 }), at(side, X1, 0, 0), at(far, X0, 0, 0), b(X1 - X0 + .09, wall, 2.1, (X0 + X1) / 2, Yt, -.2, { tone: .7 }), b(X1 - X0 + .09, wall, 2.1, (X0 + X1) / 2, Yb - wall, -.2, { tone: .55 }),
    many(box(.06, .07, 2.0), each(6, i => [-1.6 + i * .62, Yt + wall, -.2]), { tone: .5 }), many(box(.07, .06, 2.0), [2.0, 2.6, 3.0].map(y => [X1 + .08, y, -.2]), { tone: .45 }), at(alongX(washer(.42, .34, .1, { tone: .85 }, 40)), X1 + .04, 1.5, 0), many(gx(cyl(.022, .022, .03, {}, 6)), each(14, i => [X1 + .14, 1.5 + .38 * Math.cos(i * P / 7), .38 * Math.sin(i * P / 7)]), { tone: .15, eachId: false }), ...[-1.2, 1.1].map(x => group(at(cyl(.2, .2, .1, { tone: .8 }, 32), x, Yt + wall, -.75), at(cyl(.16, .16, .3, { tone: .3 }, 32), x, Yt + wall, -.75))));

  const base = group(b(8.2, .18, 2.9, .5, .16, 0, { tone: .35 }), b(4.4, .19, 2.6, 0, .34, 0, { tone: .55 }), many(cyl(.13, .16, .16, {}, 20), [-3.3, -1.6, 0, 1.6, 3.2, 4.3].flatMap(x => xs.map(j => [x, 0, j * 1.2])), { tone: .2 }), many(box(.05, .1, .5), [-1.4, -.5, .5, 1.4].map(x => [x, .39, 1.32]), { tone: .3 }));

  // Wafer stage: a plate of magnets and two tables that float on it, each with a wafer.
  const wafer = () => group(cyl(.15, .15, .008, { tone: .95, accent: 3 }, 48), many(box(.036, .003, .03), each(56, i => [(i % 8 - 3.5) * .04, .008, ((i >> 3) - 3) * .034]).filter(([x, , z]) => Math.hypot(Math.abs(x) + .018, Math.abs(z) + .015) < .143), { tone: .35, accent: 2 }));
  const table = () => group(slab(.62, .1, .56, .05, { tone: .5 }), at(slab(.46, .07, .46, .04, { tone: .85 }), 0, .1, 0), at(cyl(.165, .165, .012, { tone: .3 }, 40), 0, .17, 0), at(wafer(), 0, .182, 0), many(box(.03, .05, .4), xs.map(i => [i * .27, .1, 0]), { tone: .95 }));
  const stage = group(b(3.2, .1, 2.0, 0, 0, 0, { tone: .4 }), many(box(.18, .012, .18), each(160, i => [-1.5 + (i % 16) * .2, .1, -.9 + (i >> 4) * .2]).map(([x, y, z]) => [x, y, z, P / 4, .72, 1, .72]), { tone: .75 }), at(table(), .02, .125, .1), at(table(), -.98, .125, .1), tube([[-1.2, .18, -.2], [-1.25, .2, -.55], [-1.05, .2, -.8], [-.8, .13, -.95]], .025, { tone: .2 }, 24, 8), tube([[.2, .18, -.18], [.3, .2, -.55], [.12, .2, -.8], [-.1, .13, -.95]], .025, { tone: .2 }, 24, 8));

  // A mirror: thick glass with a hollow face towards +y.
  const mirror = r => group(revolve([[0, -.02], [r * .5, -.013], [r, .02], [r, -.1], [0, -.1]], {}, { tone: .97 }, 40), at(cyl(r * .5, r * .62, .05, { tone: .4 }, 28), 0, -.15, 0));
  const M = [[.34, 1.5, .15], [-.1, 2.18, .13], [-.52, 1.42, .16], [-.38, 2.12, .14], [.1, 1.36, .12], [.26, 2.2, .26]], ends = [[0, 2.5], ...M, [.02, 1.0]];
  const optics = group(b(1.7, .1, 1.1, -.08, 1.03, -.08, { tone: .7 }), ...[-.55, .4].map(z => b(1.7, .1, .09, -.08, 2.42, z, { tone: .8 })), ...[-.88, .72].map(x => b(.09, .1, .86, x, 2.42, -.075, { tone: .8 })), b(1.7, 1.29, .06, -.08, 1.13, -.6, { tone: .3 }), ...[-.88, .72].flatMap(x => [-.55, .4].map(z => b(.09, 1.29, .09, x, 1.13, z, { tone: .8 }))), ...xs.map(i => bar([i * .8 - .08, 1.13, .4], [i * .2 - .08, 1.13, .4], .02, { tone: .5 })), ...M.map(([x, y, r], i) => { const [u, v] = ends[i], [w, z] = ends[i + 2], n = ([a, c]) => { const l = Math.hypot(a, c); return [a / l, c / l]; }, p = n([u - x, v - y]), q = n([w - x, z - y]); return at(face(mirror(r), p[0] + q[0], p[1] + q[1]), x, y, 0); }), ...M.map(([x, y, r]) => bar([x, y - Math.sign(1.8 - y) * .06, -r * .6], [x, y - Math.sign(1.8 - y) * .06, -.58], .03, { tone: .5 }, 12)), ray(ends.map(([x, y], i) => [x, y, 0])));

  // Mask stage: a frame with two rails and a carriage that holds the mask face down.
  const maskStage = group(b(1.7, .1, .14, 0, 0, .98, { tone: .6 }), b(1.7, .1, .14, 0, 0, -.98, { tone: .6 }), ...xs.map(i => group(b(.22, .14, 2.1, i * .74, 0, 0, { tone: .75 }), b(.1, .05, 1.8, i * .74, .14, 0, { tone: .3 }))), b(1.2, .16, .62, 0, .03, .08, { tone: .5, accent: 2 }), b(.6, .05, .5, 0, .19, .08, { tone: .85 }), b(.42, .06, .42, 0, -.03, .08, { tone: .8 }), b(.26, .02, .26, 0, -.05, .08, { tone: .95, accent: 1 }), many(box(.2, .05, .5), xs.map(i => [i * .72, .19, .08]), { tone: .9 }), many(box(.02, .012, .34), each(5, i => [(i - 2) * .09, .24, .08]), { tone: .3, eachId: false }));

  // Illuminator: two mirrors made of many small ones. They shape the light before it meets the mask.
  const facets = (r, g, s, step) => group(cyl(r + .03, r + .03, .07, { tone: .35 }, 40), many(g, each(225, i => [(i % 15 - 7) * step[0], .07, ((i / 15 | 0) - 7) * step[1]]).filter(([x, , z]) => Math.hypot(x, z) < r - s), { tone: .95 }), at(cyl(.09, .12, .08, { tone: .5 }, 20), 0, -.08, 0));
  const F1 = [1.12, 1.12], F2 = [1.42, 2.1], IF = [1.78, 1.5];
  const light = group(at(face(facets(.27, box(.088, .025, .03), .03, [.1, .038]), .55, 1), ...F1, 0), at(face(facets(.2, cyl(.013, .013, .02, {}, 10), .015, [.034, .034]), -.75, -1), ...F2, 0), ray([[...IF, 0], [F1[0] + .04, F1[1] + .08, 0], [F2[0] - .05, F2[1] - .08, 0], [.95, 2.36, 0]]), b(.85, .07, 1.0, 1.36, .84, -.02, { tone: .7 }), b(.07, .07, .92, 1.74, 2.42, -.06, { tone: .8 }), b(.8, .07, .07, 1.37, 2.42, -.49, { tone: .8 }), b(.12, .16, .3, F1[0] - .03, .9, 0, { tone: .5 }), b(.12, .12, .62, F2[0] + .1, 2.2, -.2, { tone: .5 }));
  light.add(b(.85, 1.52, .06, 1.36, .9, -.5, { tone: .3 }), b(.07, 1.52, .07, 1.74, .9, .35, { tone: .8 }));

  // Source vessel: a cone that narrows towards the scanner, on a tilted axis. s: distance from the narrow end.
  const tilt = .2, axis = (s, r = 0, z = 0) => [1.95 + s * Math.cos(tilt) + r * Math.sin(tilt), 1.5 - s * Math.sin(tilt) + r * Math.cos(tilt), z], lay = o => turn(o, 0, 0, -Q - tilt);
  const S = 2.3, opening = { open: 1.9, start: -1.3 }; // the opening of the vessel, before it lies down
  const vessel = group(at(lay(group(revolve([[.2, 0], [.28, 0], [.28, .12], [.78, 1.25], [.78, S], [.7, S], [.7, 1.28], [.2, .14]], opening, { tone: .75 }, 64), at(washer(.34, .28, .05, { tone: .9 }, 40), 0, .02, 0), revolve([[.78, S - .08], [.86, S - .08], [.86, S], [.78, S]], opening, { tone: .9 }, 64), revolve([[.78, 1.22], [.83, 1.22], [.83, 1.3], [.78, 1.3]], opening, { tone: .9 }, 64), ray([[0, .02, 0], [.0, 1.45, 0]]), ray([[.27, 2.12, 0], [0, 1.45, 0], [-.27, 2.12, 0]], .01), at(ball(.05, { kind: KIND.heat, tone: 1, accent: 1 }, 16), 0, 1.45, 0))), ...axis(0)),
    ...[2.55, 3.95].map((x, i) => group(b(.12, i ? .44 : .5, 1.2, x, .34, 0, { tone: .5 }), b(.4, .05, 1.4, x, .34, 0, { tone: .4 }))), at(cyl(.16, .16, .35, { tone: .5 }, 24), 3.5, 1.72, -.25), at(cyl(.2, .2, .05, { tone: .85 }, 24), 3.5, 2.07, -.25));
  const collector = at(lay(group(at(turn(revolve([[.07, .16], [.2, .13], [.36, .02], [.46, -.12], [.5, -.12], [.4, .1], [.22, .2], [.07, .22]].map(([r, y]) => [r, y]), { crease: .3 }, { tone: .97 }, 56), 0, 0, 0), 0, 0, 0), at(washer(.56, .12, .05, { tone: .45 }, 56), 0, .22, 0), ...each(6, i => at(cyl(.02, .02, .3, { tone: .6 }, 10), .49 * Math.cos(i * P / 3), -.05, .49 * Math.sin(i * P / 3))))), ...axis(2.0));
  const drops = group(alongZ(group(cyl(.1, .1, .05, { tone: .85 }, 28), at(cyl(.07, .07, .42, { tone: .4 }, 28), 0, .05, 0), at(cyl(.09, .09, .3, { tone: .65, accent: 2 }, 28), 0, .47, 0), at(cyl(.03, .03, .08, { tone: .9 }, 14), 0, .77, 0), at(cyl(.035, .012, .3, { tone: .8 }, 18), 0, -.3, 0).clone())), many(ball(.013, {}, 10), each(5, i => [0, 0, -.34 - i * .06]), { tone: .95, accent: 1 }), tube([[0, 0, .84], [0, .02, .98], [0, -.12, 1.05], [0, -.3, 1.04]], .02, { tone: .2 }, 20, 8));

  // Beam line: the laser stands on the floor below. Its beam comes up, meets a mirror in each corner box and enters through the hole of the collector.
  const back = axis(S + .02), eb = axis(S + .8), beam = group(at(lay(group(at(washer(.7, .1, .05, { tone: .7 }, 56), 0, 0, 0), at(cyl(.12, .12, .62, { tone: .85 }, 28), 0, .05, 0), at(cyl(.17, .17, .04, { tone: .5 }, 28), 0, .05, 0))), ...back), b(.42, .42, .42, eb[0] + .1, eb[1] - .23, 0, { tone: .6, accent: 2 }), b(.42, .42, .42, eb[0] + .1, eb[1] - .23, -1.0, { tone: .6, accent: 2 }), at(alongZ(cyl(.12, .12, .58, { tone: .85 }, 28)), eb[0] + .1, eb[1] - .02, -.79), b(.42, .42, .42, eb[0] + .1, 2.0, -1.0, { tone: .6, accent: 2 }), at(cyl(.12, .12, 2.0 - eb[1] - .19, { tone: .85 }, 28), eb[0] + .1, eb[1] + .19, -1.0), at(alongX(cyl(.12, .12, .6, { tone: .85 }, 28)), eb[0] + .31, 2.21, -1), b(.42, .42, .42, eb[0] + 1.1, 2.0, -1, { tone: .6, accent: 2 }), at(cyl(.12, .12, 2.0, { tone: .85 }, 28), eb[0] + 1.1, 0, -1), at(cyl(.2, .2, .06, { tone: .4 }, 28), eb[0] + 1.1, 0, -1));

  // Wafer handler: boxes with wafers outside, two air locks and a robot between them.
  const foup = () => group(b(.4, .33, .42, 0, 0, 0, { tone: .5, accent: 2 }), b(.44, .03, .46, 0, .33, 0, { tone: .85 }), b(.16, .05, .16, 0, .36, 0, { tone: .3 }), many(box(.34, .006, .01), each(8, i => [0, .05 + i * .033, .213]), { tone: .95, eachId: false }));
  const fork = group(cyl(.13, .13, .3, { tone: .6 }, 28), at(cyl(.09, .09, .1, { tone: .85 }, 28), 0, .3, 0), at(slab(.5, .05, .12, .06, { tone: .8 }), .19, .4, 0), at(cyl(.05, .05, .05, { tone: .4 }, 20), .38, .45, 0), at(slab(.12, .04, .5, .06, { tone: .8 }), .38, .5, .19), ...xs.map(i => b(.035, .015, .36, .38 + i * .06, .515, .55, { tone: .95 })), at(cyl(.15, .15, .008, { tone: .95, accent: 3 }, 40), .38, .53, .6));
  const handler = group(b(1.35, .5, 2.5, -2.95, .34, 0, { tone: .55 }), b(1.35, .06, 2.5, -2.95, .84, 0, { tone: .85 }), at(fork, -2.95, .9, .25), ...[-.75].map(z => group(b(.7, .5, .6, -2.5, .9, z, { tone: .7 }), b(.74, .05, .64, -2.5, 1.4, z, { tone: .9 }), at(cyl(.12, .12, .12, { tone: .4 }, 24), -2.5, 1.45, z))), ...[-.8, .0, .8].map(z => at(foup(), -3.98, .9, z)), b(.56, .56, 2.4, -3.93, .34, 0, { tone: .7 }), many(box(.5, .3, .02), [-3.25, -2.65].map(x => [x, .44, 1.255]), { tone: .8 }));

  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(group(at(group(node), ...pos)))), -c[0], -c[1], -c[2]), at: c, explode }), O = [0, 0, 0], pl = axis(1.45);
  return assembly({ id: 'scanner', name: 'EUV scanner', dims: [10.2, 3.7, 3.2], parts: [
    part(1, 'Housing', 'Panels close the machine off from the room. The front is left out here.', housing, O, [0, 2, 0], [0, 0, -7.6]),
    part(2, 'Vacuum chamber', 'Air stops this light, so its whole way lies in a vacuum. Shown open.', chamber, O, [0, 2, -1], [0, 0, -3.7]),
    part(3, 'Mask stage', 'Moves the mask, which holds the pattern of one layer of the chip.', maskStage, [0, 2.75, 0], [0, 2.85, 0], [0, 2.75, 0]),
    part(4, 'Projection mirrors', 'Six mirrors make the picture of the mask four times smaller on the wafer.', optics, O, [0, 1.7, 0], [0, 1.75, 0]),
    part(5, 'Wafer stage', 'Two tables float on magnets. One wafer is measured while the other is printed.', stage, [0, .64, 0], [0, .7, 0], [0, .85, 0]),
    part(6, 'Base frame', 'Carries everything and keeps out the shaking of the floor.', base, O, [0, .3, 0], undefined),
    part(7, 'Illuminator mirrors', 'Many small mirrors spread the light evenly and send it to the mask.', light, O, [1.4, 1.6, 0], [[0, 0, 3.3], [.9, 0, 3.3]]),
    part(8, 'Light source vessel', 'Laser pulses hit tiny drops of tin here. The hot tin gives off the light.', vessel, O, [3, 1.3, 0], [2.3, 0, 0]),
    part(9, 'Tin droplet generator', 'Shoots a row of molten tin drops through the vessel.', drops, [pl[0], pl[1], .82], [pl[0], pl[1], 1.2], [[0, 0, 1.9], [2.3, 0, 1.9]]),
    part(10, 'Collector mirror', 'A hollow mirror gathers the light and sends it into the scanner.', collector, O, axis(2.0), [3.7, 0, 0]),
    part(11, 'Laser beam line', 'Leads the beam of a large laser from the floor below to the tin.', beam, O, [eb[0], 1.2, -.5], [4.3, 0, 0]),
    part(12, 'Wafer handler', 'A robot takes wafers from their boxes through an air lock into the vacuum.', handler, O, [-3, 1, 0], [-2.3, 0, 0]),
  ] });
};
