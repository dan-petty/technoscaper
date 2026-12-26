// An accelerator module of the open OAM form, in millimeters: a board of 165 by 102 with two connectors below. x: length. The chip package follows a common layout with one large chip and six memory stacks; the dies are drawn a little thicker than they are.
import { rect, disc, plan } from './plan.js';
export const meta = {
  id: 'accelerator', name: 'AI accelerator module', tier: '2020s',
  caption: 'A module with one large chip for artificial intelligence and its fast memory. Eight of them often share one server.',
  source: ['https://www.opencompute.org/documents/ocp-accelerator-module-design-specification-v1p0-3-pdf/', 'https://en.wikipedia.org/wiki/High_Bandwidth_Memory', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
  view: { height: .57, radius: .55, target: [-.085, .125, .02] },
};
export default k => {
  const { group, at, box, cyl, many, slab, bar, tube, helix, assembly } = k, { flat, part } = plan(k), L = 165, W = 102, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d), four = xs.flatMap(i => xs.map(j => [i * 75, j * 44])), holes = r => four.map(([x, z]) => disc(x, z, r, 20));
  const notch = rect(L, W, 3);
  const sink = group(flat(notch, 4, { tone: .7 }, holes(5.6)), many(g(L, 72, 1), each(18, i => [0, 4, (i - 8.5) * 4.3]), { tone: .88 }), many(g(128, 72, 1), xs.flatMap(s => [0, 1, 2].map(i => [0, 4, s * (40.9 + i * 4.3)])), { tone: .88 }), b(96, 1.6, 34, 0, 76, 0, { tone: .55 }), tube([[-32, 77.6, 0], [-32, 90, 0], [-29, 95, 0], [-22, 96, 0], [22, 96, 0], [29, 95, 0], [32, 90, 0], [32, 77.6, 0]], 2.6, { tone: .5, accent: 1 }, 60, 10), xs.map(i => at(cyl(5, 5, 7, { tone: .35 }, 20), i * 32, 77.6, 0)));
  const screw = group(cyl(1.7, 1.7, 14, { tone: .6 }, 12), at(cyl(3, 3, 56, { tone: .8 }, 18), 0, 14, 0), at(helix(4, 2.6, 6, .55, { tone: .5 }), 0, 24.6, 0), at(cyl(4.6, 4.6, 22, { tone: .92 }, 24), 0, 66, 0), b(6, .3, 1, 0, 88, 0, { tone: .05 }), b(1, .3, 6, 0, 88, 0, { tone: .05 }));
  const vapor = group(flat(rect(128, 92, 5), 3, { tone: .6, accent: 2 }), at(slab(118, .8, 82, 4, { tone: .7, accent: 2 }), 0, 3, 0), at(k.turn(cyl(1.4, 1.4, 6, { tone: .5, accent: 2 }, 12), 0, 0, Math.PI / 2), 68, 1.6, 30));
  const stiff = flat(notch, 3.6, { tone: .62 }, [rect(136, 76, 4), ...holes(3.4)]);
  const hbm = group(b(11, .5, 10.4, 0, 0, 0, { tone: .3 }), many(g(10.2, .3, 9.6), each(4, i => [0, .5 + i * .42, 0]), { tone: .75, accent: 1 }), many(g(10.2, .12, 9.6), each(3, i => [0, .8 + i * .42, 0]), { tone: .1, eachId: false }));
  const gpu = group(slab(26, 2, 33, .4, { tone: .9 }), many(g(5, .06, 6.6), each(16, i => [(i % 4 - 1.5) * 6, 2, ((i >> 2) - 1.5) * 7.8]), { tone: .7 }));
  const inter = group(b(52, .8, 36, 0, 0, 0, { tone: .35, accent: 1 }), many(g(8, .05, .35), xs.flatMap(s => each(30, i => [s * 14, .8, (i - 14.5) * 1.1])), { tone: .95, eachId: false }));
  const sub = group(flat(rect(66, 62, 1.5), 1.8, { tone: .4, accent: 3 }), many(g(1.5, .7, 1), xs.flatMap(j => each(16, i => [(i - 7.5) * 3.6, 1.8, j * 26])), { tone: .8, eachId: false }), flat([[-33, 27], [-29, 31], [-33, 31]].map(([x, z]) => [x + 1, z - 1]), 1.86, { tone: .9, accent: 2 }));
  const power = group(xs.map(s => group(many(g(7, 3.6, 7), each(16, i => [s * (42 + (i >> 3) * 16), 0, (i % 8 - 3.5) * 8.6]), { tone: .45 }), many(g(5, 1.2, 5), each(16, i => [s * (50 + (i >> 3) * 14), 0, (i % 8 - 3.5) * 8.6]), { tone: .12 }))));
  const board = group(flat(notch, 2.4, { tone: .3, accent: 3 }, holes(2.6)), four.map(([x, z]) => at(k.washer(4.6, 2.6, .12, { tone: .85, accent: 2 }, 24), x, 2.4, z)), many(cyl(.7, .7, .12, {}, 8), each(18 * 17, i => [(i % 18 - 8.5) * 3.4, 2.4, ((i / 18 | 0) - 8) * 3.4]), { tone: .8, accent: 2, eachId: false }), many(g(3, 1.2, 2), each(16, i => [(i - 7.5) * 8, 2.4, i % 2 ? 42 : -42]), { tone: .75, eachId: false }));
  const plug = up => group(b(18, 1.6, 64, 0, 0, 0, { tone: .14 }), xs.map(i => b(1, 1, 64, i * 8.5, up ? 1.6 : -1, 0, { tone: .14 })), many(g(11, .7, .7), each(30, i => [0, up ? 1.6 : -.7, (i - 14.5) * 2]), { tone: .85, accent: 2, eachId: false }));
  const under = flat(notch, 4.8, { tone: .55 }, [...xs.map(i => rect(22, 68, 2, i * 51, 0)), rect(58, 52, 3), ...holes(3.4)]);
  const base = group(flat(rect(196, 126, 1), 3, { tone: .25, accent: 3 }, holes(2.4)), xs.map(i => at(plug(true), i * 51, 3, 0)), many(g(150, .1, .8), each(8, i => [0, 3, 54 + i * 1.1 - 2]), { tone: .7, accent: 2, eachId: false }), many(g(6, 5, 6), each(6, i => [92 - 0, 3, (i - 2.5) * 17]), { tone: .6 }));
  const p = [ // the board stays; the cooler leaves upwards and to the side
    part('Long screws', 'Four screws with springs press the cooler, the module and the main board together.', group(four.map(([x, z]) => at(screw.clone(true), x, 0, z))), [0, -7, 0], [0, 212, 0], [-205, 212, 0]),
    part('Heat sink', 'Tall fins give the heat to the air. The handle carries the weight of the module.', sink, [0, 11.6, 0], [0, 140, 0], [-205, 140, 0]),
    part('Vapor chamber', 'A flat, closed copper box with a little water. It spreads the heat of the small chip.', vapor, [0, 7.8, 0], [0, 112, 0], [-205, 112, 0]),
    part('Top frame', 'A stiff metal frame keeps the board flat under the pressure of the screws.', stiff, [0, 2.4, 0], [0, 90, 0], [-205, 90, 0]),
    part('Graphics chip', 'Thousands of small units multiply and add numbers at the same time.', gpu, [0, 5, 0], [0, 126, 0]),
    part('Memory stacks', 'Each block is a pile of memory chips that stand next to the graphics chip.', group(xs.flatMap(i => [-1, 0, 1].map(j => at(hbm.clone(true), i * 19.4, 0, j * 11.2)))), [0, 5, 0], [0, 90, 0]),
    part('Interposer', 'A thin plate of silicon with very fine wires between the chip and its memory.', inter, [0, 4.2, 0], [0, 66, 0]),
    part('Package board', 'Spreads the fine contacts of the silicon to the wider contacts of the board.', sub, [0, 2.4, 0], [0, 40, 0]),
    part('Power stages', 'Many small converters in parallel make the low voltage and the high current of the chip.', power, [0, 2.4, 0], [0, 18, 0]),
    part('Module board', 'Carries the package, the converters and the connectors.', board, [0, 0, 0]),
    part('Connectors', 'Two dense connectors bring power and data. No cable is necessary.', group(xs.map(i => at(plug(false), i * 51, 0, 0))), [0, -1.6, 0], [0, -30, 0]),
    part('Bottom frame', 'Protects the lower side and sets the distance to the main board.', under, [0, -4.8, 0], [0, -60, 0]),
    part('Baseboard', 'A piece of the large board of the server. Eight modules can stand on it.', base, [0, -7.8, 0], [0, -96, 0]),
  ];
  return assembly({ id: 'accelerator', name: 'AI accelerator module', dims: [.165, .108, .102], parts: p });
};
