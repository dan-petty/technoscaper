// A DDR5 server module (RDIMM) in its slot, in millimeters: 133.35 long and 31.25 high. x: length, front towards +z. The key of the edge is 1.425 beside the middle. Every second contact is drawn; the places of the small chips are typical.
import { plan } from './plan.js';
export const meta = {
  id: 'memory', name: 'Memory module', tier: '2020s',
  caption: 'A DDR5 module for a server: 40 memory chips on a board 13 centimeters long, with its own power supply.',
  source: ['https://www.aestechno.com/en/resources/pinouts/ddr5-dimm-so-dimm/', 'https://my.avnet.com/wcm/connect/69a0d62b-5651-4e24-acb5-304daa61a873/DDR5-Key-Module-Technical-Brief.pdf?MOD=AJPERES&attachment=false&id=1601388707554', 'https://en.wikipedia.org/wiki/DDR5_SDRAM'],
  view: { height: .185, radius: .19, target: [0, .006, 0] },
};
export default k => {
  const { group, at, box, many, extrude, cyl, assembly } = k, { part } = plan(k), L = 133.35, H = 31.25, T = 1.27, xs = [-1, 1], KEY = 1.425;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d);
  const cu = (x, y, r, a, c) => each(9, i => { const t = a + (c - a) * i / 8; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }), P = Math.PI, E = L / 2;
  const out = [[-E, .4], [-E + .4, 0], [KEY - .75, 0], [KEY - .75, 3.6], [KEY + .75, 3.6], [KEY + .75, 0], [E - .4, 0], [E, .4], [E, 8], ...cu(E, 10, 1.6, -P / 2, -1.5 * P), [E, H], [-E, H], [-E, 11.6], ...cu(-E, 10, 1.6, P / 2, -P / 2), [-E, 8]];
  const pads = z => many(g(1.1, 3, .08), each(74, i => -62.9 + i * 1.7).filter(x => Math.abs(x - KEY) > 1.6 && x < 64.5).map(x => [x, .5, z]), { tone: .8, accent: 2, eachId: false });
  const board = group(extrude(out, T, { tone: .32, accent: 3 }), pads(-T / 2 - .04), many(g(.9, .5, .3), xs.flatMap(s => each(26, i => [s * (12 + i * 2.05), 6.1, T / 2 + .15])), { tone: .85, eachId: false }), many(g(5, .7, .06), each(5, i => [0, 18.1 + i * .01, T / 2 + .03, 0, 1 - i * .2]), { tone: .6, eachId: false }));
  const chip = back => { const s = back ? -1 : 1; return group(b(9.2, 10.2, 1, 0, 0, 0, { tone: .16 }), b(6, .5, .05, 0, 6.6, s * .525, { tone: .7 }), b(4, .5, .05, -1, 4.8, s * .525, { tone: .7 }), at(cyl(.45, .45, .05, { tone: .6 }, 10).rotateX(P / 2), -3.6, 1.2, s * .5)); };
  const col = i => 15 + i * 10.6, rows = [7.4, 19], place = (cols, back) => group(xs.flatMap(s => cols.flatMap(i => rows.map(y => at(chip(back), s * col(i), y, 0)))));
  const reg = group(b(13.5, 8.6, 1, 0, 0, 0, { tone: .5 }), b(10.5, 5.6, .5, 0, 1.5, .75, { tone: .85 }));
  const power = group(b(5.4, 5.4, 1, 0, 0, 0, { tone: .3 }), b(3, .5, .05, 0, 2.4, .52, { tone: .8 }), many(g(4, 4, 2), [[-6.2, 1.6, .5], [6.2, 1.6, .5]], { tone: .6 }), many(g(1.6, 2.6, 1), each(4, i => [(i - 1.5) * 3.6, -3.4, 0]), { tone: .85, accent: 2 }));
  const hub = group(b(3, 3, .9, 0, 0, 0, { tone: .45, accent: 1 }), many(g(.3, .5, .1), each(8, i => [-1.05 + (i & 3) * .7, i < 4 ? -.5 : 3, -.35]), { tone: .9, eachId: false }));
  const sense = group(xs.map(s => b(1.9, 2.4, .8, s * 64.6, 0, 0, { tone: .5, accent: 1 })));
  const S = 72, slot = group(b(2 * S, 5, 7, 0, -5, 0, { tone: .16 }), xs.map(s => b(2 * S, 5.4, 2.6, 0, 0, s * 2.2, { tone: .2 })), b(1.2, 3.2, 1.8, KEY, 0, 0, { tone: .2 }), xs.flatMap(s => xs.map(j => b(8, 15, 2.2, s * (S + .6), 0, j * 2.4, { tone: .16 }))), xs.map(s => b(8, 5, 7, s * (S + .6), -5, 0, { tone: .16 })), many(g(.7, 3, .3), xs.flatMap(s => each(64, i => [-64 + i * 2.03, .6, s * 3.6])), { tone: .7, accent: 2, eachId: false }));
  const latch = s => extrude([[-1.6, -4], [2.8, -4], [2.6, 8], [4.4, 17], [7.4, 21], [6, 22.6], [1.6, 20.5], [-.6, 14], [-4.6, 11.2], [-4.6, 9], [-1.4, 8.4]].map(([x, y]) => [s * x, y]), 2.3, { tone: .75, accent: 1 });
  const Z = T / 2 + .5, two = (n, name, note, node, x, go, on) => xs.map(s => ({ ...part(name, note, node(s), [s * x, 4, 0], [s * go, 0, 0]), n, on, ...(s < 0 && { call: false }) }));
  const parts = [
    part('Memory chips', 'Each chip keeps billions of bits as tiny electric charges.', place([0, 1, 2, 3]), [0, 0, Z], [0, 0, 66]),
    part('Check chips', 'The same kind of chip, but for check bits. They let the server find and correct errors.', place([4]), [0, 0, Z], [0, 0, 92]),
    part('Register', 'Repeats the commands of the processor for all chips on the board.', reg, [0, 7.4, Z], [0, 0, 78]),
    part('Power chip', 'Changes 12 volts from the slot into the low voltages of the memory chips.', power, [0, 23.6, Z], [0, 0, 34]),
    part('Module hub', 'Tells the computer what this module is and passes on messages to the small chips.', hub, [6.6, 17.2, T / 2 + .45], [0, 0, 44]),
    part('Heat sensors', 'Two small chips measure the temperature near both ends of the board.', sense, [0, 17.2, T / 2 + .4], [0, 0, 34]),
    part('Rear chips', 'The rear side carries as many memory chips as the front side.', place([0, 1, 2, 3, 4], true), [0, 0, -Z], [0, 0, -66]),
    part('Circuit board', 'Connects all chips with the contacts at the lower edge.', board, [0, 0, 0]),
    part('Gold contacts', 'The edge has 288 contacts, 144 on each side. Gold does not rust.', pads(0), [0, 0, T / 2 + .04], [0, 0, 14]),
    part('Slot', 'The socket on the main board of the server.', slot, [0, -.02, 0], [0, -34, 0]),
  ];
  return assembly({ id: 'memory', name: 'Memory module', dims: [.13335, .03125, .0045], parts: [...parts, ...two(11, 'Latches', 'A lever at each end holds the module. Push both down and the module comes out.', latch, 71.6, 15, 'Slot')] });
};
