// A quantum computer with superconducting qubits: a dry dilution refrigerator in its frame. The cans are drawn cut open. The mixing chamber plate is about 0.4 m wide, between the common laboratory sizes.
export const meta = {
  id: 'cryostat', name: 'Quantum computer', tier: 'Interior',
  caption: 'A quantum computer: most of it is a refrigerator that keeps one small chip colder than space.',
  source: ['https://bluefors.com/products/dilution-refrigerator-measurement-systems/ld-dilution-refrigerator-measurement-system/', 'https://arxiv.org/abs/1806.07862', 'https://en.wikipedia.org/wiki/Dilution_refrigerator'],
  view: { target: [-.25, 1.72, -.72], height: 4.4, radius: 4 },
};
export default k => {
  const { KIND, group, at, turn, box, slab, cyl, ball, tube, bar, helix, many, weld, revolve, washer, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), round = (n, r, a = 0) => each(n, i => [r * Math.cos(a + i * 2 * P / n), r * Math.sin(a + i * 2 * P / n)]);
  const TOP = 2.06, Y = { a: 1.84, b: 1.56, c: 1.31, d: 1.12, e: .92 }, gold = { tone: .68, accent: 2 };

  // Portal: two posts on long feet and two rails, so the front stays open.
  const frame = group(...xs.flatMap(i => [b(.1, 1.88, .15, i * .64, .1, 0, { tone: .75 }), b(.12, .07, 1.1, i * .64, .03, 0, { tone: .6 }), b(.12, .09, .72, i * .64, 1.92, 0, { tone: .6 }), ...xs.flatMap(j => [at(cyl(.045, .05, .03, { tone: .2 }, 16), i * .64, 0, j * .48), bar([i * .64, .1, j * .42], [i * .64, .45, j * .07], .022, { tone: .5 }), bar([i * .64, 1.6, j * .07], [i * .64, 1.94, j * .29], .02, { tone: .5 })])]), ...xs.map(j => b(1.4, .05, .06, 0, 2.01, j * .28, { tone: .9 })));

  // A can that hangs from a flange: rim, wall and round bottom. The opening faces the viewer.
  const can = (R, y0, y1, th, hint, rim) => { const g = group(revolve([[0, y0], [R - .04, y0], [R, y0 + .035], [R, y1], [R - th, y1], [R - th, y0 + .045], [R - .045, y0 + th], [0, y0 + th]], { open: 2.1, start: P / 4 - 1.05 }, hint, 72), revolve([[R, y1 - .03], [R + rim, y1 - .03], [R + rim, y1], [R, y1]], { open: 2.1, start: P / 4 - 1.05 }, { tone: .95 }, 72)); return g; };

  const topPlate = group(cyl(.385, .385, .035, { tone: .7 }, 72), many(cyl(.012, .012, .02, {}, 6), round(24, .362).map(([x, z]) => [x, .035, z]), { tone: .15, eachId: false }), at(cyl(.05, .05, .13, { tone: .85 }, 28), .2, .035, -.12), at(cyl(.066, .066, .02, { tone: .5 }, 28), .2, .165, -.12), at(cyl(.035, .035, .1, { tone: .85 }, 24), .05, .035, -.27), at(cyl(.047, .047, .018, { tone: .5 }, 24), .05, .135, -.27), tube([[.2, .185, -.12], [.2, .3, -.12], [.24, .37, -.16], [.33, .38, -.25]], .024, { tone: .45 }, 30, 12), at(cyl(.03, .03, .05, { tone: .85 }, 20), -.28, .035, .12), at(washer(.05, .035, .02, { tone: .5 }, 20), -.28, .085, .12));

  // Cooler: a head with a rotary valve, and two stages of tubes that reach the first two plates.
  const px = -.14, pz = -.11, stage = (r, y0, y1, d) => many(cyl(r, r, y1 - y0, {}, 16), xs.map(i => [px + i * d, y0, pz]), { tone: .88 });
  const cooler = group(at(cyl(.115, .115, .03, { tone: .6 }, 36), px, TOP + .035, pz), at(slab(.2, .13, .17, .03, { tone: .82 }), px, TOP + .065, pz), at(cyl(.052, .052, .15, { tone: .3 }, 28), px, TOP + .195, pz), at(cyl(.058, .058, .02, { tone: .7 }, 28), px, TOP + .345, pz), many(cyl(.022, .022, .07, {}, 18).geometry.clone().rotateX(Q), xs.map(i => [px + i * .055, TOP + .13, pz + .085]), { tone: .9 }), ...xs.map((i, n) => tube([[px + i * .055, TOP + .13, pz + .15], [px + i * .055, TOP + .135, pz + .22], [px + i * .055 - .06, TOP + .19, pz + .3], [px + i * .05 - .16, TOP + .24, pz + .32]], .017, { tone: .15 + n * .3 }, 30, 10)),
    stage(.034, Y.a + .045, TOP, .045), at(cyl(.095, .095, .022, gold, 32), px, Y.a + .021, pz), stage(.022, Y.b + .042, Y.a + .021, .04), at(cyl(.075, .075, .02, gold, 32), px, Y.b + .021, pz));

  /** Gold-plated copper plate at y with the rods that hang it from the plate above. */
  const plate = (R, up, rods, n = 26) => group(cyl(R, R, .021, gold, 72), many(cyl(.005, .005, .003, {}, 8), each(n * 3, i => { const q = i % n, r = R - .018 - (i / n | 0) * .02; return [r * Math.cos(q * 2 * P / n), .021, r * Math.sin(q * 2 * P / n)]; }), { tone: .1, eachId: false }), many(cyl(.011, .011, up - .021, {}, 14), round(3, rods, .55).map(([x, z]) => [x, .021, z]), { tone: .92 }), many(cyl(.02, .02, .016, {}, 18), round(3, rods, .55).flatMap(([x, z]) => [[x, .021, z], [x, up - .016, z]]), { tone: .5, accent: 2 }));
  const coldest = group(plate(.205, Y.d - Y.e, .165, 18), b(.03, .05, .1, 0, -.05, 0, gold));

  // Dilution unit: still, coiled heat exchanger, block exchangers and the mixing chamber on the coldest plate.
  const ux = .11, uz = -.09, unit = group(at(cyl(.055, .055, .085, { tone: .85, accent: 2 }, 32), ux, Y.c - .085, uz), at(cyl(.013, .013, .4, { tone: .9 }, 14), ux, Y.c, uz), at(cyl(.024, .024, .02, { tone: .6 }, 16), ux, Y.c + .4, uz), at(helix(.036, .0125, 5, .0055, { tone: .55, accent: 1 }), ux, Y.d + .028, uz), at(cyl(.01, .01, .09, { tone: .9 }, 10), ux, Y.d + .02, uz), ...each(3, i => at(cyl(.045, .045, .021, { tone: .9 }, 28), ux, Y.d - .034 - i * .03, uz)), at(cyl(.012, .012, .13, { tone: .4 }, 10), ux, Y.e + .07, uz), at(cyl(.058, .058, .058, { tone: .75, accent: 2 }, 36), ux, Y.e + .0215, uz), at(cyl(.066, .066, .01, { tone: .4 }, 36), ux, Y.e + .072, uz));

  // Microwave lines: two rows of thin coaxial cables, an attenuator at each plate, and a loop between the plates that lets the metal shrink.
  const N = 9, lines = [], pads = [], rows = [.12, .165], lx = i => (i - (N - 1) / 2) * .021, stops = [TOP + .035, Y.a, Y.b, Y.c, Y.d, Y.e];
  rows.forEach((z, r) => { for (let i = 0; i < N; i++) { const x = lx(i) - .02; for (let s = 0; s < 5; s++) { const a = stops[s], c = stops[s + 1] + .06, m = (a + c) / 2, w = r ? .035 : -.018; lines.push(tube([[x, a, z], [x, a - .035, z], [x, m, z + (s ? w : 0)], [x, c + .03, z], [x, c - .01, z]], .0042, {}, 18, 6)); pads.push([x, stops[s + 1] + .022, z]); } } });
  const wiring = group(weld(group(lines), { tone: .9 }), many(cyl(.0085, .0085, .04, {}, 10), pads, { tone: .3 }), ...stops.slice(1).map(y => b(.23, .014, .085, -.02, y + .0215, .1425, { tone: .55, accent: 2 })), b(.24, .05, .1, -.02, TOP + .035, .1425, { tone: .5 }), many(cyl(.0075, .0075, .05, {}, 10), rows.flatMap(z => each(N, i => [lx(i) - .02, TOP + .085, z])), { tone: .95, accent: 2 }));

  // Package: a copper box with connectors on its edges and the chip under an open window. It hangs with the chip towards the viewer.
  const pack2 = group(b(.03, .05, .1, 0, 0, 0, { tone: .5, accent: 2 }), b(.13, .15, .035, 0, -.15, 0, { tone: .7, accent: 2 }), b(.088, .1, .004, 0, -.128, .0175, { tone: .25, accent: 3 }), b(.05, .05, .005, 0, -.103, .0215, { tone: .95, kind: KIND.glass }), many(box(.0075, .0075, .002), each(9, i => [(i % 3 - 1) * .015, -.103 + .0065 + (i / 3 | 0) * .015, .0265]), { tone: .2, accent: 1 }), many(cyl(.0065, .0065, .022, {}, 10).geometry.clone().rotateZ(Q), xs.flatMap(s => each(5, i => [s > 0 ? .087 : -.065, -.135 + i * .03, 0])), { tone: .95 }), many(cyl(.0065, .0065, .02, {}, 10), each(4, i => [-.045 + i * .03, -.17, 0]), { tone: .95 }));
  const magnet = group(revolve([[0, 0], [.093, 0], [.098, .006], [.098, .2], [.093, .2], [.093, .006], [0, .006]], {}, { tone: .35 }, 48), at(washer(.106, .098, .012, { tone: .8 }, 48), 0, .188, 0));

  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(group(at(node, ...pos)))), -c[0], -c[1], -c[2]), at: c, explode }), O = [0, 0, 0], shield = 'Three metal cans, one inside the other. Each one is colder than the one around it.';
  return assembly({ id: 'cryostat', name: 'Quantum computer', dims: [1.4, 2.45, 1.1], parts: [
    part(1, 'Support frame', 'Carries the refrigerator, so that all cold parts can hang free.', frame, O, [0, 1, 0], [-2.6, 0, 0]),
    part(2, 'Vacuum can', 'Keeps air away from the cold parts. Shown cut open.', can(.35, .55, TOP, .012, { tone: .85 }, .03), O, [0, 1.3, 0], [0, 0, -4.05]),
    part(3, 'Radiation shields', shield, can(.312, .6, Y.a, .008, { tone: .7 }, .012), O, [0, 1.2, 0], [0, 0, -3.0]),
    part(3, 'Radiation shields', shield, can(.277, .64, Y.b, .008, { tone: .6 }, .012), O, [0, 1.1, 0], [0, 0, -2.05], false),
    part(3, 'Radiation shields', shield, can(.243, .68, Y.c, .008, { tone: .7, accent: 2 }, .012), O, [0, 1, 0], [0, 0, -1.2], false),
    part(4, 'Pulse tube cooler', 'Does the first part of the cooling with pulses of helium gas.', cooler, O, [px, 2.0, pz], [0, 1.72, 0]),
    part(5, 'Top plate', 'Closes the vacuum. Its upper side is at room temperature.', topPlate, [0, TOP, 0], [0, TOP, 0], [0, .92, 0]),
    part(6, '50-kelvin plate', 'First step down: about 50 degrees above absolute zero.', plate(.322, TOP - Y.a, .27), [0, Y.a, 0], [0, Y.a, 0], [0, .72, 0]),
    part(7, '4-kelvin plate', 'Second step: as cold as liquid helium.', plate(.288, Y.a - Y.b, .235, 24), [0, Y.b, 0], [0, Y.b, 0], [0, .48, 0]),
    part(8, 'Colder plates', 'Three more steps, each one colder. The lowest is at about 0.01 kelvin.', plate(.254, Y.b - Y.c, .205, 22), [0, Y.c, 0], [0, Y.c, 0], [0, .22, 0]),
    part(8, 'Colder plates', 'Three more steps, each one colder. The lowest is at about 0.01 kelvin.', plate(.222, Y.c - Y.d, .185, 20), [0, Y.d, 0], [0, Y.d, 0], [0, 0, 0], false),
    part(8, 'Colder plates', 'Three more steps, each one colder. The lowest is at about 0.01 kelvin.', coldest, [0, Y.e, 0], [0, Y.e, 0], [0, -.2, 0], false),
    part(9, 'Dilution unit', 'Mixes two kinds of helium. That takes the last heat away.', unit, O, [ux, 1.2, uz], [1.05, 0, 0]),
    part(10, 'Microwave lines', 'Thin cables carry the signals that control and read the qubits.', wiring, O, [-.02, 1.5, .14], [0, 0, 1.02]),
    part(11, 'Qubit chip package', 'A copper box around the chip with the qubits, the parts that calculate.', pack2, [0, Y.e - .1, 0], [0, .8, 0], [0, -.33, 0]),
    part(12, 'Magnetic shield', 'A cup of special metal that keeps magnetic fields away from the chip.', magnet, [0, .692, 0], [0, .8, 0], [0, -.62, 0]),
  ] });
};
