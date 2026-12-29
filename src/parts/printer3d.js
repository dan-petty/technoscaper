// A 3D printer of the open Prusa i3 design, in millimetres. The frame is an upright sheet at z = 0. The bed moves along z, the print head along x, and both ends of its bar climb along y.
export const meta = {
  id: 'printer3d', name: '3D printer', tier: 'Interior',
  caption: 'It melts a plastic thread and draws an object with it, one thin layer on top of the other. The hot end also stands beside it, four times as large and cut open.',
  source: ['https://reprap.org/wiki/Prusa_i3', 'https://en.wikipedia.org/wiki/Prusa_i3', 'https://e3d-online.com/blogs/news/anatomy-of-a-hotend'],
  view: { target: [.1, .26, .03], height: .84, radius: .76 },
};
export default k => {
  const { KIND, group, at, turn, box, slab, cyl, tube, bar, many, extrude, washer, revolve, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0);
  const rodX = (x0, x1, y, z, r, hint) => at(alongX(cyl(r, r, x1 - x0, hint, 20)), x0, y, z), rodZ = (x, y, z0, z1, r, hint) => at(alongZ(cyl(r, r, z1 - z0, hint, 20)), x, y, z0), rodY = (x, z, y0, y1, r, hint) => at(cyl(r, r, y1 - y0, hint, 20), x, y0, z);
  const steel = { tone: .9 }, black = { tone: .15 }, made = { tone: .6, accent: 1 }, plastic = { tone: .65, accent: 2 }; // made: a part that such a printer has made
  const disc = (x, y, r, n = 28) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]);

  // The object: a vase. The tip of the nozzle stands on its rim.
  const LAYER = 4, N = 17, r = u => 27 + 13 * Math.sin(u * 4.7 + .5), DECK = 88, HIGH = DECK + N * LAYER, a = 1.0, TIP = [Math.cos(a) * (r(1) - 3), HIGH, 78], BED = TIP[2] - Math.sin(a) * (r(1) - 3), BAR = 226, RZ = 40, CX = TIP[0];
  const vase = group(...each(N, i => at(washer(r(i / (N - 1)), r(i / (N - 1)) - 6, LAYER - .8, i === N - 1 ? { kind: KIND.signal, tone: .5 } : plastic, 48), 0, i * LAYER, 0)), at(cyl(r(0) - 5, r(0) - 5, 3, plastic, 40), 0, 0, 0));

  // Frame: an upright sheet with a window, two beams for the bed, and feet.
  const sheet = [[-195, 0], [-140, 0], [-140, 48], [140, 48], [140, 0], [195, 0], [195, 368], [183, 380], [-183, 380], [-195, 368]];
  const frame = group(extrude(sheet, 6, { tone: .35 }, [[[-138, 104], [138, 104], [138, 318], [126, 330], [-126, 330], [-138, 318]], ...[[-176, 200], [176, 200], [-176, 340], [176, 340]].map(([x, y]) => disc(x, y, 5))]),
    ...xs.map(i => group(b(20, 30, 372, i * 112, 14, 0, { tone: .7 }), b(3, 4, 373, i * 122.2, 27, 0, black), ...xs.map(j => at(cyl(11, 13, 14, black, 24), i * 112, 0, j * 160)))), ...xs.map(j => b(250, 34, 8, 0, 14, j * 190, { tone: .35 })));

  // A stepper motor along +y: two black ends with a bright middle, a round boss and a shaft.
  const motor = (h = 38) => group(slab(42, 9, 42, 5, black, 2), at(slab(42, h - 18, 42, 8, steel, 2), 0, 9, 0), at(slab(42, 9, 42, 5, black, 2), 0, h - 9, 0), at(cyl(11, 11, 2, steel, 32), 0, h, 0), at(cyl(2.5, 2.5, 18, steel, 16), 0, h, 0), many(cyl(2, 2, .8, {}, 12), xs.flatMap(i => xs.map(j => [i * 15.5, h, j * 15.5])), { tone: .5 }), b(16, 6, 6, 0, 2, -23, { tone: .95 }));
  const pulley = group(cyl(8, 8, 1.5, steel, 28), at(cyl(5.5, 5.5, 7, { tone: .6 }, 20), 0, 1.5, 0), at(cyl(8, 8, 1.5, steel, 28), 0, 8.5, 0));

  // Bed: a carrier, the heater board, springy steel on top.
  const bed = group(b(190, 5, 150, 0, 0, 0, { tone: .4 }), many(cyl(3, 3, 6, {}, 14), [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => [i * 88, 5, j * 88])), steel), b(230, 2.4, 230, 0, 10, 0, { tone: .5, accent: 3 }), b(222, 1.6, 222, 0, 12.4, 0, { tone: .3 }), many(box(.8, .1, 210), each(11, i => [-100 + i * 20, 14, 0]), { tone: .5, eachId: false }), many(box(210, .1, .8), each(11, i => [0, 14, -100 + i * 20]), { tone: .5, eachId: false }), ...xs.flatMap(i => xs.map(j => rodZ(i * 85, -7, j * 50 - 14, j * 50 + 14, 8, black))), tube([[60, 6, -112], [80, 4, -150], [110, -10, -170]], 4, black, 24, 8));

  // Guide rods of all three directions, with their holders.
  const rods = group(...xs.map(i => rodZ(i * 85, 67, -186, 186, 4, steel)), ...xs.map(i => rodY(i * 150, 34, 42, 352, 4, steel)), ...[-20, 20].map(y => rodX(-172, 172, BAR + y, RZ, 4, steel)));
  const ends = group(...xs.map(i => group(b(50, 66, 34, i * 161, BAR - 33, 34, made), b(56, 10, 44, i * 164, 346, 24, made), b(56, 8, 44, i * 164, 42, 24, made), at(cyl(11, 11, 14, { tone: .75, accent: 3 }, 28), i * 170, BAR + 33, 34))));

  const screws = group(...xs.map(i => group(rodY(i * 170, 34, 54, 344, 4, { tone: .7, accent: 3 }), many(washer(4.6, 3.6, 1.6, {}, 20), each(70, j => [i * 170, 56 + j * 4.1, 34]), { tone: .9, accent: 3 }))));

  // Belts: a closed loop around two wheels, with teeth inside.
  const loop = (len, R = 7) => group(...xs.map(i => b(len, 1.4, 6, 0, i * R - .7, 0, black)), ...xs.map(i => at(turn(washer(R + .7, R - .7, 6, black, 32), Q, 0, 0), i * len / 2, 0, -3)), many(box(1, .9, 5.8), each(Math.floor(len / 6), i => xs.map(j => [-len / 2 + 3 + i * 6, j * (R - 1.2) - .45, 0])).flat(), { tone: .5, eachId: false }));
  const belts = group(at(loop(350), 0, BAR, RZ), at(turn(loop(326), 0, Q, 0), 0, 54, 0), at(alongZ(cyl(6, 6, 8, steel, 20)), 175, BAR, RZ - 4), rodX(-4, 4, 54, 163, 6, steel), b(24, 26, 14, 0, 42, 176, made));

  // Print head: a slide on two rods, the body with the drive wheels, and a fan.
  const fan = (w, d) => group(at(extrude([[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]], d, black, [disc(0, 0, w * .46)]), 0, 0, 0), at(alongZ(cyl(w * .16, w * .16, d * .8, { tone: .4 }, 20)), 0, 0, -d * .4), ...each(7, i => turn(b(w * .1, w * .3, 1.2, 0, w * .14, 0, { tone: .55 }), 0, 0, i * 2 * P / 7)));
  const head = group(b(58, 70, 20, 0, -35, -20, { tone: .3 }), ...[-20, 20].map(y => rodX(-24, 24, y, -38, 8, steel)), b(44, 46, 42, 0, -22, 11, made), b(40, 6, 38, 0, 24, 11, { tone: .4 }), at(cyl(5, 5, 7, steel, 20), 0, 30, 0), at(alongX(washer(15, 4, 5, { tone: .9 }, 40)), -29, 4, 11), many(alongX(box(1.8, 5, 1.8)).children[0].geometry.clone().rotateZ(-Q), each(24, i => [-27, 4 + 15.6 * Math.sin(i * P / 12), 11 + 15.6 * Math.cos(i * P / 12)]), { tone: .7, eachId: false }), at(alongX(cyl(5, 5, 9, { tone: .5 }, 18)), -31, 4, 11), at(fan(38, 11), 0, -2, 38));
  // Hot end, tip down on y = 0. open: the angle that is cut out.
  const hot = open => {
    const cut = { open, crease: .5 }, fins = each(11, i => { const y = 27 + i * 2.5; return [[4.6, y], [11, y], [11, y + 1.1], [4.6, y + 1.1]]; }).flat(), S = 56;
    return group(revolve([[.3, 0], [1.1, 0], [3, 3], [3, 4.6], [1.05, 4.6]], cut, { tone: .7, accent: 3 }, 40), at(open ? group(b(16, 11.5, 10, -3.5, 0, -6.2, { tone: .75 }), b(9.8, 11.5, 11.5, -6.6, 0, 3.6, { tone: .75 })) : b(16, 11.5, 22, -.5, 0, -2, { tone: .75 }), 0, 4.6, 0),
      revolve([[1.05, 4.6], [3, 4.6], [3, 17], [1.6, 17], [1.6, 20], [3, 20], [3, 27], [1.05, 27]], cut, { tone: .92 }, 40), revolve([[1.05, 27], ...fins, [4.6, 54], [8, 54], [8, S], [1.05, S]], cut, { tone: .6, accent: 1 }, 56),
      rodX(-9.2, 8, 8.4, -8, 3, { tone: .5 }), at(alongX(cyl(1.5, 1.5, 6, { tone: .95 }, 12)), -12, 13, -3));
  };
  const thread = group(at(cyl(.95, .95, 46, plastic, 20), 0, 18, 0), at(cyl(1.03, 1.03, 13.4, { kind: KIND.signal, tone: .5 }, 20), 0, 4.6, 0), at(cyl(.3, 1.03, 4.6, { kind: KIND.signal, tone: .5 }, 20), 0, 0, 0)); // solid above, soft below the narrow neck
  const small = group(hot(0), at(turn(fan(28, 9), 0, -Q, 0), -18, 40, 0), tube([[-13, 13, -3], [-20, 18, -8], [-20, 44, -20]], 1, black, 20, 6), tube([[8, 8.4, -8], [17, 12, -10], [17, 44, -20]], 1.2, { tone: .5, accent: 3 }, 20, 6));
  const large = group(hot(P * .6), thread); large.scale.setScalar(4);

  const spool = group(...xs.map(i => at(alongX(washer(100, 26, 3, { tone: .3 }, 72)), i * 31 - 1.5, 0, 0)), at(alongX(washer(82, 30, 58, plastic, 72)), -29, 0, 0), many(alongX(washer(82.6, 81, 1, {}, 72)).children[0].geometry.clone().rotateZ(-Q), each(15, i => [-28 + i * 4, 0, 0]), { tone: .45, accent: 2, eachId: false }), at(alongX(cyl(12, 12, 90, black, 28)), -45, 0, 0), ...xs.map(i => at(extrude([[-22, -100], [22, -100], [10, 8], [-10, 8]], 5, made), 0, 0, 0)).map((m, i) => at(turn(m, 0, Q, 0), (i * 2 - 1) * 42, 0, 0)));
  const feed = tube([[CX, BAR + 38, TIP[2]], [CX, BAR + 90, TIP[2] - 2], [14, 400, 84], [4, 478, 84]], 1.6, plastic, 60, 8);

  // Control board in its open box, the supply, the screen.
  const control = group(b(6, 124, 124, 0, 0, 0, made), ...[[124, 6, 0, 0], [124, 6, 0, 118]].map(([d, h, z, y]) => b(34, h, d, 17, y, z, made)), ...xs.map(j => b(34, 124, 6, 17, 0, j * 59, made)), b(2, 100, 100, 8, 12, 0, { tone: .45, accent: 2 }), b(4, 16, 16, 9, 66, 8, black), many(box(6, 9, 9), each(5, i => [9, 36, -36 + i * 18]), black), many(box(8, 5, 5), each(5, i => [9, 22, -36 + i * 18]), { tone: .8 }), many(box(8, 8, 14), [[9, 94, -30], [9, 94, -8], [9, 94, 28]], { tone: .85 }), many(box(4, 4, 4), each(8, i => [9, 82, -34 + i * 9]), { tone: .7 }));
  const supply = group(b(52, 190, 112, 0, 0, 0, { tone: .85 }), many(box(.6, 4, 12), each(48, i => [-26.2, 40 + Math.floor(i / 6) * 14, -40 + (i % 6) * 16]), black), many(box(40, 3, .6), each(9, i => [0, 60 + i * 12, 56.2]), black), b(30, 26, 1, 0, 14, 56, black), b(.8, 40, 60, 26.2, 90, 0, { tone: .95 }));
  const panel = group(turn(group(b(150, 60, 14, 0, 0, 0, made), b(92, 40, 1, -18, 11, 7, { kind: KIND.screen, tone: .2 }), at(alongZ(cyl(11, 12, 12, black, 32)), 52, 32, 7), b(2, 8, .6, 52, 34, 19, { tone: .95 })), -.45, 0, 0), b(150, 4, 40, 0, 0, -8, { tone: .3 }));

  const mm = o => { const g = k.pack(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  /** pos: the place of the part. c: its middle, from pos. */
  const part = (n, name, note, node, pos, c, explode, on, call) => ({ n, name, note, on, call, node: mm(group(at(node, ...c.map(q => -q)))), at: m3(pos.map((q, i) => q + c[i])), explode: explode && m3(explode) }), O = [0, 0, 0];
  const steps = 'Five motors that turn in small, exact steps: one for the head, one for the bed, two for the height and one for the thread.', guide = 'Smooth steel rods. The bed, the head and its bar slide on them.';
  const big = part(10, 'Hot end, cut open', 'Four times as large. The thread is hard at the top. In the narrow neck it gets soft, and the thread behind it pushes the melt out.', large, [400, 6, 40], [0, 120, 0], [120, 0, 40]);
  return assembly({ id: 'printer3d', name: '3D printer', dims: [.46, .58, .42], parts: [
    part(1, 'Frame', 'One stiff sheet of metal that holds everything at right angles.', frame, O, [0, 60, 0], undefined),
    part(2, 'Heated bed', 'A warm plate that moves to the front and to the back.', bed, [0, 74, BED], [0, 10, 0], [0, 0, 210]),
    part(3, 'Object', 'Half done. The bright ring is the layer that the printer draws now.', vase, [0, DECK, BED], [0, 34, 0], [0, 20, 210]),
    part(4, 'Stepper motors', steps, motor(), [170, 2, 34], [0, 20, 0], [60, 0, 40]),
    part(4, 'Stepper motors', steps, motor(), [-170, 2, 34], [0, 20, 0], [-60, 0, 40], undefined, false),
    part(4, 'Stepper motors', steps, group(alongZ(motor()), at(alongZ(pulley), 0, 0, 40)), [-175, BAR, RZ - 46], [0, 0, 20], [-120, 0, 0], undefined, false),
    part(4, 'Stepper motors', steps, group(alongX(motor()), at(alongX(pulley), 40, 0, 0)), [-46, 54, -163], [20, 0, 0], [0, 0, -120], undefined, false),
    part(5, 'Lead screws', 'Two long screws. When they turn, the bar with the head climbs a little.', screws, O, [170, 300, 34], [0, 130, 0]),
    part(6, 'Guide rods', guide, group(rods, ends), O, [150, 250, 34], [0, 0, 80]),
    part(7, 'Toothed belts', 'Rubber belts pull the head and the bed. Their teeth fit into small wheels on the motors.', belts, O, [100, BAR, RZ], [0, 0, 130]),
    part(8, 'Extruder', 'A motor with toothed wheels grips the thread and pushes it down.', group(head, at(alongX(motor(34)), 24, 4, 11)), [CX, BAR, TIP[2] - 11], [0, 0, 20], [0, 105, 240]),
    part(9, 'Hot end', 'Melts the plastic and lays it down as a thin line.', small, TIP, [0, 28, 0], [0, 50, 240]),
    big,
    part(11, 'Plastic thread', 'A long thread of plastic on a spool: the material for the object.', group(spool, at(feed, 0, -484, 0)), [0, 484, 0], [0, 0, 0], [0, 60, 0]),
    part(12, 'Control board', 'Reads the file with all the movements and gives the motors their steps.', control, [168, 120, -72], [20, 60, 0], [170, 70, -110]),
    part(13, 'Power supply', 'Makes low voltage for the heaters and the motors from the mains.', supply, [-166, 90, -66], [0, 90, 0], [-190, 0, -20]),
    part(14, 'Display and knob', 'You choose the file here. The computer can stay off during the print.', panel, [0, 2, 214], [0, 30, 0], [0, 0, 160]),
  ] });
};
