// The battery pack of an electric car, in millimeters: 1820 long, 1450 wide and 140 high, with 12 modules of 24 pouch cells, as in a large family car. x: length, with the electronics at the rear end (+x). The places inside the pack are typical.
import { rect, plan } from './plan.js';
export const meta = {
  id: 'battery', name: 'Battery pack', tier: '2020s',
  caption: 'The battery of an electric car lies flat under the floor. This one is 1.8 meters long and weighs about 500 kilograms.',
  source: ['https://emobilityplus.com/2021/05/11/long-range-and-rapid-charging-the-battery-system-is-at-the-heart-of-the-volkswagen-id-3-id-4-and-id-4-gtx/', 'https://evkx.net/technology/battery/batterypack/', 'https://evkx.net/technology/battery/thermalmanagement/'],
  view: { height: 3.8, radius: 3.6, target: [-.4, .36, .4] },
};
export default k => {
  const { T, group, at, box, cyl, many, slab, turn, tube, assembly } = k, { flat, part } = plan(k), L = 1820, W = 1450, P = Math.PI, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d);
  const RX = 238, rx = i => -712 + i * RX, MZ = 338, REAR = 715; // the 6 rows of modules, the middle of each column, and the middle of the bay for the electronics
  const rim = (w, d, r) => rect(w, d, r, 0, 0, 5), bolts = (y, h, hint) => many(cyl(9, 9, h, {}, 10), [...each(12, i => -800 + i * 145.5).flatMap(x => xs.map(s => [x, y, s * 698])), ...each(8, i => -560 + i * 160).flatMap(z => xs.map(s => [s * 883, y, z]))], hint);
  const lid = group(flat(rim(L, W, 60), 6, { tone: .8 }), at(slab(1420, 14, 1290, 40, { tone: .84 }), -130, 6, 0), at(slab(240, 24, 1100, 30, { tone: .74 }), REAR, 6, 0), many(g(150, 6, 540), each(6, i => rx(i)).flatMap(x => xs.map(s => [x, 20, s * 318])), { tone: .92 }), bolts(6, 5, { tone: .3, eachId: false }));
  const tray = group(flat(rim(L, W, 60), 6, { tone: .5 }), at(flat(rim(L, W, 60), 102, { tone: .68 }, [rim(L - 110, W - 110, 30)]), 0, 6, 0), b(1440, 74, 60, -120, 6, 0, { tone: .74 }), many(g(12, 74, 630), each(7, i => rx(0) + (i - .5) * RX).slice(1).flatMap(x => xs.map(s => [x, 6, s * 345])), { tone: .74 }), xs.map(s => b(1500, 34, 26, 0, 40, s * (W / 2 + 13), { tone: .6 })), many(cyl(11, 11, 3, {}, 12), each(8, i => [-650 + i * 185, 74, 0]).flatMap(([x, y, z]) => xs.map(s => [x, y, s * (W / 2 + 13)])), { tone: .15, eachId: false }));
  const seat = each(12, i => [rx(i >> 1), xs[i & 1] * MZ]).filter((_, i) => i !== 11), modules = group(many(g(218, 84, 560), seat.map(([x, z]) => [x, 0, z]), { tone: .55 }), many(g(222, 88, 18), seat.flatMap(([x, z]) => xs.map(s => [x, 0, z + s * 289])), { tone: .85 }), many(g(150, 2, 470), seat.map(([x, z]) => [x, 84, z]), { tone: .7 }), many(g(6, 2, 440), seat.flatMap(([x, z]) => each(5, i => [x + (i - 2) * 28, 86, z])), { tone: .3, eachId: false }), many(g(30, 7, 34), seat.flatMap(([x, z]) => xs.map(s => [x + s * 64, 84, Math.sign(z) * 76])), { tone: .8, accent: 2 }));
  const cells = group(xs.map(s => b(30, 7, 34, s * 64, 84, 76 - MZ, { tone: .8, accent: 2 })), many(g(6.2, 78, 520), each(24, i => [(i - 11.5) * 8.9, 2, 0]), { tone: .9 }), many(g(5, 34, 26), each(24, i => [(i - 11.5) * 8.9, 24, (i % 2 ? 1 : -1) * 273]), { tone: .6, accent: 2 }), b(218, 2, 560, 0, 0, 0, { tone: .5 }), xs.map(s => b(218, 84, 6, 0, 0, s * 290, { tone: .85 })));
  const strap = (w, d, x, z) => b(w, 5, d, x, 0, z, { tone: .55, accent: 1 });
  const bars = group(xs.flatMap(s => [...each(5, i => strap(146, 38, rx(i) + RX / 2, s * 76)), strap(196, 38, rx(5) + 145, s * 76)]), strap(38, 190, rx(0) - 64, 0));
  const can = group(cyl(38, 38, 62, { tone: .88 }, 32), at(cyl(30, 30, 6, { tone: .2 }, 32), 0, 62, 0), many(cyl(8, 8, 10, {}, 6), xs.map(s => [0, 68, s * 15]), { tone: .8, accent: 2 }));
  const contact = group(b(190, 14, 330, 0, 0, 0, { tone: .16 }), xs.map(s => at(can.clone(true), 25, 14, s * 95)), b(120, 6, 24, -40, 20, -45, { tone: .55, accent: 1 }), b(120, 6, 24, -40, 20, 45, { tone: .55, accent: 1 }), at(turn(cyl(14, 14, 90, { tone: .75, accent: 2 }, 20), 0, 0, -P / 2), -20, 28, 0), b(40, 46, 26, 62, 14, 0, { tone: .5 }));
  const fuse = group(b(120, 12, 130, 0, 0, 0, { tone: .16 }), b(60, 34, 60, 0, 12, 0, { tone: .88 }), at(cyl(16, 13, 22, { tone: .6, accent: 1 }, 24), 0, 46, 0), xs.map(s => b(24, 6, 34, 0, 12, s * 46, { tone: .75, accent: 2 })));
  const brain = group(b(190, 30, 230, 0, 0, 0, { tone: .72 }), many(g(150, 6, 8), each(7, i => [0, 30, (i - 3) * 26]), { tone: .85 }), many(g(16, 20, 56), [[-102, 6, -60], [-102, 6, 30]], { tone: .15 }), b(8, 1, 8, 80, 30, 100, { tone: .9, accent: 1 }));
  const watch = group([-560, -80, 320].map(x => group(b(170, 13, 52, x, 0, 0, { tone: .4, accent: 3 }), many(g(20, 6, 20), [-50, 0, 50].map(d => [x + d, 13, 0]), { tone: .1 }), many(g(20, 6, 8), xs.flatMap(s => [-50, 0, 50].map(d => [x + d, 13, s * 20])), { tone: .9, eachId: false }))));
  const socket = group(xs.map(s => group(at(turn(slab(110, 26, 56, 26, { tone: .55, accent: 1 }), 0, 0, -P / 2), 0, 0, s * 130))), at(turn(slab(56, 18, 34, 8, { tone: .15 }), 0, 0, -P / 2), 0, 0, 0));
  const turnZ = i => 560 - i * 160, cool = group(flat(rect(1500, 1300, 40, -110, 0), 5, { tone: .62, accent: 3 }), many(g(1360, 4, 74), each(8, i => [-110, 5, turnZ(i)]), { tone: .9 }), many(g(74, 4, 86), each(7, i => [-110 + (i % 2 ? -643 : 643), 5, turnZ(i) - 80]), { tone: .9 }), xs.map(s => group(b(200, 5, 70, 730, 0, s * 560, { tone: .62, accent: 3 }), at(turn(cyl(11, 11, 200, { tone: .75 }, 16), 0, 0, -P / 2), 690, 13, s * 560))));
  const guard = group(flat(rim(L, W, 60), 5, { tone: .42 }), many(g(1500, 2, 40), each(9, i => [0, 5, (i - 4) * 140]), { tone: .6 }), bolts(5, 2, { tone: .1, eachId: false }));
  return assembly({ id: 'battery', name: 'Battery pack', dims: [1.82, .14, 1.45], parts: [
    part('Lid', 'An aluminum cover with a seal keeps water and dirt out.', lid, [0, 108, 0], [0, 660, 0], [-1700, 660, 0]),
    part('Bus bars', 'Thick metal bars join the modules one after the other, so their voltages add up.', bars, [0, 97, 0], [0, 600, 0]),
    part('Battery modules', 'Eleven of the twelve closed blocks. Each one holds 24 cells and lies in its own compartment.', modules, [0, 6, 0], [0, 360, 0]),
    part('Battery cells', 'The last module, open: 24 flat cells in bags of foil.', cells, [rx(5), 6, MZ], [0, 360, 0], [0, 360, 860]),
    part('Cell monitors', 'Three circuit boards measure the voltage and the temperature of the modules.', watch, [0, 80, 0], [0, 200, 0]),
    part('Contactor box', 'Two large switches connect the battery to the car only when all is well.', contact, [REAR, 6, 0], [0, 300, 0], [850, 300, 0]),
    part('Crash fuse', 'A small explosive charge cuts the main line after a crash.', fuse, [REAR, 6, -330], [0, 300, 0], [850, 300, 0]),
    part('Battery computer', 'Watches all cells, balances them and tells the car how much power it may take.', brain, [REAR, 6, 340], [0, 300, 0], [850, 300, 0]),
    part('Car sockets', 'The cables to the drive and to the charging socket start here.', socket, [L / 2, 62, 0], [700, 0, 0]),
    part('Tray', 'A stiff frame of aluminum profiles. It is bolted to the body of the car.', tray, [0, 0, 0]),
    part('Cooling plate', 'Liquid flows through flat channels under the modules and takes the heat away.', cool, [0, -9, 0], [0, -480, 0]),
    part('Bottom cover', 'A strong plate protects the battery from stones and from the ground.', guard, [0, -16, 0], [0, -860, 0]),
  ] });
};
