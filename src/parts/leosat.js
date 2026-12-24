// Generic flat-panel broadband satellite. Sizes follow the Starlink v1.5 entry (bus 2.8 x 1.3 m, one 8.1 x 2.8 m array);
// the thickness of 0.22 m and the inner layout are estimates. +z points at Earth, so the antennas face the viewer.
export const meta = {
  id: 'leosat', name: 'Broadband satellite', tier: 'Orbit', earth: [0, 0, 1],
  caption: 'Broadband satellite: one of thousands in low orbit that pass internet data between users and ground stations',
  source: ['https://en.wikipedia.org/wiki/Starlink_(satellite_constellation)', 'https://planet4589.org/astro/starsim/papers/StarGen2.pdf', 'https://starlink.com/technology'],
  view: { height: 7.7, radius: 9.5, target: [0, .38, -1.9] },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, ball, ring, washer, revolve, tube, bar, dish, many, weld, extrude, assembly } = k, Q = Math.PI / 2, W = 1.4, H = .65, D = .1;
  const front = o => turn(o, Q, 0, 0); // helper shapes stand on y = 0; this lays them on their back so that they look at Earth (+z)
  const rect = (x, y, w, h) => [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], round = (x, y, r, n = 40) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * Math.PI) * r, y + Math.sin(i / n * 2 * Math.PI) * r]);
  const quad = [[-.31, .3], [.31, .3], [-.31, -.3], [.31, -.3]], dishes = [[-1.02, 0], [1.02, 0]];

  // User antennas: four flat tiles with a grid of radiating elements.
  const dots = [], bolts = []; for (const [x, y] of quad) { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) dots.push([x + (i - 2.5) * .084, .055, -(y + (j - 2.5) * .084)]); for (const a of [-1, 1]) for (const b of [-1, 1]) bolts.push([x + a * .265, .05, -(y + b * .265)]); }
  const arrays = group(front(group(many(slab(.58, .05, .56, .03), quad.map(([x, y]) => [x, 0, -y]), { tone: .85 }), many(cyl(.031, .031, .012, {}, 14), dots, { tone: .3, accent: 1 }), many(slab(.5, .06, .48, .02), quad.map(([x, y]) => [x, -.06, -y]), { tone: .35 }))));

  // Gateway antennas: two small dishes on two-axis mounts.
  const gate = () => front(group(weld(group(at(dish(.27, .085, .012, {}, 40), 0, .1, 0), at(ring(.27, .01, {}, 40), 0, .185, 0), at(cyl(.03, .045, .1, {}, 16), 0, .1, 0), ...[0, 1, 2].map(i => turn(bar([.2, .15, 0], [.03, .27, 0], .007), 0, i * 2.09, 0)), at(cyl(.045, .03, .02, {}, 16), 0, .265, 0)), { tone: .95 }), weld(group(cyl(.14, .14, .035, {}, 28), at(box(.05, .11, .13), .13, 0, 0), at(box(.05, .11, .13), -.13, 0, 0), at(turn(cyl(.035, .035, .34, {}, 14), 0, 0, Q), .17, .085, 0)), { tone: .4 })));

  // Front panel with openings for the antennas.
  const holes = [...quad.map(([x, y]) => rect(x, y, .27, .26)), ...dishes.map(([x]) => round(x, 0, .1))], screws = []; for (let i = 0; i < 12; i++) for (const s of [-1, 1]) screws.push([-1.32 + i * .24, 0, s * .6]); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) screws.push([s * 1.32, 0, -.6 + i * .24]);
  const panel = group(extrude(rect(0, 0, W - .02, H - .02), .03, { tone: .8 }, holes), front(many(cyl(.014, .014, .01, {}, 8), screws.map(([x, , z]) => [x, .015, z]), { tone: .2, eachId: false })), front(many(slab(.5, .02, .2, .03), [[-1.02, .015, -.42], [1.02, .015, -.42], [-1.02, .015, .42], [1.02, .015, .42]], { tone: .5 }), many(slab(.06, .03, .06, .02), [-1.2, -.84, .84, 1.2].flatMap(x => [[x, .015, -.42], [x, .015, .42]]), { tone: .25 })));

  // Tray: back plate, rim and ribs, with the units that stay in it.
  const ribs = []; for (const x of [-.72, 0, .72]) ribs.push([x, 0, 0, 0, .02, .13, H * 2 - .06]); for (const z of [-.02]) ribs.push([0, 0, z, 0, W * 2 - .06, .13, .02]);
  const fins = (w, h, n) => weld(group(box(w, .06, h), ...Array.from({ length: n }, (_, i) => at(box(w * .92, .05, .012), 0, .06, (i - (n - 1) / 2) * h * .9 / n))));
  const wheel = weld(group(cyl(.1, .1, .06, {}, 24), at(cyl(.045, .04, .03, {}, 14), 0, .06, 0), ...[0, 1, 2].map(i => turn(at(box(.05, .02, .04), .115, 0, 0), 0, i * 2.09, 0))));
  const tray = group(at(box(W * 2, H * 2, .025, { tone: .75 }), 0, -H, -D), extrude(rect(0, 0, W, H), D * 1.7, { tone: .85 }, [rect(0, 0, W - .035, H - .035)]), at(front(group(many(box(1, 1, 1), ribs, { tone: .6, eachId: false }), many(fins(.42, .34, 6), [[.36, .01, .32], [.36, .01, -.33]], { tone: .4 }), many(wheel, [[1.0, .01, .18], [1.0, .01, .47], [1.0, .01, -.18], [1.0, .01, -.47]], { tone: .9 }), at(box(.3, .09, .2, { tone: .35 }), -.24, .01, -.4), weld(group(tube([[.36, .05, .1], [.2, .05, .06], [0, .05, .08], [-.2, .05, .06], [-.5, .05, .1]], .014, {}, 20, 6), tube([[.6, .05, .1], [.72, .14, .06], [.85, .05, .04], [.9, .04, .16]], .014, {}, 16, 6)), { tone: .2 }))), 0, 0, -D + .012),
    many(weld(group(at(front(cyl(.045, .045, .21, {}, 16)), 0, 0, -.105), at(front(washer(.06, .03, .02, {}, 16)), 0, 0, .1))), [[-W - .03, -H + .1, 0], [W + .03, -H + .1, 0], [0, H + .03, 0]], { tone: .5 }),
    at(many(weld(group(box(.09, .05, .1), at(turn(revolve([[.02, 0], [.045, .13], [.036, .13], [.015, .02]], {}, {}, 18), -.5, 0, 0), 0, .04, 0))), [[.45, 0, 0], [.72, 0, 0]], { tone: .25 }), 0, H, 0));

  // Units that come out of the tray.
  const cells = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) cells.push([(i - 3) * .083, .03, (j - 1.5) * .083]);
  const battery = front(group(box(.62, .03, .37, { tone: .7 }), many(cyl(.037, .037, .1, {}, 14), cells, { tone: .8, accent: 2 }), many(box(.62, .06, .02), [[0, .03, -.175], [0, .03, .175]], { tone: .35 })));
  const bottle = turn(revolve([[0, -.4], [.04, -.39], [.075, -.35], [.085, -.3], [.085, .3], [.075, .35], [.04, .39], [0, .4]], { crease: .4 }, {}, 28), 0, 0, Q);
  const tanks = group(many(bottle.children[0].geometry.clone().rotateZ(Q), [[0, .09, 0], [0, -.09, 0]], { tone: .95 }), many(turn(washer(.095, .08, .035, {}, 28), 0, 0, Q).children[0].geometry.clone().rotateZ(Q), [[-.2, .09, 0], [-.2, -.09, 0], [.24, .09, 0], [.24, -.09, 0]], { tone: .3 }), weld(group(tube([[.4, .09, 0], [.47, .08, 0], [.5, 0, 0], [.47, -.08, 0], [.4, -.09, 0]], .012, {}, 20, 6), at(box(.07, .08, .07), .5, -.04, 0)), { tone: .5 }));

  // Laser terminal: a small telescope in a two-axis fork. Local frame: x away from the body.
  const laser = () => group(weld(group(turn(cyl(.1, .1, .05, {}, 28), 0, 0, -Q), at(turn(cyl(.07, .07, .05, {}, 24), 0, 0, -Q), .05, 0, 0), at(box(.05, .24, .24), .1, -.12, 0), at(box(.2, .17, .035), .2, -.12, .115), at(box(.2, .17, .035), .2, -.12, -.115)), { tone: .6 }), at(turn(group(weld(group(revolve([[0, -.1], [.075, -.1], [.08, -.08], [.08, .1], [.088, .1], [.088, .13], [.07, .13], [.07, .04], [0, .04]], { crease: .4 }, {}, 28), at(turn(cyl(.035, .035, .25, {}, 16), Q, 0, 0), 0, 0, -.125)), { tone: .9 }), at(cyl(.068, .068, .012, { tone: .2, accent: 3, kind: KIND.glass }, 24), 0, .04, 0)), .35, 0, -.9), .25, 0, 0));

  // Hall thruster: ring channel, magnet coils and the cathode beside it. Local frame: x is the jet direction.
  const hall = turn(group(cyl(.13, .13, .03, { tone: .35 }, 32), at(revolve([[0, 0], [.105, 0], [.105, .08], [.085, .08], [.085, .02], [.05, .02], [.05, .08], [0, .08]], {}, { tone: .85 }, 36), 0, .03, 0), at(washer(.084, .051, .004, { tone: .2, accent: 1 }, 36), 0, .06, 0), many(cyl(.022, .022, .075, {}, 12), [0, 1, 2, 3].map(i => [Math.cos(i * Q + .785) * .125, .03, Math.sin(i * Q + .785) * .125]), { tone: .55 }), weld(group(at(cyl(.02, .02, .13, {}, 12), .17, 0, 0), at(box(.09, .02, .05), .14, 0, 0)), { tone: .7 })), 0, 0, -Q);

  // Solar array: twelve panels that fold like a concertina. Local frame: root bar at the origin, array along -z, cells up.
  const N = 12, AW = 2.8, pl = (8.1 - .25) / N, spread = n => Array.from({ length: n }, () => [0, 0, 0]), rows = [], hinges = [];
  for (let i = 0; i < N; i++) { for (let a = 0; a < 3; a++) for (let b = 0; b < 12; b++) rows.push([i, (b - 5.5) * .226, .012, (a - 1) * (pl - .06) / 3]); for (const x of [-1.2, 0, 1.2]) hinges.push([i, x]); }
  const sheets = many(box(AW, .02, pl - .025), spread(N), { tone: .85 }), cells2 = many(box(.226, .012, (pl - .06) / 3), spread(rows.length), { tone: .3, kind: KIND.glass }), knuckles = many(box(.1, .045, .06), spread(hinges.length), { tone: .2 });
  const array = group(sheets, cells2, knuckles, weld(group(at(turn(cyl(.035, .035, AW, {}, 14), 0, 0, Q), AW / 2, 0, -.22), bar([-.45, 0, -.22], [-.2, -.02, 0], .03, {}, 10), bar([.45, 0, -.22], [.2, -.02, 0], .03, {}, 10), at(turn(cyl(.055, .055, .56, {}, 20), 0, 0, Q), .28, -.02, 0), at(box(.12, .14, .05), -.2, -.12, .03), at(box(.12, .14, .05), .2, -.12, .03)), { tone: .55 }));
  const fold = a => { // a: angle of each panel to the flat array
    const dz = pl * Math.cos(a), dy = pl * Math.sin(a), panels = Array.from({ length: N }, (_, i) => new T.Matrix4().makeRotationX(i % 2 ? a : -a).setPosition(0, -dy / 2, -.25 - dz * (i + .5))), m = new T.Matrix4();
    panels.forEach((p, i) => sheets.setMatrixAt(i, m.copy(p).multiply(new T.Matrix4().makeTranslation(0, -.008, 0)))); rows.forEach(([i, x, y, z], n) => cells2.setMatrixAt(n, m.copy(panels[i]).multiply(new T.Matrix4().makeTranslation(x, y, z)))); hinges.forEach(([i, x], n) => knuckles.setMatrixAt(n, m.makeTranslation(x, i % 2 ? -dy - .02 : -.02, -.25 - dz * i)));
    for (const o of [sheets, cells2, knuckles]) o.instanceMatrix.needsUpdate = true;
  };

  const shine = 'It exchanges data with other satellites on a beam of light.';
  const model = assembly({ id: meta.id, name: meta.name, dims: [3.4, 1.4, 8.4], parts: [
    { name: 'Phased arrays', note: 'Flat antennas that point their beams at users without moving parts.', node: arrays, at: [0, 0, .075], explode: [0, 0, 4.7] },
    { n: 2, name: 'Gateway antenna', note: 'A small dish that follows the ground stations.', node: gate(), at: [-1.02, 0, .13], explode: [[0, 0, 3.7], [-.75, 0, 3.7]] },
    { n: 2, name: 'Gateway antenna', note: 'A small dish that follows the ground stations.', node: gate(), at: [1.02, 0, .13], explode: [[0, 0, 3.7], [.75, 0, 3.7]], call: false },
    { n: 3, name: 'Front panel', note: 'It closes the body and holds the antennas.', node: panel, at: [0, 0, .1], explode: [0, 0, 2.35] },
    { n: 4, name: 'Body tray', note: 'A flat body lets many satellites go up in one stack.', node: tray, at: [0, 0, 0] },
    { n: 5, name: 'Battery', note: 'It gives power when Earth hides the Sun.', node: battery, at: [-1.04, .02, -.08], explode: [[0, 0, .3], [0, 2, .3]] },
    { n: 6, name: 'Propellant tanks', note: 'They hold krypton or argon gas for the thruster.', node: tanks, at: [-.3, -.33, 0], explode: [[0, 0, .3], [.9, 0, .3], [.9, -2.2, .3]] },
    { n: 7, name: 'Laser terminal', note: shine, node: laser(), at: [W, .3, 0], explode: [1.2, 0, 0] },
    { n: 7, name: 'Laser terminal', note: shine, node: turn(laser(), 0, Math.PI, 0), at: [-W, .3, 0], explode: [-1.2, 0, 0], call: false },
    { n: 8, name: 'Hall thruster', note: 'It pushes the satellite with a jet of electrically charged gas.', node: hall, at: [W, -.25, 0], explode: [[2.2, 0, 0], [2.2, -.9, 0]] },
    { n: 9, name: 'Solar array', note: 'One wing makes the electric power. On the rocket it is folded.', node: array, at: [0, H - .02, -D - .06], explode: [0, 0, -2.2] },
  ] });
  // Taking the satellite apart also folds the array, as it is on the rocket. This leaves more room for the body.
  const apart = model.explode; model.explode = t => { fold(1.05 * Math.min(1, t / .7) ** 1.5); return apart(t); };
  return model.explode(0);
};
