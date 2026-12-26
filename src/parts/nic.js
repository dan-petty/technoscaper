// A PCI Express network card with two QSFP ports, in millimeters: 142 long and 68.9 high. It stands in its slot: parts to +x, plate with the ports to +z. The drawing of the card is made flat, with x to the right and z to the viewer, and turned at the end.
import { plan } from './plan.js';
export const meta = {
  id: 'nic', name: 'Network card', tier: '2010s',
  caption: 'A server card with two ports of 100 gigabits per second. It takes work with the network off the processor.',
  source: ['https://docs.nvidia.com/nvidia-connectx-6-dx-ethernet-adapter-cards-user-manual.pdf', 'https://en.wikipedia.org/wiki/PCI_Express', 'https://en.wikipedia.org/wiki/Small_Form-factor_Pluggable'],
  view: { height: .27, radius: .27, target: [.02, .03, .035] },
};
export default k => {
  const { KIND, group, at, box, many, slab, extrude, cyl, turn, helix, tube, assembly } = k, { part } = plan(k), P = Math.PI, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z + d / 2), g = (w, h, d) => box(w, h, d).geometry.translate(0, 0, d / 2), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const pin = (r1, r2, h, hint, seg = 20) => turn(cyl(r1, r2, h, hint, seg), P / 2), A = -71, B = 71, H = 68.9, T = 1.6, PY = [38.6, 18.4]; // PY: lower edges of the two ports
  const card = [[A, 8], [-36, 8], [-36, 11], [-28, 11], [-28, 0], [-16.6, 0], [-16.6, 8], [-14.8, 8], [-14.8, 0], [57, 0], [57, 8], [B, 8], [B, H], [A, H]];
  const board = group(at(extrude(card, T, { tone: .32, accent: 3 }), 0, 0, T / 2), many(g(.7, 5.6, .08), [...each(11, i => [-27.4 + i, .7, T]), ...each(71, i => [-14.1 + i, .7, T])], { tone: .8, accent: 2, eachId: false }), many(g(2, 1.2, .8), each(26, i => [-12 + (i % 13) * 5.4, i < 13 ? 11 : 65.6, T]), { tone: .8, eachId: false }), many(g(.5, 1, .1), each(16, i => [-13, 24 + i * 1.8, T, 0, 14, .5, 1]), { tone: .7, accent: 2, eachId: false }), b(5, 4, 5, -53, 62.6, T, { tone: .9 }), b(4, 3, 1.6, -40, 63.4, T, { tone: .75 }));
  const IC = [30, 38], chip = group(b(26, 26, 1.2, 0, -13, 0, { tone: .35, accent: 3 }), b(21, 21, 1, 0, -10.5, 1.2, { tone: .92 }), b(14, 1, .06, -1, 2, 2.2, { tone: .5 }), b(10, 1, .06, -3, -1, 2.2, { tone: .5 }));
  const four = xs.flatMap(i => xs.map(j => [i * 28, j * 20]));
  const holes = four.map(([x, y]) => each(20, i => [x + 2.4 * Math.cos(i * P / 10), y + 2.4 * Math.sin(i * P / 10)]));
  const sink = group(at(extrude(rect(-37, -26, 37, 26), 2.2, { tone: .7 }, holes), 0, 0, 1.1), many(g(74, .9, 7.6), each(8, i => [0, (i - 3.5) * 4.1 - .45, 2.2]), { tone: .9 }), many(g(44, .9, 7.6), xs.flatMap(s => [0, 1].map(i => [0, s * (18.6 + i * 4.1) - .45, 2.2])), { tone: .9 }));
  const pins = group(four.map(([x, y]) => group(at(pin(1.1, 1.1, 9.4, { tone: .85 }, 14), x, y, 0), at(turn(helix(2.6, 1.5, 3, .35, { tone: .55 }), P / 2), x, y, 5.6), at(pin(3.4, 3.4, 1.6, { tone: .8, accent: 2 }), x, y, 9.4))));
  const cage = y => group(at(turn(extrude(rect(-9.4, 0, 9.4, 10), 60, { tone: .82 }, [rect(-8.8, .7, 8.8, 9.3)]), 0, P / 2), 0, 0, 0), b(1, 8.6, 17.6, 29.4, .7, -8.8, { tone: .1 }));
  const cages = group(PY.map(y => group(at(group(turn(cage(0), P / 2)), -47, y + 9.4, 0), many(g(34, .9, 4.4), each(8, i => [-42, y + 1.6 + i * 2.1, 10]), { tone: .92 }), b(38, 17.4, .8, -42, y + .7, 9.9, { tone: .6, accent: 1 }))));
  const plate = turn(at(extrude([[-4, -7], [15.6, -7], [15.6, 73], [-4, 73]], 1, { tone: .78 }, [...PY.map(y => rect(1.4, y - .4, 12.2, y + 19.2)), ...each(8, i => rect(1.6 + (i % 4) * 3, 61 + (i >> 2) * 4, 3.8 + (i % 4) * 3, 64 + (i >> 2) * 4)), ...each(12, i => rect(1.6 + (i % 4) * 3, 1 + (i >> 2) * 4.4, 3.8 + (i % 4) * 3, 4 + (i >> 2) * 4.4))]), 0, 0, 0), 0, -P / 2);
  const bracket = group(plate, b(12, 1, 19.6, -5.5, 73, -4, { tone: .78 }), many(g(.5, 1.6, 1.6), [[-.6, 58.4, 3], [-.6, 58.4, 8]], { kind: KIND.signal, tone: .8 }), xs.map((s, i) => b(6, 5, 1, 3, i ? 60 : 9.6, 1.6, { tone: .7 })));
  const optic = tab => group(b(66, 18.2, 8.4, 33, .1, .8, { tone: .72 }), b(10, 18.6, 9.4, -5, -.1, .3, { tone: .85 }), b(.4, 12, 5, -10.1, 3.2, 2.4, { tone: .06 }), xs.map(s => b(24, 1.5, 1.4, -21, 9.2 - .75 + s * 8, 8, { tone: .5, accent: tab })), b(10, 17.5, 1.4, -38, .45, 8, { tone: .5, accent: tab }));
  const power = group(many(g(6.4, 6.4, 4), [[-9, 14, 0], [-9, 52, 0]], { tone: .5 }), many(g(4, 4, 1), [[-9, 22, 0], [-9, 46.5, 0]], { tone: .12 }), many(at(pin(1.9, 1.9, 5, { tone: .85 })).children[0].geometry.clone().rotateX(P / 2), [[-9, 61.5, 0]], { tone: .85 }));
  const flash = group(b(6, 5, 1.6, 0, 0, 0, { tone: .14 }), many(g(.5, 1, .5), each(8, i => [-1.9 + (i & 3) * 1.27, i < 4 ? -1 : 5, 0]), { tone: .9, eachId: false }), b(3, .5, .05, 0, 2.4, 1.6, { tone: .7 }));
  const slot = group(b(92, 4, 9, 15, -5.4, -3.7, { tone: .16 }), b(92, 6, 3.6, 15, -1.4, -3.7, { tone: .16 }), b(92, 6, 3.6, 15, -1.4, 1.7, { tone: .16 }), b(1.6, 6, 1.8, -15.7, -1.4, -.1, { tone: .16 }), b(6, 9, 5, 63.6, -5.4, -1.7, { tone: .6, accent: 1 }), b(128, 2, 44, 6, -7.4, -21, { tone: .28, accent: 3 }), many(g(3, 1.6, 3), each(10, i => [-40 + i * 10, -5.4, 10]), { tone: .8, eachId: false }));
  const p = (name, note, node, pos, ...go) => part(name, note, turn(at(node, ...pos), 0, P / 2), [0, 0, 0], ...go); // turned: x of the drawing is -z, z is +x
  return assembly({ id: 'nic', name: 'Network card', dims: [.0229, .0689, .142], parts: [
    p('Spring pins', 'Four pins with springs press the heat sink onto the chip.', pins, [...IC, T], [140, 0, 0]),
    p('Heat sink', 'Fins of metal give the heat of the controller to the air of the server fans.', sink, [...IC, T + 2.3], [102, 0, 0]),
    p('Network controller', 'A processor for packets: it sorts, checks and encrypts them before the server sees them.', chip, [...IC, T], [48, 0, 0]),
    p('Power supply', 'Coils and switches make the low voltages of the chip from the 12 volts of the slot.', power, [0, 0, T], [34, 0, 0]),
    p('Firmware chip', 'Keeps the program of the card when the power is off.', flash, [-24, 60, T], [14, 0, 0]),
    p('Port cages', 'Two metal cages guide the modules to their contacts. Fins on top cool them.', cages, [0, 0, T], [58, 0, 0]),
    p('Optical modules', 'Turn electric signals into light and back. Each one takes two or more fibers.', group(at(optic(1), 0, PY[0], 0), at(optic(2), 0, PY[1], 0)), [-78, 0, T], [0, 0, 128]),
    p('Bracket', 'Closes the opening in the rear of the server and carries the pull of the cables.', bracket, [-72, 0, T], [0, 0, 42]),
    p('Circuit board', 'Carries all parts. Its gold edge goes into the slot.', board, [0, 0, 0]),
    p('Slot', 'A PCI Express slot with 16 lanes on the main board of the server.', slot, [0, 0, 0], [0, -48, 0]),
  ] });
};
