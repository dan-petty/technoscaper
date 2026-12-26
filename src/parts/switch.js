// A 1U data center switch with 32 ports of 400 Gbit/s, in millimeters: 436 wide, 645 deep and 43.8 high. x: width, front towards +z. The places of the fans, power supplies and front ports are those of common open switches; the inner layout is typical.
import { plan } from './plan.js';
export const meta = {
  id: 'switch', name: 'Network switch', tier: 'Interior',
  caption: 'A data center switch: 32 ports in a steel case 44 millimeters high pass on up to 12.8 terabits in each second.',
  source: ['https://www.ufispace.com/tw/files/1S/UfiSpace%20S9300-32D%20Hardware%20Installation%20Guide.pdf', 'https://escape-technology.de/images/products/Edgecore/DCS510/DCS510-AS9716-32D-Datasheet-R09.pdf', 'https://www.broadcom.com/products/ethernet-connectivity/switching/strataxgs/bcm56980-series'],
  view: { height: 1.1, radius: 1.2, target: [-.06, .155, -.06] },
};
export default k => {
  const { KIND, group, at, box, cyl, many, slab, extrude, assembly } = k, { flat, part } = plan(k), W = 436, D = 645, H = 43.8, F = D / 2, xs = [-1, 1], P = Math.PI;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d);
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ringOf = (x, y, r, n = 28) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]);
  const C0 = -180, PX = 20.6, px = i => C0 + PX * (i + .5), py = j => 9 + j * 14, CW = 16 * PX; // the 16 columns and 2 rows of ports
  const face = z => o => at(o, 0, 0, z);
  const vents = [...each(40, i => rect(C0 + 2 + i * 8.2, 36.5, C0 + 8 + i * 8.2, 40)), ...each(40, i => rect(C0 + 2 + i * 8.2, 2.6, C0 + 8 + i * 8.2, 5.6))];
  const bezel = face(F - 1)(extrude(rect(-W / 2, 0, W / 2, H - 1.2), 2, { tone: .28 }, [rect(C0, 7, C0 + CW, 35), rect(160, 7, 176, 20), rect(160, 23, 176, 36), rect(184, 7, 200, 17), rect(184, 21, 200, 31), ...vents]));
  const chassis = group(b(W, 1.2, D - 4, 0, 0, 0, { tone: .66 }), xs.map(i => b(1.4, H - 2.4, D - 4, i * (W / 2 - .7), 1.2, 0, { tone: .72 })), xs.map(i => b(1.2, 38, 300, i * 158, 1.2, -170, { tone: .62 })), bezel,
    b(18, 12.5, 14, 168, 7.2, F - 10, { tone: .12 }), b(18, 12.5, 14, 168, 23.2, F - 10, { tone: .12 }), b(17, 9.5, 14, 192, 7.2, F - 10, { tone: .5, accent: 2 }), b(17, 9.5, 14, 192, 21.2, F - 10, { tone: .5, accent: 2 }), many(at(k.turn(cyl(2, 2, 1.4, {}, 14), P / 2), 0, 0, 0).children[0].geometry.clone().rotateX(P / 2), each(4, i => [-201 + (i % 2) * 9, 14 + (i >> 1) * 9, F]), { kind: KIND.signal, tone: .7 }),
    xs.map(i => group(b(23, H - 2, 2.4, i * (W / 2 + 11.5), 0, F - 2.2, { tone: .8 }), b(3, H - 2, 60, i * (W / 2 + 1.5), 0, F - 33, { tone: .8 }), many(box(7, 5, .5), [[i * (W / 2 + 13), 7, F - 1], [i * (W / 2 + 13), 31, F - 1]], { tone: .05 }))), many(g(4, 4, 1.2), each(10, i => [xs[i & 1] * (W / 2 + .6), 20, 210 - (i >> 1) * 110, P / 2]), { tone: .3 }));
  const lid = group(b(W, 1.2, D - 4, 0, 0, 0, { tone: .78 }), many(cyl(2.6, 2.6, .7, {}, 14), each(14, i => [(i % 2 ? 1 : -1) * 208, 1.2, 300 - (i >> 1) * 100]), { tone: .35 }), b(130, .5, 70, -90, 1.2, -120, { tone: .95 }), many(g(100, .3, 5), each(4, i => [-90, 1.7, -97 - i * 14, 0, i % 2 ? .7 : 1, 1, 1]), { tone: .15, eachId: false }), xs.map(i => many(g(9, .4, 3), each(16, j => [i * 70 - 30 + (j % 8) * 13 - 15, 1.2, 280 - (j >> 3) * 9]), { tone: .1, eachId: false })));

  // Port cages: a metal block with two rows of 16 openings and cooling fins on top.
  const cages = group(at(extrude(rect(C0, 0, C0 + CW, 26), 74, { tone: .82 }, each(32, i => rect(px(i % 16) - 9.3, py(i >> 4) - 7.8, px(i % 16) + 9.3, py(i >> 4) + 2))), 0, 0, 37), b(CW, 26, 2, C0 + CW / 2, 0, -2, { tone: .1 }), many(g(.9, 5, 52), each(48, i => [C0 + 3.4 + i * CW / 48, 26, 36]), { tone: .9, eachId: false }));
  const optic = tab => group(b(18, 8.4, 78, 0, 0, -39, { tone: .74 }), b(18.6, 9, 9, 0, -.3, 4, { tone: .85 }), b(12, 5.4, .6, 0, 1.5, 8.6, { tone: .06 }), xs.map(i => b(1.6, 1.4, 26, i * 8, 6.6, 21, { tone: .5, accent: tab })), b(17.6, 1.4, 12, 0, 6.6, 38, { tone: .5, accent: tab }));
  const used = [[0, 1, 1], [1, 1, 1], [2, 1, 2], [4, 1, 1], [5, 1, 1], [8, 1, 2], [9, 1, 2], [12, 1, 1], [0, 0, 1], [3, 0, 1], [6, 0, 2], [7, 0, 1], [13, 0, 1]];
  const optics = group(used.map(([i, j, t]) => at(optic(t), px(i), py(j) - 7.1, 0)));

  // Main board: wide behind the ports, narrow between the power supplies.
  const board = group(flat([[-214, 318], [214, 318], [214, 10], [155, 10], [155, -205], [-155, -205], [-155, 10], [-214, 10]], 2.4, { tone: .32, accent: 3 }), many(g(1.1, .2, 1), each(48, i => i - 23.5).flatMap(i => [[i * 6.6 - 15, 2.4, 217, 0, 1, 1, 34]]), { tone: .75, accent: 2, eachId: false }), many(g(1.1, .2, 1), each(24, i => [(i - 11.5) * 3 - 15, 2.4, 188, 0, 1, 1, 24]), { tone: .75, accent: 2, eachId: false }), b(320, .2, 1.4, -15, 2.4, 200, { tone: .75, accent: 2 }),
    many(g(9, 6, 9), each(16, i => [(i % 2 ? 1 : -1) * (72 + (i >> 3) * 13) - 15, 2.4, 90 + ((i >> 1) % 4) * 16]), { tone: .5 }), many(cyl(4, 4, 9, {}, 16), each(12, i => [(i % 6) * 13 + 105, 2.4, 40 + (i / 6 | 0) * 14]), { tone: .85 }), b(24, 2, 24, 150, 2.4, 105, { tone: .12 }), b(18, 2, 18, -165, 2.4, 60, { tone: .12 }), many(g(34, 9, 9), each(6, i => [(i - 2.5) * 45, 2.4, -196]), { tone: .1 }), xs.map(i => b(44, 16, 14, i * 185, 2.4, 20, { tone: .1 })), many(g(5, 1.4, 3), each(24, i => [-190 + (i % 12) * 9, 2.4, 25 + (i / 12 | 0) * 9]), { tone: .8, eachId: false }));
  const chip = group(b(76, 3, 76, 0, 0, 0, { tone: .35, accent: 3 }), at(slab(62, 3.2, 62, 4, { tone: .92 }), 0, 3, 0), at(slab(48, .5, 48, 3, { tone: .8 }), 0, 6.2, 0), b(5, .3, 5, 33.5, 3, 33.5, { tone: .9, accent: 2 }));
  const sink = group(b(190, 5, 112, 0, 0, 0, { tone: .62, accent: 1 }), many(g(1.6, 22, 108), each(27, i => [(i - 13) * 6.9, 5, 0]), { tone: .9 }), many(cyl(4.5, 4.5, 9, {}, 16), xs.flatMap(i => xs.map(j => [i * 88, 5, j * 49])), { tone: .3 }));
  const cpu = group(b(125, 2, 95, 0, 0, 0, { tone: .38, accent: 3 }), b(100, 5, 12, 0, -5, -30, { tone: .1 }), b(62, 3, 62, -22, 2, 6, { tone: .7 }), many(g(1.6, 15, 60), each(10, i => [-22 + (i - 4.5) * 6.4, 5, 6]), { tone: .9 }), b(14, 14, 80, 42, 2, 2, { tone: .12 }), many(g(5, 18, 70), [[42, 4, 2]], { tone: .4, accent: 3 }));

  const blade = box(12.5, 1, 9).geometry.clone().translate(0, -.5, 0).rotateX(.65).translate(11.5, 0, 0), blades = k.mergeGeometries(each(7, i => blade.clone().rotateZ(i * 2 * P / 7))), hub = cyl(6.2, 6.2, 12, {}, 22).geometry.clone().rotateX(P / 2);
  const fan = group(at(extrude(rect(-21, 0, 21, 40), 96, { tone: .3 }, [ringOf(0, 20, 18.6)]), 0, 0, 0), many(blades, [[0, 20, 40], [0, 20, -6]], { tone: .85 }), many(hub, [[0, 20, 36], [0, 20, -12]], { tone: .6 }), b(3, 3, 80, 0, .4, 0, { tone: .3 }), b(12, 7, 8, 0, 0, 51, { tone: .1 }), b(34, 3, 3, 0, 18, -66, { tone: .5, accent: 1 }), xs.map(i => b(3, 3, 19, i * 15.5, 18, -56, { tone: .5, accent: 1 })));
  const fans = group(each(6, i => at(group(fan.clone(true)), (i - 2.5) * 45, 0, 0)));
  const psu = () => group(b(50, 39, 316, 0, 0, 0, { tone: .6 }), many(g(34, .5, 3), each(9, i => [0, 39, 130 - i * 8]), { tone: .08, eachId: false }), b(38, .5, 70, 0, 39, -30, { tone: .95 }), many(g(28, .3, 4), each(4, i => [0, 39.5, -12 - i * 12]), { tone: .15, eachId: false }), b(36, 2.4, 15, 0, 14, 165, { tone: .35, accent: 3 }), many(g(2.4, .4, 11), each(11, i => [(i - 5) * 3.1, 16.4, 166]), { tone: .85, accent: 2, eachId: false }), b(5, 26, 4, -12, 7, -180, { tone: .5, accent: 1 }), xs.map(i => b(5, 4, 20, -12, i > 0 ? 29 : 7, -169, { tone: .5, accent: 1 })));
  const one = (n, p, call) => ({ ...p, n, ...(call === false && { call }) });
  return assembly({ id: 'switch', name: 'Network switch', dims: [W / 1000, H / 1000, D / 1000], parts: [
    one(1, part('Lid', 'Closes the case, so that the air has only one way: from the ports to the fans.', lid, [0, H - 1.2, 0], [0, 340, 0], [-560, 340, 0])),
    one(2, part('Optical modules', 'Turn the electric signals of the switch into light for the fibers. A person can plug them in during operation.', optics, [0, 0 + 5, F], [0, 0, 190])),
    one(3, part('Port cages', 'Metal cages guide the modules to their contacts and keep radio noise inside.', cages, [0, 5.4, F - 76], [0, 330, 0])),
    one(4, part('Heat sink', 'Thin fins give the heat of the switch chip to the air.', sink, [-15, 11.9, 125], [0, 440, 0])),
    one(5, part('Switch chip', 'Reads the address of each packet and sends it to the right port.', chip, [-15, 5.4, 125], [0, 290, 0])),
    one(6, part('Control computer', 'A small computer that runs the operating system of the switch.', cpu, [-20, 10.4, -100], [0, 270, 0])),
    one(7, part('Main board', 'Carries the signals between the chip and the 32 ports.', board, [0, 3, 0], [0, 210, 0])),
    one(8, part('Fan modules', 'Six units pull air through the case. Each one can be changed during operation.', fans, [0, 1.4, -272], [0, 0, -250])),
    ...xs.map(i => one(9, part('Power supplies', 'Two units change the voltage of the building into 12 volts. One alone is enough.', psu(), [i * 187, 1.6, -160], [0, 0, -480]), i > 0 ? undefined : false)),
    one(10, part('Chassis', 'A steel tray, one rack unit high, with the front plate and the ears for the rack.', chassis, [0, 0, 0])),
  ] });
};
