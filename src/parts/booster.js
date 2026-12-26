// The first stage of a rocket of the size of the Falcon 9: 41.2 m from the engines to the top of the interstage and 3.66 m wide, on its legs after the landing. The two tanks slide off to the sides, so that the picture stays wide and what is inside them stays on the axis.
export const meta = {
  id: 'booster', name: 'Reusable rocket booster', tier: 'Air and radio',
  caption: 'A reusable rocket booster lifts a rocket for the first minutes of its flight, comes back and lands on its own legs.',
  source: ['https://en.wikipedia.org/wiki/Falcon_9_Full_Thrust', 'https://en.wikipedia.org/wiki/Falcon_9_Block_5', 'https://en.wikipedia.org/wiki/SpaceX_Merlin'],
  view: { target: [0, 18.6, 0], height: 50, radius: 34 },
};
export default k => {
  const { group, at, turn, box, cyl, ball, ring, tube, bar, many, weld, extrude, revolve, washer, mesh, T, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), around = (n, r, y, a = 0) => each(n, i => [r * Math.cos(a + i * 2 * P / n), y, r * Math.sin(a + i * 2 * P / n)]);
  const R = 1.83, D = 1.2, B = D + 2.2, WEB = B + 1.05, FUEL = B + 3.1, LOX = FUEL + 13, INT = LOX + 20.6; // heights: deck, nozzles, octaweb, tanks, interstage

  // Landing deck: a square piece of the ship, with painted rings and hold-down rails.
  const deck = group(b(23, D, 23, 0, 0, 0, { tone: .6 }), at(washer(9.9, 9.4, .05, { tone: .95, accent: 1 }, 72), 0, D, 0), at(washer(4.6, 4.2, .05, { tone: .95, accent: 1 }, 48), 0, D, 0), ...each(5, i => b(.09, .03, 22.4, -9.2 + i * 4.6, D, 0, { tone: .35 })), many(box(.5, .45, .5), xs.flatMap(i => xs.map(j => [i * 10.8, D, j * 10.8])), { tone: .3 }), many(cyl(.42, .42, .5, {}, 18), each(5, i => [11.72, .3, -9 + i * 4.5]).concat(each(5, i => [-9 + i * 4.5, .3, 11.72])), { tone: .15 }));

  // Engine: bell with cooling bands, combustion chamber, pump at the side and its exhaust.
  const engine = weld(group(revolve([[.5, 0], [.46, .3], [.39, .7], [.28, 1.1], [.15, 1.45], [.13, 1.52], [.21, 1.72], [.21, 2.15], [0, 2.2], [0, 1.6], [.1, 1.5], [.25, 1.1], [.36, .7], [.43, .3], [.47, 0]], { crease: .5 }, {}, 28), at(cyl(.13, .13, .35, {}, 14), 0, 2.15, 0), at(cyl(.16, .16, .8, {}, 14), .34, 1.35, 0), at(cyl(.1, .13, .75, {}, 12), .4, .62, 0), bar([.34, 2.1, 0], [.1, 2.3, 0], .07, {}, 8), bar([.3, 1.5, 0], [.12, 1.75, 0], .06, {}, 8)));
  const bands = weld(group(...[[.02, .505], [.35, .46], [.75, .385]].map(([y, r]) => at(ring(r, .025, {}, 28), 0, y, 0)))), spots = [[0, 0, 0], ...around(8, 1.24, 0, P / 8).map(([x, y, z], i) => [x, y, z, -(P / 8 + i * P / 4)])];
  const engines = group(many(engine, spots, { tone: .5, accent: 2 }), many(bands, spots, { tone: .9 }));

  const holes = [[0, 0], ...around(8, 1.24, 0, P / 8).map(([x, , z]) => [x, z])].map(([x, z]) => each(28, i => [x + .53 * Math.cos(i * P / 14), z + .53 * Math.sin(i * P / 14)])), plate = extrude(each(64, i => [R * Math.cos(i * P / 32), R * Math.sin(i * P / 32)]), .14, { tone: .3 }, holes); plate.geometry.rotateX(Q);
  const shield = group(plate, at(washer(R + .03, R - .06, .22, { tone: .15 }), 0, -.07, 0), many(cyl(.04, .04, .05, {}, 6), around(24, R - .12, .07), { tone: .9, eachId: false }));

  // Octaweb: a ring with eight walls, so that each engine has its own cell.
  const H = FUEL - WEB, web = group(washer(R, R - .1, H, { tone: .5 }), washer(.66, .6, H, { tone: .8 }, 8), many(box(1.1, H, .06), each(8, i => { const a = i * P / 4; return [1.19 * Math.cos(a), 0, -1.19 * Math.sin(a), a]; }), { tone: .8 }), many(box(.14, .5, .9), xs.flatMap(i => [[i * R, .1, 0, 0], [0, .1, i * R, Q]]), { tone: .25 }), many(cyl(.05, .05, .1, {}, 6), around(32, R - .05, H - .02), { tone: .2, eachId: false }), many(box(.05, H - .3, .1), around(16, R, .15, P / 16).map(([x, y, z], i) => [x, y, z, -(P / 16 + i * P / 8)]), { tone: .7 }));

  // Leg: a tapered shell from the hinge to the foot, and a telescoping strut from the tank.
  const LY = WEB + .35 - D, foot = 8.9, leg = (() => { const x0 = R + .08, y0 = LY, len = Math.hypot(foot - x0, y0 - .3), a = Math.atan2(y0 - .3, foot - x0), g = extrude([[0, -.95], [1.2, -1.0], [len - .5, -.34], [len, -.3], [len, .3], [len - .5, .34], [1.2, 1.0], [0, .95]], .26, { tone: .2 }); g.geometry.rotateX(Q);
    const rib = extrude([[.8, -.5], [len - 1.2, -.12], [len - 1.2, .12], [.8, .5]], .1, { tone: .45 }); rib.geometry.rotateX(Q).translate(0, .17, 0); const tip = [foot - .7, .75, 0], top = [R + .06, y0 + 5.6, 0], at_ = u => top.map((v, i) => v + (tip[i] - v) * u);
    return group(at(turn(group(g, rib), 0, 0, -a), x0, y0, 0), at(cyl(.62, .5, .2, { tone: .6 }, 24), foot, 0, 0), at(cyl(.2, .2, .35, { tone: .4 }, 16), foot, .15, 0), bar(at_(0), at_(.36), .2, { tone: .85 }, 16), bar(at_(.34), at_(.67), .155, { tone: .65 }, 16), bar(at_(.65), at_(1), .115, { tone: .9 }, 16), b(.2, .55, .5, R + .08, y0 + 5.35, 0, { tone: .3 }), ...xs.map(j => b(.3, .4, .22, x0 - .02, y0 - .2, j * .6, { tone: .5 }))); })();

  // A tank: whole while the machine is closed, and with an opening when it is apart.
  const raceway = (h, a) => at(turn(b(.16, h - .3, .42, R + .05, .15, 0, { tone: .3 }), 0, a, 0), 0, 0, 0), seams = (h, n) => many(washer(R + .012, R - .02, .05, {}, 64), each(n, i => [0, (i + 1) * h / (n + 1), 0]), { tone: .5, eachId: false });
  const dome = (y, d, t = .1) => { const o = each(13, i => { const a = i / 12 * Q; return [(R - .06) * Math.sin(a), y - d * Math.cos(a)]; }), u = each(13, i => { const a = Q - i / 12 * Q; return [(R - .06 - t) * Math.sin(a), y - (d - t) * Math.cos(a)]; }); return [...o, ...u]; };
  const whole = (h, tone, n) => group(washer(R, R - .1, h, { tone }), raceway(h, .42), seams(h, n));
  const cut = (h, tone, n, start, extra) => group(revolve([[R - .1, 0], [R, 0], [R, h], [R - .1, h]], { open: 2.0, start }, { tone }, 64), revolve(dome(0, 1.0), { crease: .3 }, { tone: .7 }, 48), ...each(n, i => at(revolve([[R - .24, 0], [R - .1, 0], [R - .1, .1], [R - .24, .1]], { open: 2.0, start }, { tone: .4 }, 48), 0, (i + 1) * h / (n + 1), 0)), extra);
  const swap = (a, c) => { const A = pack(a), C = pack(c), node = group(A, C); return { node, bend: t => { A.visible = t < .004; C.visible = !A.visible; } }; };
  const fuel = swap(whole(13, .8, 4), cut(13, .8, 4, -1.0, raceway(13, P - .3))), lox = swap(group(whole(20.6, .95, 7), at(revolve(dome(0, -.9).map(([r, y]) => [r, y - 0]), { crease: .3 }, { tone: .8 }, 48), 0, 20.5, 0)), cut(20.6, .95, 7, Q - 1.0, group(at(revolve(dome(0, -.9), { crease: .3 }, { tone: .8 }, 48), 0, 20.5, 0), raceway(20.6, P - 1.2))));

  const pipe = group(cyl(.3, .3, 13.6, { tone: .7, accent: 2 }, 24), at(cyl(.42, .42, .2, { tone: .9 }, 24), 0, 13.5, 0), at(cyl(.62, .3, .9, { tone: .85 }, 24), 0, -.3, 0), many(ring(.31, .05, {}, 24), each(5, i => [0, 2 + i * 2.4, 0]), { tone: .4 }), ...around(8, 1, 0, P / 8).map(([x, , z]) => bar([x * .4, -.05, z * .4], [x * .95, -.75, z * .95], .09, { tone: .6 }, 10)));
  const flask = revolve([[0, 0], [.2, .04], [.36, .2], [.4, .4], [.4, 1.9], [.36, 2.1], [.2, 2.26], [0, 2.3]], { crease: .4 }, {}, 24), bottles = group(many(flask, around(4, .95, 0, P / 4), { tone: .2 }), many(cyl(.07, .07, .3, {}, 10), around(4, .95, 2.28, P / 4), { tone: .9 }), many(ring(.41, .035, {}, 24), around(4, .95, .55, P / 4).concat(around(4, .95, 1.75, P / 4)), { tone: .7 }), ...[.55, 1.75].map(y => at(ring(.55, .05, { tone: .8 }, 32), 0, y, 0)), at(ring(.95, .045, { tone: .9 }, 40), 0, 2.55, 0));

  // Interstage: a black tube, open at the top, with the pusher that separates the upper stage.
  const inter = group(washer(R, R - .09, 4.5, { tone: .14 }), at(washer(R + .03, R - .12, .12, { tone: .7 }), 0, 4.42, 0), at(washer(R + .03, R, .12, { tone: .6 }), 0, 0, 0), at(cyl(R - .1, R - .1, .1, { tone: .4 }, 48), 0, .6, 0), at(cyl(.22, .22, 3.0, { tone: .85 }, 20), 0, .7, 0), at(cyl(.34, .3, .25, { tone: .6 }, 20), 0, 3.7, 0), ...each(3, i => { const a = i * 2 * P / 3; return bar([1.6 * Math.cos(a), .75, 1.6 * Math.sin(a)], [.2 * Math.cos(a), 2.6, .2 * Math.sin(a)], .07, { tone: .7 }); }), many(box(.12, .5, .6), xs.flatMap(i => [[i * R, 1.05, 0, 0], [0, 1.05, i * R, Q]]), { tone: .7 }));
  // Grid fin: a frame with a net of diamonds. It stands out flat from the interstage, along +x.
  const fin = (() => { const W = 1.05, L = 2.3, c = .46, th = .075, hs = []; for (let i = -1; i < 6; i++) for (let j = -3; j < 4; j++) for (const o of [0, .5]) { const x = (i + o) * c + .3, z = (j + o) * c, r = c / 2 - th; if (x - r > .14 && x + r < L - .08 && Math.abs(z) + r < W - .08) hs.push([[x - r, z], [x, z - r], [x + r, z], [x, z + r]]); } const g = extrude([[0, -W * .8], [.25, -W], [L, -W], [L, W], [.25, W], [0, W * .8]], .3, { tone: .75, accent: 2 }, hs); g.geometry.rotateX(Q); return group(at(g, .5, 0, 0), bar([0, 0, 0], [.62, 0, 0], .17, { tone: .5 }, 14)); })();
  const pod = group(b(.3, .7, .8, .1, 0, 0, { tone: .85 }), ...xs.map(j => at(turn(cyl(.07, .13, .22, { tone: .4 }, 14), j * Q, 0, 0), .12, .42, j * .38)), at(turn(cyl(.07, .13, .2, { tone: .4 }, 14), 0, 0, -Q), .22, .22, 0), at(cyl(.12, .07, .2, { tone: .4 }, 14), .12, -.18, 0));

  const part = (n, name, note, node, y, mid, explode, more) => ({ n, name, note, node: at(group(pack(group(at(group(node), 0, y, 0)))), 0, -mid, 0), at: [0, mid, 0], explode, ...more });
  const tank = (n, name, note, { node, bend }, y, explode) => ({ n, name, note, node: at(group(at(node, 0, y, 0)), 0, -y, 0), at: [0, y, 0], explode, bend }), dirs = [[1, 0, 0], [0, 0, -Q], [-1, 0, P], [0, 0, Q]], way = (i, d) => [[d, 0, 0], [0, 0, d], [-d, 0, 0], [0, 0, -d]][i];
  const four = (n, name, note, make, y, d, on, r = 0) => [0, 1, 2, 3].filter(i => n !== 3 || !(i & 1)).map((i) => part(n, name, note, turn(at(group(make.clone()), r, 0, 0), 0, -i * Q, 0), y, y + .5, way(i, d), { on, call: i === 0 }));
  return assembly({ id: 'booster', name: 'Reusable rocket booster', dims: [18, 43.4, 18], parts: [
    part(1, 'Interstage', 'A black tube that joins the booster to the upper stage and pushes it away.', inter, INT, INT + 2, [0, -3.6, 0]),
    ...four(2, 'Grid fins', 'Steer the booster while it falls through the air.', fin, INT + 1.3, 3.2, 'Interstage', R + .02),
    ...four(3, 'Gas thrusters', 'Small jets of cold gas turn the booster where the air is thin.', pod, INT + 3.1, 2.4, 'Interstage', R),
    tank(4, 'Oxygen tank', 'Holds liquid oxygen. The engines have no air to burn the fuel in space.', lox, LOX, [[-17, 0, 0], [-17, -9, 0]]),
    part(5, 'Helium bottles', 'Gas under high pressure fills the tanks while they run empty.', bottles, LOX + 1.6, LOX + 2.6, [0, 10, 0]),
    tank(6, 'Fuel tank', 'Holds very pure kerosene.', fuel, FUEL, [[0, 0, -17], [0, 2.5, -17]]),
    part(7, 'Transfer tube', 'Takes the oxygen through the middle of the fuel tank to the engines.', pipe, FUEL, FUEL + 7, [0, 9.6, 0]),
    part(8, 'Octaweb', 'A metal frame that holds the nine engines and carries their push.', web, WEB, WEB + 1, [0, 8.3, 0]),
    part(9, 'Engines', 'Nine engines burn kerosene with oxygen. Some of them start again to slow the fall and to land.', engines, B, B + 1, [0, 4.3, 0]),
    part(10, 'Heat shield', 'Protects the machinery behind the nozzles when the booster falls back tail first.', shield, B + .97, B + .97, [0, .7, 0]),
    ...four(11, 'Landing legs', 'Lie folded against the tank in flight and open just before the landing.', leg, D, 5.2),
    part(12, 'Landing deck', 'A ship without a crew waits at sea. Only a piece of its deck is shown.', deck, 0, .6, undefined),
  ] });
};
