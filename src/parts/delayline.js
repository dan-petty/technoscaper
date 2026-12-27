// A main memory tank of the UNIVAC I (1951) in millimeters, on a stand, with one recirculation chassis of the bay beside it. The axis lies along x; the end that looked to the bay is at +x.
// Published in the UNIVAC I maintenance manual, 1-75 to 1-102 and figures 1-18 to 1-22: inner tank 22 3/4 inches long and 3 3/4 inches wide, outer shell 35 by 8 1/2 inches, 18 channels, 18 chassis around the shell.
// The Computer History Museum gives 19 x 36 x 19 inches with the chassis on. Not published, so taken in proportion from the figures and the museum's photographs: the pattern of 6 and 12 crystals around the middle port, the chassis with their tubes, the bellows and the recirculation chassis.
// The stand is like the one in the museum. In the computer the tank hung on the back of a bay, and the recirculation chassis stood in that bay.
import { arc, disc, plan } from './plan.js';
export const meta = {
  id: 'delayline', name: 'Mercury delay line', tier: '1950s',
  caption: 'A memory tank of the UNIVAC I of 1951. It kept 18 trains of pulses moving as sound through mercury, and tubes sent them around again and again.',
  source: ['https://bitsavers.org/pdf/univac/univac1/UNIVAC1_Maintenance_Manual_Jan58.pdf', 'https://www.computerhistory.org/revolution/early-computer-companies/5/100/1474'],
  view: { height: 1.95, radius: 2.1, target: [.2, .72, -.2] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, revolve, many, tube, bar, helix, extrude, assembly } = k, { part } = plan(k), P = Math.PI;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), ax = (o, x = 0, y = 0, z = 0) => at(turn(o, 0, 0, -P / 2), x, y, z); // ax: a round body along x
  const round = o => Array.from({ length: 18 }, (_, i) => turn(o.clone(), i * P / 9)), dark = { tone: .1 }, steel = { tone: .85 }, bright = { tone: .97 }, sig = { kind: KIND.signal, tone: .6, accent: 1 };
  const cut = (outline, open, hint, seg = 72, mid = -P / 4) => ax(revolve(outline, { open, start: mid - open / 2 }, hint, seg)); // open towards the viewer
  const pit = 18.2, spots = [...Array.from({ length: 6 }, (_, i) => [pit, i * P / 3]), ...Array.from({ length: 12 }, (_, i) => [i % 2 ? pit * 1.732 : pit * 2, i * P / 6])].map(([r, a]) => [r * Math.sin(a), r * Math.cos(a)]); // 18 channels around a middle port, as y and z
  const L0 = -190, L1 = 388, Y = 540; // the ends of the inner tank, and the height of the axis on the stand

  // One amplifier chassis, for the top of the shell: four shielded tubes, a glass tube, the plug-in delay and boards with resistors and capacitors.
  const X0 = -312, X1 = 325, R = 150, T = 184, W = 40, mid = (X0 + X1) / 2;
  const chassis = group(b(X1 - X0, 2.5, W, mid, T - 2.5, 0, bright), [-1, 1].map(s => b(X1 - X0, 28, 2, mid, T - 30, s * (W / 2 - 1), { tone: .9 })), b(330, 30, W - 6, -140, 151, 0, { tone: .7 }),
    many(cyl(10, 10, 36, {}, 20), [-217, -165, -110, -57].map(x => [x, T, 0]), { tone: .75 }), many(cyl(6, 6, 1, {}, 14), [-217, -165, -110, -57].map(x => [x, T + 36, 0]), dark), many(cyl(2, 2, 16, {}, 8), [-191, -138, -84].map(x => [x, T, 9]), { tone: .4 }),
    at(cyl(14, 14, 10, dark, 20), 22, T, 0), at(revolve([[0, 0], [12.5, 0], [13, 26], [9, 38], [0, 42]], { crease: .3 }, { kind: KIND.glass, tone: .9 }, 20), 22, T + 10, 0), at(cyl(6, 6, 30, { tone: .4 }, 14), 22, T + 10, 0),
    at(cyl(7, 7, 24, { tone: .75 }, 16), 43, T, -10), at(cyl(9, 9, 6, dark, 14), 62, T, 4), at(cyl(5, 5, 34, { tone: .8 }, 12), 62, T + 6, 4), many(cyl(8, 8, 3, {}, 14), [0, 8, 16].map(y => [62, T + 12 + y, 4]), { tone: .45 }),
    [-1, 1].map(s => b(222, 52, 1.8, 192, T, s * 15, dark)), many(cyl(5, 5, 24, {}, 10), Array.from({ length: 11 }, (_, i) => [90 + i * 19.5, T + 9, 7]), { tone: .62 }), many(cyl(3, 3, 15, {}, 8), Array.from({ length: 11 }, (_, i) => [99 + i * 19.5, T + 14, -8]), { tone: .85 }), many(cyl(2.6, 2.6, 15, {}, 8), Array.from({ length: 11 }, (_, i) => [90 + i * 19.5, T + 30, 18.4]), { tone: .75 }), many(box(2.4, 4, 3), Array.from({ length: 22 }, (_, i) => [87 + i * 10, T + 47, 16.4]), { tone: .95, eachId: false }),
    [X0 + 14, X1 - 10].map(x => at(group(cyl(7.5, 7.5, 57, { tone: .32 }, 14), at(cyl(4, 4, .6, { tone: .8 }, 10), 0, 57, 0)), x, T, 0)));

  // The shell: brackets for the chassis, contact boards, the flange at the bay end, the neon and terminals at the other end, and the two plugs.
  const bracket = group(b(12, R - 107, 30, X0 + 22, 107, 0, bright), b(24, 5, 34, X0 + 22, R - 5, 0, bright), b(12, R - 107, 30, X1 - 22, 107, 0, bright), b(24, 5, 34, X1 - 22, R - 5, 0, bright), b(120, 10, 13, 230, 107, 0, { tone: .25 }), many(box(3, 5, 9), Array.from({ length: 14 }, (_, i) => [176 + i * 8.3, 117, 0]), { tone: .9, eachId: false }),
    at(cyl(5, 5, 16, bright, 12), -214, 106, 0), at(cyl(5.5, 5.5, 14, { tone: .4 }, 12), 352, 106, 5), at(cyl(1.6, 1.6, 9, bright, 8), 352, 120, 5), b(14, 18, 16, 376, 106, 0, steel), at(cyl(4.5, 4.5, 8, dark, 10), 376, 124, 0));
  const plug = group(b(30, 40, 64, 0, 0, 0, dark), b(34, 5, 72, 0, 40, 0, steel), many(cyl(2, 2, 13, {}, 8), Array.from({ length: 21 }, (_, i) => [(i % 3 - 1) * 8, 45, (Math.floor(i / 3) - 3) * 8.6]), { tone: .95, eachId: false })), th = P / 9;
  const plugAt = a => turn(at(plug.clone(), 424, 176, 0), a), lead = a => turn(tube([[405, 107, 14], [418, 124, 22], [424, 146, 14], [424, 178, 0]], 6, { tone: .45 }, 24, 10), a);
  const shell = group(ax(washer(108, 104, 872, { tone: .8 }, 72), -428), ax(washer(113, 98, 10, bright, 72), 435), ax(washer(110, 107, 8, { tone: .6 }, 72), X0 - 8), ax(cyl(108, 108, 5, { tone: .72 }, 72), -434),
    b(10, 24, 78, -446, -60, 0, dark), many(box(6, 14, 12), [-27, -9, 9, 27].map(z => [-448, -55, z]), bright), at(turn(cyl(9, 9, 12, bright, 20), 0, 0, P / 2), -434, 34, 30), at(k.ball(7, { tone: .95, accent: 2 }, 16), -447, 34, 30), many(k.ball(4, {}, 10), Array.from({ length: 6 }, (_, i) => [-435, 98 * Math.sin(i * P / 3 + .4), 98 * Math.cos(i * P / 3 + .4)]), { tone: .4 }),
    tube([[-448, -40, 27], [-470, -10, 60], [-440, 60, 112], [-400, 88, 80], [-372, 107, 14]], 3.5, { tone: .35 }), at(cyl(9, 9, 12, dark, 16), -372, 104, 14), round(bracket), [1, 5].map(i => group(plugAt(i * 2 * th - th), lead(i * 2 * th - th))));

  // Insulation, drawn with a quarter cut away. The sheets lie over the coils.
  const wool = group(cut([[60, L0], [103, L0], [103, L1], [60, L1]], P * .55, { tone: .93 }), [-70, 100, 270].map(x => cut([[103, x], [103.8, x], [103.8, x + 12], [103, x + 12]], P * .55, { tone: .3 })), cut([[81, L1], [82.5, L1], [82.5, L1 + .6], [81, L1 + .6]], P * .55, { tone: .5 }));

  // Two heating coils: thick wire for the quick heating with alternating current, thin wire for the exact heating with direct current.
  const coil = ax(helix(52.4, 27, 20, 3.4, { tone: .3, accent: 2 }), L0 + 12), fine = at(turn(ax(helix(50.8, 27, 20, 1.8, { tone: .8 }), L0 + 18.8), P), 0, 0, 0);
  const heater = group(coil, fine, [[-160, 1], [-146, 1]].map(([x, z]) => tube([[x, 0, 52 * z], [x - 20, 8, 56], [L0 + 2, 14, 57]], 1.8, { tone: .3 })));

  // Inner tank with its flanges and six tie rods, cut open.
  const inner = group(cut([[45.2, L0], [47.6, L0], [47.6, L1], [45.2, L1]], P * .5, { tone: .8 }), Array.from({ length: 6 }, (_, i) => { const a = (i + .5) * P / 3; return ax(cyl(3.2, 3.2, L1 - L0, bright, 10), L0, 56 * Math.sin(a), 56 * Math.cos(a)); }));

  // Eighteen steel tubes in the mercury. The one in front is cut open: the pulses run as sound through the mercury in it.
  const front = 9, pulses = [], bits = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1]; bits.forEach((v, i) => v && pulses.push(L0 + 30 + i * 20.6)); const [fy, fz] = spots.reduce((a, s) => (s[0] + s[1] > a[0] + a[1] ? s : a));
  const pipes = group(ax(many(washer(7.8, 6.9, L1 - L0 - 8, {}, 20), spots.filter(s => s[0] !== fy || s[1] !== fz).map(([y, z]) => [-y, 4, z]), { tone: .9 }), L0), ax(many(cyl(6.9, 6.9, L1 - L0 - 10, {}, 16), spots.map(([y, z]) => [-y, 5, z]), { tone: .55 }), L0),
    at(cut([[6.9, L0 + 4], [7.8, L0 + 4], [7.8, L1 - 4], [6.9, L1 - 4]], P, { tone: .9 }, 32), 0, fy, fz), pulses.map(x => ax(cyl(7.3, 7.3, 9, sig, 20), x, fy, fz)));

  // An end plate with 18 crystals and a coaxial stub for each. s: 1 for the bay end, -1 for the other end. Local x = 0 is the end of the inner tank.
  const endPlate = s => { const X = x => s * x, on = (g, x, y, z) => at(turn(g, 0, 0, -s * P / 2), X(x), y, z);
    const near = spots.map(([y, z], i) => { const a = Math.atan2(z, y), n = i < 6 ? i * 3 + 1 : Math.round(a / (P / 9)); return [y, z, n]; }), used = new Set(near.slice(6).map(q => (q[2] + 18) % 18)), free = Array.from({ length: 18 }, (_, i) => i).filter(i => !used.has(i)); near.slice(0, 6).forEach(q => { free.sort((c, d) => { const e = n => Math.cos(n * P / 9 - Math.atan2(q[1], q[0])); return e(d) - e(c); }); q[2] = free.shift(); });
    return group(on(washer(62, 3, 14, { tone: .75 }, 60), 0, 0, 0), many(cyl(2.4, 2.4, 4, {}, 6).geometry.clone().rotateZ(-s * P / 2), Array.from({ length: 12 }, (_, i) => [X(14), 56 * Math.sin((i + .5) * P / 6), 56 * Math.cos((i + .5) * P / 6)]), dark),
      many(washer(7.6, 5.6, 6, {}, 20).geometry.clone().rotateZ(-s * P / 2), spots.map(([y, z]) => [X(14), y, z]), { tone: .5 }), many(cyl(5.6, 5.6, 5, {}, 20).geometry.clone().rotateZ(-s * P / 2), spots.map(([y, z]) => [X(14), y, z]), { tone: .98, accent: 1 }), many(cyl(1.4, 1.4, 5, {}, 8).geometry.clone().rotateZ(-s * P / 2), spots.map(([y, z]) => [X(18), y, z]), { tone: .3 }),
      near.map(([y, z, n]) => { const a = n * P / 9, c = Math.cos(a), d = Math.sin(a); return group(bar([X(21), y, z], [X(26), 60 * c, 60 * d], 1.1, { tone: .75 }), bar([X(26), 60 * c, 60 * d], [X(26), 97 * c, 97 * d], 5, { tone: .38 }, 14), bar([X(26), 64 * c, 64 * d], [X(26), 72 * c, 72 * d], 6, bright, 14)); }),
      s > 0 ? on(washer(98, 60, 3, { tone: .3 }, 72), 14, 0, 0) : on(washer(98, 60, 3, { tone: .3 }, 72), 33, 0, 0), s > 0 ? on(cyl(4, 4, 7, bright, 6), 14, 0, 0) : on(cyl(3.5, 3.5, 40, bright, 14), 10, 0, 0)); };

  // Expansion chamber, cut open: mercury presses on the bellows, which works two switches.
  const fold = Array.from({ length: 17 }, (_, i) => [i % 2 ? 36 : 43, 12 + i * 4.6]);
  const expand = group(cut([[4, 0], [52, 0], [52, 84], [60, 84], [60, 90], [49, 90], [49, 3], [4, 3]], P * .55, { tone: .8 }, 72, -.75 * P), ax(revolve([[0, 10], ...fold, [43, 90], [0, 90]], { crease: .95 }, { tone: .62 }, 48)), ax(cyl(60, 60, 6, { tone: .75 }, 60), 90), ax(cyl(10, 10, 12, bright, 24), 96), ax(helix(15, 3.4, 5, 1.3, { tone: .25 }), 95), many(cyl(2.6, 2.6, 4, {}, 6).geometry.clone().rotateZ(-P / 2), Array.from({ length: 8 }, (_, i) => [96, 53 * Math.sin(i * P / 4 + .3), 53 * Math.cos(i * P / 4 + .3)]), dark),
    [-1, 1].map(s => group(b(22, 34, 18, 114, -17, s * 24, dark), at(cyl(3, 3, 5, { tone: .9, accent: 2 }, 10), 114, 17, s * 24), b(3, 5, 26, 107, -2, s * 15, bright), many(box(5, 3, 5), [-9, 0, 9].map(y => [127, y, s * 24]), bright))));

  // Recirculation chassis: two channels, seven tubes each, the parts of the circuit on the board below, and the two wires of the loop.
  const N = 500, tubes = [-216, -184, -152, -116, -66, -34, -4, 24, 56, 90, 126, 158, 190, 220], glass = revolve([[0, 0], [11, 0], [11.4, 34], [7, 42], [0, 45]], { crease: .3 }, {}, 20);
  const net = Array.from({ length: 58 }, (_, i) => [-222 + (i % 20) * 23.3, 22 + Math.floor(i / 20) * 38, 7.5]);
  const again = group(b(N, 3, 66, 0, 142, 0, bright), [-1, 1].map(s => b(N + 40, 20, 3, 0, 133, s * 33, bright)), b(N - 10, 128, 3, 0, 14, 0, { tone: .72 }), b(N, 14, 46, 0, 0, 0, { tone: .45 }), [-1, 0, 1].map(s => b(9, 130, 50, s * (N / 2 - 5), 12, 0, { tone: .55 })), b(430, 62, 2, 0, 145, -26, { tone: .5 }), many(cyl(4, 4, 26, {}, 10), Array.from({ length: 16 }, (_, i) => [-202 + i * 27, 160, -20]), { tone: .8 }),
    many(cyl(12, 12, 15, {}, 20), tubes.map(x => [x, 145, 4]), dark), many(glass, tubes.map(x => [x, 160, 4]), { kind: KIND.glass, tone: .9 }), many(cyl(5.5, 5.5, 28, {}, 12), tubes.map(x => [x, 160, 4]), { tone: .4 }), many(cyl(4, 4, 15, {}, 10), net, { tone: .85 }), many(cyl(.9, .9, 30, {}, 6), net.map(([x, y, z]) => [x, y - 8, z]), { tone: .3, eachId: false }), many(cyl(6, 6, 26, {}, 12), [[-150, 90, 11], [-30, 40, 11], [60, 88, 11], [140, 46, 11]], { tone: .3 }), many(box(3, 5, 8), Array.from({ length: 40 }, (_, i) => [-234 + i * 12, 14, 6]), { tone: .97, eachId: false }),
    [-1, 1].map(s => group(at(cyl(6, 6, 90, { tone: .32 }, 14), s * (N / 2 + 12), 128, 0), at(cyl(4, 4, 22, bright, 10), s * (N / 2 + 12), 106, 0))), at(turn(cyl(5, 5, 12, bright, 12), P / 2), 214, 30, 1), at(turn(cyl(5, 5, 12, bright, 12), P / 2), 168, 30, 1));
  const chan = 5 * P / 9, C = Math.cos(chan), S = Math.sin(chan), RZ = 40, RY = 36, to = (x, r, off = 0) => [x, Y - RY + r * C - off * S, r * S - RZ + off * C]; // both wires end at the channel that lies in front, a little below the axis
  const loop = group(tube([to(376, 128), to(376, 142), [384, 330, 130], [372, 180, 118], [320, 66, 74], [250, 30, 44], [214, 30, 10]], 6, sig, 90, 12), tube([to(352, 126, -5), to(352, 140, -5), [350, 320, 128], [334, 190, 106], [286, 84, 60], [226, 38, 36], [168, 30, 10]], 4, sig, 90, 10));

  // Stand: two saddles of steel plate with feet, two rails, and the shelf for the recirculation chassis.
  const saddle = extrude([[-150, 0], [150, 0], [150, 20], [92, 60], [92, Y - 66], ...arc(0, Y, 114, -.62, -P + .62, 20), [-92, Y - 66], [-92, 60], [-150, 20]], 10, { tone: .14 }, [[[-56, 90], [56, 90], [56, 330], [0, 380], [-56, 330]]]);
  const stand = group([-396, 405].map(x => group(at(turn(saddle.clone(), 0, P / 2), x, 0, 0), b(60, 8, 320, x, 0, 0, { tone: .14 }), at(turn(extrude([...arc(0, 0, 113.6, -.62, -P + .62, 20), ...arc(0, 0, 109, -P + .62, -.62, 20)], 16, { tone: .5 }), 0, P / 2), x, Y, 0))), [-60, 124].map(z => b(801, 24, 12, 4.5, 12, z - 32, { tone: .2 })), b(560, 4, 210, 0, 32, 20, { tone: .3 }));

  const A = [0, Y, 0], ring = group(Array.from({ length: 18 }, (_, i) => i !== 2 && turn(chassis.clone(), i * P / 9))); // the chassis at 40 degrees comes out alone
  return assembly({ id: 'delayline', name: 'Mercury delay line', dims: [.9144, .7815, .4826], parts: [
    part('Amplifier chassis', 'Six tubes and a plug-in delay. It takes the weak pulses of one channel and makes them strong again.', turn(chassis, 2 * P / 9), A, [0, 250, 790]),
    part('Amplifier ring', 'The other 17 chassis stand like the spokes of a wheel. Each has two handles, so it can be pulled out alone.', ring, A, [0, 830, 0], [130, 830, -130]),
    part('Outer shell', 'Holds the chassis on brackets and joins their contacts to the plugs and wires at the bay end.', shell, A, [0, 250, 0]),
    part('Expansion chamber', 'Mercury grows when it gets warm. It presses on a bellows here, and the bellows works two switches for the heat.', group(turn(expand, 0, P, 0)), [L0 - 47, Y, 0], [-560, 250, 0]),
    part('Receiving crystals', 'Eighteen quartz crystals turn the sound back into small electric pulses.', endPlate(-1), [L0, Y, 0], [-420, 250, 0]),
    part('Insulation', 'Fills the space between the two tanks and keeps the heat in. Drawn cut open.', wool, A, [830, 250, 0]),
    part('Heating coils', 'Two coils around the inner tank. One heats it quickly, the other holds the exact temperature.', heater, A, [830, 250, 0], [830, 700, 0]),
    part('Inner tank', 'A stainless steel cylinder with one common column of mercury. Drawn cut open.', inner, A, [1500, 250, 0]),
    part('Mercury channels', 'Steel tubes in the mercury lead the sound of 18 channels past one another. In the open one you see the pulses on their way.', pipes, A, [1500, 250, 0], [1500, 700, 0]),
    part('Sending crystals', 'Eighteen quartz crystals shake in time with the electric pulses and make sound in the mercury.', endPlate(1), [L1, Y, 0], [1560, 250, 0]),
    part('Recirculation chassis', 'Gives the pulses their exact shape and time again and sends them back to the sending crystals. The two colored wires close the loop.', group(again, loop), [0, 36, RZ], [0, 0, 520]),
    part('Stand', 'Two steel saddles carry the tank, as in the museum. In the computer it hung on the back of a cabinet bay.', stand, [0, 0, 0]),
  ] });
};
