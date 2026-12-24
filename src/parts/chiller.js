import { pack } from './rack.js';
// An air-cooled chiller, long in x. Eight fans in the roof pull air through coils that stand in a V.
export const meta = {
  id: 'chiller', name: 'Air-cooled chiller', tier: 'Surface', caption: 'A chiller makes cold water for the data hall and gives the heat to the outside air.',
  source: ['https://www.shareddocs.com/hvac/docs/1001/Public/09/30XA-13450-PSD-10-2016.pdf', 'https://www.shareddocs.com/hvac/docs/1005/public/04/30xa-22pd.pdf'],
  view: { target: [0, 1.15, 0], height: 8.6, radius: 8.5 },
};
export default k => {
  const { T, KIND, box, slab, cyl, group, at, turn, many, weld, extrude, tube, washer, bar, revolve, mesh, assembly } = k, Q = Math.PI / 2;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = [-1, 1];
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], disc = (x, y, r, n = 40) => each(n, i => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
  const lay = o => turn(o, 0, 0, -Q), gx = o => o.geometry.clone().rotateZ(-Q), gz = o => o.geometry.clone().rotateX(Q), L = 4.798, W = 2.253, H = 2.297, BAY = L / 4, bay = i => (i - 1.5) * BAY;
  const ringX = (r, n, x, y, z) => each(n, i => [x, y + r * Math.cos(i * 2 * Math.PI / n), z + r * Math.sin(i * 2 * Math.PI / n)]), ringY = (r, n, x, y, z) => each(n, i => [x + r * Math.cos(i * 2 * Math.PI / n), y, z + r * Math.sin(i * 2 * Math.PI / n)]);

  // Frame: base rails with lifting holes, posts at the bays and a deck that carries the coils.
  const channel = (z, s) => weld(group(b(L, .02, .1, 0, 0, z), b(L, .02, .1, 0, .16, z), b(L, .16, .014, 0, .01, z + s * .043)));
  const frame = group(...xs.map(j => group(channel(j * (W / 2 - .05), j)).children[0]).map(m => { m.userData.tone = .5; return m; }), many(g1(.08, .14, W - .1), [-2.36, -1.2, 0, 1.2, 2.36].map(x => [x, .01, 0]), { tone: .45 }), many(g1(.16, .06, .012), [-1.8, 1.8].flatMap(x => xs.map(j => [x, .06, j * (W / 2 + .001)])), { tone: .05 }),
    many(g1(.06, .84, .06), [-2.36, -1.2, 0, 1.2, 2.36].flatMap(x => xs.map(j => [x, .18, j * (W / 2 - .05)])), { tone: .6 }), weld(group(...xs.map(j => b(L, .08, .06, 0, 1.0, j * (W / 2 - .05))), ...[-2.36, -1.2, 0, 1.2, 2.36].map(x => b(.06, .08, W - .1, x, 1.0, 0))), { tone: .75 }), b(L - .12, .012, W - .16, 0, .165, 0, { tone: .3 }), many(cyl(.05, .06, .03, {}, 16).geometry, [-2.2, -.7, .7, 2.2].flatMap(x => xs.map(j => [x, -.03, j * (W / 2 - .05)])), { tone: .2 }));

  // Condenser: four pairs of coils. The fins are drawn by depth, so a small chiller stays clean.
  const TILT = Math.atan2(.52, 1.02), SL = 1.14, sheet = new T.Shape(rect(-1.02, 0, 1.02, SL).map(p => new T.Vector2(...p))); sheet.holes = each(7, i => new T.Path(rect(-.98, .06 + i * .15, .98, .14 + i * .15).map(p => new T.Vector2(...p))));
  const face = s => { const g = turn(mesh(new T.ShapeGeometry(sheet)), 0, s * Q); g.position.x = s * .035; return g; }, coil = () => group(weld(group(face(1), face(-1), b(.012, SL, 2.1, 0, 0, 0)), { tone: .6 }), weld(group(b(.085, .04, 2.1, 0, 0, 0), b(.085, .04, 2.1, 0, SL - .04, 0), ...xs.map(j => b(.085, SL, .035, 0, 0, j * 1.035))), { tone: .9 }), many(g1(.076, .012, 2.03), [.29, .57, .85].map(y => [0, y, 0]), { tone: .8 }), many(cyl(.028, .028, SL - .1, {}, 14).geometry, [[0, .05, 1.085]], { tone: .6, accent: 1 }));
  const vee = i => group(...xs.map(s => at(turn(coil(), 0, 0, -s * TILT), bay(i) + s * .045, 0, 0))), coils = group(...each(4, vee), many(g1(.16, .05, 2.16), each(4, i => [bay(i), -.04, 0]), { tone: .45 }), at(lay(cyl(.035, .035, 3.9, { tone: .6, accent: 1 }, 14)), -1.95, .03, 1.1));

  // Fan deck: four plates with round openings, and a skirt. The fans sit in the openings.
  const spots = each(4, i => i).flatMap(i => xs.map(j => [bay(i), j * .54])), plate = i => turn(extrude(rect(bay(i) - BAY / 2 + .012, -W / 2, bay(i) + BAY / 2 - .012, W / 2), .03, { tone: .88 }, xs.map(j => disc(bay(i), j * .54, .43))), Q);
  const deck = group(...each(4, plate), many(g1(.1, .01, W - .06), [-1, 0, 1].map(i => [i * BAY, -.13, 0]), { tone: .3 }), weld(group(...xs.map(j => b(L, .11, .02, 0, -.115, j * (W / 2 - .01))), ...xs.map(i => b(.02, .11, W, i * (L / 2 - .01), -.115, 0))), { tone: .75 }), many(washer(.455, .43, .12, {}, 44).geometry, spots.map(([x, z]) => [x, -.1, z]), { tone: .6 })); deck.one = true;
  const blades = weld(group(...each(6, i => turn(turn(b(.27, .01, .17, .235, 0, 0), .4), 0, i * Math.PI / 3 + .5)))).geometry, P = spots.map(([x, z]) => [x, 0, z]);
  // Each fan turns in a short drum under a wire guard. One id and deep steps: the wires go away on a small icon.
  const low = y => P.map(([x, , z]) => [x, y, z]), fans = group(many(washer(.41, .4, .3, {}, 44).geometry, low(-.3), { tone: .8 }), many(cyl(.4, .4, .01, {}, 44).geometry, low(-.17), { tone: .08 }), many(blades, low(-.1), { tone: .6 }), many(cyl(.12, .1, .1, {}, 28).geometry, low(-.15), { tone: .9 }), many(cyl(.08, .08, .02, {}, 20).geometry, low(-.05), { tone: .4, accent: 2 }));
  const guards = group(many(washer(.44, .425, .02, {}, 44).geometry, P, { tone: .9, eachId: false }), many(washer(.275, .262, .012, {}, 36).geometry, P.map(([x, , z]) => [x, .03, z]), { tone: .9 }), many(g1(.86, .012, .014), P.flatMap(([x, , z]) => [0, Math.PI / 3, 2 * Math.PI / 3].map(a => [x, .024, z, a])), { tone: .9, eachId: false }));

  // Evaporator: a shell with water tubes, cut open. Water boxes and two flanged pipes.
  const o = Math.PI * .55, open = { open: o, start: -Math.PI / 4 - o / 2 }, EL = 3.1, grid = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const y = i * .09, z = (j + (i & 1) * .5) * .104; if (Math.hypot(y, z) < .22) grid.push([-EL / 2, y, z]); }
  const flange = (x, y, z) => group(at(turn(cyl(.075, .075, .2, { tone: .75, accent: 2 }, 24), Q), x, y, z), at(turn(cyl(.13, .13, .03, { tone: .9 }, 28), Q), x, y, z + .19), many(gz(cyl(.014, .014, .05, {}, 6)), each(8, i => [x + .105 * Math.cos(i * Math.PI / 4 + .4), y + .105 * Math.sin(i * Math.PI / 4 + .4), z + .18]), { tone: .15, eachId: false }));
  const evap = group(lay(revolve([[.255, -EL / 2 + .3], [.29, -EL / 2 + .3], [.29, EL / 2 - .3], [.255, EL / 2 - .3]], open, { tone: .75 }, 56)), ...xs.map(i => lay(at(revolve([[0, 0], [.29, 0], [.29, .3], [0, .3]], {}, { tone: .75 }, 56), 0, i > 0 ? EL / 2 - .3 : -EL / 2, 0))), many(gx(cyl(.032, .032, EL, {}, 12)), grid, { tone: .9, accent: 1 }), ...[-.7, 0, .7].map(x => lay(at(washer(.25, .02, .012, { tone: .5 }, 40), 0, x, 0))),
    ...xs.map(i => group(lay(at(washer(.34, .28, .03, { tone: .85 }, 44), 0, i * (EL / 2) - (i > 0 ? 0 : .03), 0)), lay(at(cyl(.34, .34, .03, { tone: .85 }, 44), 0, i * (EL / 2 + .035) - (i > 0 ? 0 : .03), 0)), lay(at(revolve([[0, 0], [.27, 0], [.25, .1], [.15, .16], [0, .18]], { crease: .6 }, { tone: .7 }, 40), 0, 0, 0)).translateX(0))).map((g, i) => { g.children[2].position.x = xs[i] * (EL / 2 + .06); if (i === 0) g.children[2].rotation.z = Q; return g; }), many(gx(cyl(.014, .014, .11, {}, 6)), xs.flatMap(i => ringX(.31, 16, i * (EL / 2 + .015) - .04, 0, 0)), { tone: .15, eachId: false }), flange(-EL / 2 + .14, -.05, .24), flange(EL / 2 - .14, -.05, .24), many(g1(.1, .16, .5), xs.map(i => [i * 1.1, -.42, 0]), { tone: .4 }), many(cyl(.07, .07, .16, {}, 20).geometry, xs.map(i => [i * .55, .24, -.08]), { tone: .6 }));

  // Screw compressor: motor barrel, rotor housing, bolted flanges, terminal box.
  const comp = () => group(lay(revolve([[0, -.52], [.13, -.52], [.19, -.46], [.19, -.06], [.24, -.06], [.24, 0], [.21, 0], [.21, .32], [.25, .32], [.25, .38], [.17, .44], [.17, .5], [0, .5]], {}, { tone: .5 }, 44)), many(gx(cyl(.013, .013, .1, {}, 6)), [...ringX(.222, 12, -.08, 0, 0), ...ringX(.23, 12, .3, 0, 0)], { tone: .95, eachId: false }), many(gx(washer(.205, .18, .018, {}, 40)), each(5, i => [-.42 + i * .07, 0, 0]), { tone: .7 }), b(.2, .13, .2, -.26, .17, 0, { tone: .85, accent: 3 }), at(cyl(.065, .065, .16, { tone: .8 }, 22), .14, .18, 0), at(cyl(.1, .1, .03, { tone: .9 }, 24), .14, .33, 0), at(turn(cyl(.05, .05, .1, { tone: .8 }, 20), Q), .16, -.04, .19), many(g1(.08, .1, .34), [-.3, .2].map(x => [x, -.29, 0]), { tone: .35 }));
  const sep = () => group(revolve([[0, 0], [.1, .01], [.17, .05], [.19, .1], [.19, .72], [.17, .77], [.1, .81], [0, .82]], { crease: .7 }, { tone: .7 }, 44), many(washer(.197, .18, .025, {}, 40).geometry, [.16, .4, .64].map(y => [0, y, 0]), { tone: .45 }), at(cyl(.045, .045, .12, { tone: .85 }, 20), 0, .8, 0), at(cyl(.075, .075, .02, { tone: .9 }, 20), 0, .91, 0), at(turn(cyl(.04, .04, .03, { tone: .95, accent: 2 }, 18), Q), 0, .26, .18), at(turn(cyl(.035, .035, .1, { tone: .8 }, 16), Q), 0, .56, .16), many(g1(.05, .1, .05), xs.flatMap(i => xs.map(j => [i * .11, -.06, j * .11])), { tone: .35 }));

  // Control box at the end, with the touch screen and the main switch.
  const panel = group(b(.3, 1.6, 1.96, 0, 0, 0, { tone: .85 }), ...[-.49, .49].map(z => b(.025, 1.5, .94, .155, .05, z, { tone: .93 })), b(.02, .2, .32, .172, 1.16, .49, { kind: KIND.screen, tone: .2 }), b(.02, .3, .22, .172, .95, -.4, { tone: .4 }), b(.06, .16, .05, .19, 1.02, -.4, { tone: .9, accent: 1 }), many(g1(.03, .2, .03), xs.map(i => [.18, .62, i * .07]), { tone: .2 }), many(g1(.015, .04, .5), xs.flatMap(i => each(3, n => [.172, .16 + n * .11, i * .49])), { tone: .1, eachId: false }), b(.4, .03, 2.04, .02, 1.6, 0, { tone: .6 }));
  const eco = group(b(.16, .5, .22, 0, 0, 0, { tone: .55 }), many(g1(.165, .008, .225), each(9, i => [0, .05 + i * .05, 0]), { tone: .85, eachId: false }), many(cyl(.03, .03, .1, {}, 14).geometry, xs.map(i => [i * .04, .5, i * .06]), { tone: .8 }));

  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(k, at(node, ...pos))), -c[0], -c[1], -c[2]), at: c, explode }), TOP = H - .045;
  return assembly({ id: 'chiller', name: 'Air-cooled chiller', dims: [L, H, W], parts: [
    part(1, 'Frame', 'Steel rails and posts carry the machine.', frame, [0, 0, 0], [0, .1, 0], [[3.28, 0, 0], [3.28, 0, -1.43]]),
    part(2, 'Condenser coils', 'Warm refrigerant flows through thin channels and gives its heat to the air.', coils, [0, 1.11, 0], [0, 1.6, 0], [[0, 2, 0], [-.48, 2, 0], [-.48, 2, 3.63]]),
    part(3, 'Fan deck', 'Closes the top, so that all the air passes the coils.', deck, [0, TOP, 0], [0, TOP, 0], [[0, 2, 0], [2.74, 2, 0], [2.74, 2, -3.92]]),
    part(4, 'Fans', 'Eight fans under wire guards pull air up through the coils.', Object.assign(group(fans, guards), { one: true }), [0, TOP + .035, 0], [0, TOP, 0], [[0, 1, 0], [3.66, 1, 0], [3.66, 1, -2.03]]),
    part(5, 'Evaporator', 'Refrigerant boils around the tubes and cools the water in them. Shown cut open.', evap, [-.25, .56, .62], [-.25, .56, .62], [[0, 0, 3.75], [-2.38, 0, 3.75]]),
    ...xs.map(i => part(6, 'Screw compressors', 'Press the refrigerant gas together and drive it round the circuit.', comp(), [i * .85 - .2, .56, -.25], [i * .85 - .2, .56, -.25], [[0, 0, 3.83], [3.11, 0, 3.83]], i > 0)),
    ...xs.map(i => part(7, 'Oil separators', 'Take oil out of the gas and send it back to the compressor.', sep(), [i * .85 - .2, .24, -.78], [i * .85 - .2, .6, -.78], [[0, 0, 3.93], [-6.78, 0, 3.93]], i > 0)),
    part(8, 'Economizer', 'Cools the liquid refrigerant further, so that each cycle moves more heat.', eco, [1.62, .24, -.55], [1.62, .5, -.55], [[2.44, 0, 0], [2.44, 0, -5.46]]),
    part(9, 'Control box', 'Starts the compressors and fans in steps to hold the water temperature.', panel, [L / 2 - .21, .2, 0], [L / 2 - .2, .9, 0], [[4.55, 0, 0], [4.55, 0, -3.42]]),
  ] });
};
