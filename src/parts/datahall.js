import { pack } from './rack.js';
// A small data hall, cut open on two sides. Rows run along x; the cold aisle between them is closed.
export const meta = {
  id: 'datahall', name: 'Data hall', tier: 'Interior', caption: 'A data hall keeps rows of server racks powered, connected and cool.',
  source: ['https://download.se.com/files?p_Doc_Ref=SPD_VAVR-6KYMZ7_EN', 'https://www.vertiv.com/4a86dc/globalassets/products/thermal-management/room-cooling/liebert-pcw-brochure-english.pdf', 'https://www.andovercg.com/datasheets/apc-ar3100-rack-cabinet.pdf'],
  view: { target: [0, 4.2, 0], height: 15.3, radius: 15 },
};
export default k => {
  const { T, KIND, box, cyl, group, at, turn, many, weld, extrude, tube, washer, bar, assembly } = k, Q = Math.PI / 2;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = [-1, 1];
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cut = { kind: KIND.cut, tone: 0 }, t = .6; // t: floor tile
  const X0 = -4.2, X1 = 4.2, Z0 = -3, Z1 = 3, wall = .22, FL = .9, TOP = 4.4;

  // Floor: slab with cut faces, pedestals, tiles, grilles in the cold aisle, and water pipes below.
  const open = new Set(['13,9', '12,9', '13,8']), cold = (i, j) => (j === 4 || j === 5) && i > 3 && i < 12, tiles = [], grilles = [], posts = [];
  for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { const p = [X0 + (i + .5) * t, FL - .04, Z0 + (j + .5) * t]; if (!open.has(`${i},${j}`)) (cold(i, j) ? grilles : tiles).push(p); }
  for (let i = 0; i < 15; i++) for (let j = 0; j < 11; j++) if (i > 11 || j > 7) posts.push([X0 + .04 + i * (X1 - X0 - .08) / 14, .3, Z0 + .04 + j * (Z1 - Z0 - .08) / 10]);
  const slab = group(b(X1 - X0 + wall, .3, Z1 - Z0 + wall, -wall / 2, 0, -wall / 2, { tone: .8 }), b(.012, .3, Z1 - Z0 + wall, X1 + .006, 0, -wall / 2, cut), b(X1 - X0 + wall + .012, .3, .012, -wall / 2 + .006, 0, Z1 + .006, cut));
  const pipes = group(...[0, 1].map(i => tube([[-3.9, .62, 2.7 - i * .24], [-1, .62, 2.7 - i * .24], [2.4, .62, 2.7 - i * .24], [2.62 - i * .1, .62, 2.62 - i * .24], [2.7 - i * .1, .62, 2.4 - i * .24], [2.7 - i * .1, .62, 0]], .07, { tone: i ? .9 : .5, accent: i ? 0 : 2 }, 40, 10)));
  const top = many(g1(.592, .04, .592), tiles, { tone: .92 }); // the label of the floor ends on a tile
  const floor = group(slab, pipes, many(cyl(.022, .022, .54, {}, 8).geometry, posts, { tone: .6 }), many(g1(.12, .015, .12), posts, { tone: .4 }), many(g1(.592, .04, .592), grilles, { tone: .6 }), many(g1(.42, .004, .05), grilles.flatMap(([x, , z]) => [-.16, 0, .16].map(d => [x, FL, z + d])), { tone: .05, eachId: false }));

  // Eight racks side by side. The front has doors with bays, the back has two short leaves.
  // The slots of the back doors are drawn by depth (one mesh, a plate behind), so a small hall stays clean.
  const N = 8, rx = i => (i - (N - 1) / 2) * t, D = 1.07, sheet = new T.Shape([[-.133, 0], [.133, 0], [.133, 1.86], [-.133, 1.86]].map(p => new T.Vector2(...p)));
  sheet.holes = each(9, i => new T.Path(rect(-.095, .13 + i * .187, .095, .21 + i * .187).map(p => new T.Vector2(...p)))); const leaf = weld(group(at(k.mesh(new T.ShapeGeometry(sheet)), 0, 0, .54), b(.3, 1.86, .002, 0, 0, .39))).geometry;
  const row = s => {
    const front = s > 0, each1 = (w, h, d, dx, y, dz, hint) => many(g1(w, h, d), each(N, i => [rx(i) + dx, y, dz]), { eachId: front, ...hint });
    return group(each1(.592, 1.93, front ? 1.03 : .88, 0, .06, front ? 0 : -.075, { tone: front ? .4 : .5 }), each1(.52, .06, .9, 0, 0, 0, { tone: .1 }), each1(.4, .012, .1, 0, 1.99, -.3, { tone: .1 }), b(N * t, .06, .16, 0, 1.93, .445, { tone: .5 }), b(N * t, .06, .16, 0, .05, .445, { tone: .5 }),
      ...(front ? [each1(.56, 1.86, .02, 0, .09, .525, { tone: .75 }), many(g1(.47, .4, .02), each(N, i => i).flatMap(i => each(4, j => [rx(i), .16 + j * .445, .537])), { tone: .15, eachId: false }), many(g1(.05, .05, .012), each(N * 3, i => [rx(i % N) + .16, [.6, 1.3, 1.68][i / N | 0], .549]), { kind: KIND.signal, tone: .6, eachId: false })]
        : [many(leaf, each(N * 2, i => [rx(i >> 1) + (i & 1 ? .15 : -.15), .09, 0]), { tone: .6, eachId: false })]),
      b(.02, 1.75, .92, N * t / 2, .13, 0, { tone: .45 }));
  };

  // Aisle containment: a glazed roof between the rows and a sliding door at each end.
  const L = N * t, door = x => group(at(turn(extrude(rect(-.6, 0, .6, 2.14), .06, { tone: .8 }, [rect(-.52, .06, -.02, 2.0), rect(.02, .06, .52, 2.0)]), 0, Q), x, 0, 0), ...xs.map(i => b(.02, 1.94, .5, x, .06, i * .27, { kind: KIND.glass, tone: .85 })), many(g1(.05, .3, .03), xs.map(i => [x + .045, .95, i * .07]), { tone: .95 }), b(.1, .1, 1.3, x + .02, 2.1, 0, { tone: .5 }));
  const aisle = group(door(L / 2 + .03), door(-L / 2 - .03), at(turn(extrude(rect(-L / 2, -.62, L / 2, .62), .07, { tone: .85 }, each(N, i => rect(rx(i) - .26, -.54, rx(i) + .26, .54))), Q), 0, 2.13, 0), many(g1(.52, .02, 1.08), each(N, i => [rx(i), 2.11, 0]), { kind: KIND.glass, tone: .9 }));

  // Two cooling units: filter grille on top, doors in front, floor stand below.
  const crah = z => at(group(b(.89, 1.97, 2.05, 0, 0, 0, { tone: .85 }), ...[-1, 0, 1].map(i => b(.02, 1.6, .64, .45, .28, i * .675, { tone: .92 })), many(g1(.02, .035, .5), each(4, i => [.462, .42 + i * .1, -.675]), { tone: .1, eachId: false }), many(g1(.02, .035, .5), each(4, i => [.462, .42 + i * .1, .675]), { tone: .1, eachId: false }), b(.02, .2, .32, .464, 1.45, 0, { kind: KIND.screen, tone: .2 }), b(.02, .16, 2.05, .45, .04, 0, { tone: .3 }), many(g1(.03, .16, .03), [-.92, -.25, .25].map(d => [.475, .95, d]), { tone: .3 }),
    b(.72, .02, 1.86, 0, 1.97, 0, { tone: .1 }), many(g1(.72, .03, .05), each(11, i => [0, 1.975, -.86 + i * .172]), { tone: .8, eachId: false })), 0, 0, z);
  const cool = z => group(crah(0), many(cyl(.05, .05, .3, {}, 12).geometry, [[-.3, -.3, .7], [-.3, -.3, .85]], { tone: .5, accent: 2 })).translateZ(z);

  // Cable trays: two ladders over the rows, a cross ladder and drops to the racks.
  const ladder = (len, w) => weld(group(...xs.map(i => b(len, .1, .025, 0, 0, i * w / 2)), many(g1(.03, .02, w), []), ...each(Math.round(len / .3), i => b(.03, .02, w, -len / 2 + .15 + i * .3, .01, 0))), { tone: .8 });
  const strand = (z, dz, tone, accent) => tube([[-2.7, .06, z + dz], [-1, .06, z + dz * .8], [1, .06, z + dz], [2.3, .06, z + dz * .9]], .035, { tone, accent }, 30, 8);
  const tray = z => group(at(ladder(5.4, .4), 0, 0, z), strand(z, -.11, .2, 0), strand(z, -.02, .5, 2), strand(z, .08, .35, 0), many(g1(.02, .4, .02), [-2.2, 0, 2.2].map(x => [x, .1, z - .2]), { tone: .5 }), ...[-1.5, .3, 1.5].map(x => tube([[x - .2, .07, z + .12], [x, .09, z + .22], [x + .06, 0, z + .27], [x + .07, -.3, z + .27]], .028, { tone: .4 }, 16, 8)));

  // Power distribution unit: a floor cabinet with two doors of small breakers, a meter, and a duct that takes the power cables up to the trays.
  const pdu = group(b(1, 1.9, .8, 0, 0, 0, { tone: .7 }), b(1.02, .08, .82, 0, 0, 0, { tone: .2 }), b(1.02, .04, .82, 0, 1.9, 0, { tone: .9 }), many(g1(.46, 1.66, .02), xs.map(i => [i * .245, .14, .41]), { tone: .85 }), many(g1(.34, 1.0, .012), xs.map(i => [i * .245, .24, .424]), { tone: .15 }),
    many(g1(.13, .035, .02), xs.flatMap(i => [-.08, .08].flatMap(d => each(12, j => [i * .245 + d, .28 + j * .078, .432]))), { tone: .9, eachId: false }), b(.24, .16, .02, -.245, 1.48, .425, { kind: KIND.screen, tone: .2 }), many(g1(.05, .05, .02), each(3, i => [.17 + i * .075, 1.54, .425]), { kind: KIND.signal, tone: .6 }), many(g1(.02, .2, .03), xs.map(i => [i * .035, 1.3, .43]), { tone: .3 }),
    ...each(3, i => tube([[.24 + i * .09, 1.92, .1], [.24 + i * .09, 2.3, .1], [.24 + i * .09, 2.46, .3], [.24 + i * .09, 2.48, .7], [.42 + i * .05, 2.45, 1.02 + i * .07], [.72, 2.42, 1.1 + i * .07]], .032, { tone: .35, accent: 1 }, 40, 8)));

  // Walls: sandwich panels with cut ends.
  const H = TOP - .3, joint = { tone: .5, eachId: false };
  const back = group(at(extrude(rect(X0 - wall, 0, X1, H), wall, { tone: .88 }, [rect(1.7, .62, 3.3, 2.92)]), 0, 0, 0), b(.012, H, wall, X1 + .006, 0, 0, cut), b(X1 - X0 + wall, .012, wall, -wall / 2, H, 0, cut), many(g1(.01, H - .02, .012), each(6, i => [-3 + i * 1.2 - (i > 4 ? .1 : 0), .01, wall / 2 + .004]).filter((_, i) => i !== 4), joint),
    ...xs.map(i => group(b(.76, 2.26, .06, 2.5 + i * .39, .62, 0, { tone: .55 }), b(.24, .5, .02, 2.5 + i * .39, 1.95, .035, { kind: KIND.glass, tone: .9 }), b(.04, .26, .06, 2.5 + i * .09, 1.55, .05, { tone: .95 }))), b(.62, .2, .06, 2.5, 3.08, wall / 2 + .03, { kind: KIND.signal, tone: .6 }), b(.6, .9, .16, .2, 1.7, wall / 2 + .08, { tone: .6 }), b(.46, .7, .02, .2, 1.8, wall / 2 + .17, { tone: .75 }), b(.05, 1.45, .05, .2, 2.6, wall / 2 + .06, { tone: .4 }));
  const left = group(at(turn(extrude(rect(-Z1, 0, -Z0, H), wall, { tone: .8 }, [rect(-1.9, 3.1, -.7, 3.7), rect(.7, 3.1, 1.9, 3.7)]), 0, Q), 0, 0, 0), b(wall, H, .012, 0, 0, Z1 + .006, cut), b(wall, .012, Z1 - Z0, 0, H, 0, cut), many(g1(.012, H - .02, .01), each(4, i => [wall / 2 + .004, .01, -1.8 + i * 1.2]), joint),
    ...xs.map(i => group(b(.06, .62, 1.22, -.02, 3.09, i * 1.3, { tone: .1 }), many(g1(.1, .05, 1.2), each(5, j => [.03, 3.14 + j * .115, i * 1.3]), { tone: .75, eachId: false }))));

  // Roof: deck on steel beams. One corner of the deck is cut away, so the beams and the hall show.
  const RX = X0 - wall, RZ = Z0 - wall, cx = 1.4, cz = .7, L6 = [[RX, RZ], [X1, RZ], [X1, cz], [cx, cz], [cx, Z1], [RX, Z1]];
  const deck = at(turn(extrude(L6, .16, { tone: .9 }), Q), 0, .3, 0), pans = []; for (let i = 0; i < 8; i++) { const z = RZ + .39 + i * .78, x = z + .39 < cz + .1 ? X1 : cx; pans.push([(RX + x) / 2, .38, z, 0, x - RX, 1, 1]); }
  const roof = group(deck, b(.012, .16, cz - RZ, X1 + .006, .22, (cz + RZ) / 2, cut), b(X1 - cx, .16, .012, (X1 + cx) / 2, .22, cz + .006, cut), b(.012, .16, Z1 - cz, cx + .006, .22, (cz + Z1) / 2, cut), b(cx - RX, .16, .012, (cx + RX) / 2, .22, Z1 + .006, cut),
    many(g1(1, .03, .77), pans, { tone: .95 }),
    weld(group(...[-4.2, -1.4, 1.4, 4.1].flatMap(x => [b(.18, .03, Z1 - RZ, x, 0, (Z1 + RZ) / 2), b(.03, .22, Z1 - RZ, x, 0, (Z1 + RZ) / 2), b(.18, .03, Z1 - RZ, x, .19, (Z1 + RZ) / 2)])), { tone: .45 }), weld(group(...[1.2, 2.0, 2.9].map(z => b(2.8, .1, .08, 2.8, .1, z))), { tone: .6 }),
    ...[[-2.6, -1.2], [-.2, -1.2]].map(([x, z]) => at(group(b(1.1, .16, 1.1, 0, 0, 0, { tone: .7 }), at(cyl(.42, .42, .3, { tone: .8 }, 32), 0, .16, 0), at(cyl(.5, .3, .14, { tone: .6 }, 32), 0, .46, 0)), x, .4, z)), b(.9, .22, .9, -2.6, .38, 1.5, { tone: .8 }), b(.74, .02, .74, -2.6, .6, 1.5, { kind: KIND.glass, tone: .9 }));

  // A part is pinned at its middle, so that the assembly line runs through it.
  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(k, at(node, ...pos))), -c[0], -c[1], -c[2]), at: c, explode });
  const rz = .6 + D / 2, R0 = .9;
  return assembly({ id: 'datahall', name: 'Data hall', dims: [X1 - X0 + wall, 5.4, Z1 - Z0 + wall], parts: [
    { n: 1, name: 'Raised floor', note: 'Cool air flows under the tiles and rises through the grilles in the cold aisle.', node: group(pack(k, floor), top), aim: top },
    part(2, 'Rack row A', 'Servers draw cool air from the aisle in the middle.', row(1), [R0, FL, -rz], [R0, FL + 1, -rz], [[0, 5.4, 0], [-7.1, 5.4, 0]]),
    part(3, 'Rack row B', 'Warm air leaves through the back doors, on the outside.', row(-1), [R0, FL, rz], [R0, FL + 1, rz], [[0, 4.3, 0], [-5.2, 4.3, 0]]),
    part(4, 'Aisle containment', 'A glass roof and doors keep cool air and warm air apart.', aisle, [R0, FL, 0], [R0, FL + 1.8, 0], [-12.9, 0, 0]),
    part(5, 'Cooling units', 'Pull in warm air at the top and blow cool air under the floor.', cool(0), [X0 + .5, FL, 1.4], [X0 + .5, FL + 1, 1.4], [[-5.6, 0, 0], [-5.6, 0, 7.4]]),
    part(5, 'Cooling units', 'Pull in warm air at the top and blow cool air under the floor.', cool(0), [X0 + .5, FL, -1.4], [X0 + .5, FL + 1, -1.4], [[-9.2, 0, 0], [-9.2, 0, 6.4]], false),
    part(6, 'Cable trays', 'Carry network and power cables above the racks.', group(tray(-rz)), [R0, FL + 2.35, 0], [R0, FL + 2.4, -rz], [[0, 7.1, 0], [-2.9, 7.1, 0]]),
    part(10, 'Power distribution unit', 'Splits one strong feed into many circuits, each with its own breaker, and sends them to the racks.', pdu, [-2.55, FL, -2.3], [-2.55, FL + 1, -2.3], [[0, 0, -5.2], [2.8, 0, -5.2]]),
    part(7, 'Left wall', 'Openings near the top let warm air back to the cooling units.', left, [X0 - wall / 2, .3, 0], [X0 - wall / 2, 2.2, 0], [0, 0, 11.2]),
    part(8, 'Back wall', 'Insulated panels keep heat and dust out.', back, [0, .3, Z0 - wall / 2], [0, 2.2, Z0 - wall / 2], [10.8, 0, 0]),
    part(9, 'Roof', 'Steel beams carry the deck. One corner is cut away.', roof, [0, TOP, 0], [0, TOP + .2, 0], [[0, 3.2, 0], [5.4, 3.2, 0], [5.4, 3.2, -6.5]]),
  ] });
};
