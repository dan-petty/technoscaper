// An Arduino Uno R3 in millimetres, with a lamp on two wires. u runs from the left edge of the board, v from the front edge. The USB socket and the power socket are at the left end (-x), the sockets for wires at the back and at the front.
export const meta = {
  id: 'arduino', name: 'Arduino Uno', tier: 'Interior',
  caption: 'A small board that runs one program again and again. This one makes a lamp blink.',
  source: ['https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf', 'https://en.wikipedia.org/wiki/Arduino_Uno'],
  view: { target: [.006, .017, -.002], height: .108, radius: .1 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, ball, tube, bar, many, extrude, washer, revolve, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), X = u => u - 34.3, Z = v => 26.7 - v, B = 5, TOP = B + 1.6, PITCH = 2.54, black = { tone: .12 }, tin = { tone: .88 }, gold = { tone: .75, accent: 3 };
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), disc = (x, y, r, n = 28) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0);

  // The board: its outline has a step at the right end. Bright rings in the holes, short lines of copper, small parts.
  const edge = [[0, 0], [64.5, 0], [66, 1.5], [66, 12.9], [68.6, 15.5], [68.6, 48.3], [66, 50.8], [66, 51.8], [64.5, 53.3], [0, 53.3]], holes = [[14, 2.5], [15.2, 50.8], [66, 7.6], [66, 35.6]];
  const dots = (list, w, h, d, hint) => many(box(w, h, d), list.map(([u, v, r = 0]) => [X(u), TOP, Z(v), r]), hint);
  const board = group(at(turn(extrude(edge.map(([u, v]) => [X(u), v - 26.7]), 1.6, { tone: .5, accent: 1 }, holes.map(([u, v]) => disc(X(u), v - 26.7, 1.6))), -Q, 0, 0), 0, B, 0), many(washer(2.6, 1.65, .12, {}, 32), holes.map(([u, v]) => [X(u), TOP, Z(v)]), gold), many(cyl(2.4, 2.8, B, {}, 20), holes.map(([u, v]) => [X(u), 0, Z(v)]), { tone: .75 }),
    many(box(.4, .06, 9), each(9, i => [X(33 + i * 2.6), TOP, Z(33 + (i % 3) * .8)]), { tone: .8, eachId: false }), many(box(9, .06, .4), each(6, i => [X(26 + (i % 2) * 2), TOP, Z(40 + i * 1.1)]), { tone: .8, eachId: false }),
    dots([[24, 28], [27, 28], [30, 28, Q], [44, 36, Q], [47, 36, Q], [50, 36, Q], [26, 45], [22, 45], [57, 31], [57, 34]], 1.8, .7, 1, { tone: .8 }), dots([[36, 41], [40, 41]], 4.6, 1.3, 3.6, black));

  // Sockets for wires: a black strip with square holes.
  const strip = n => group(b(n * PITCH, 8.5, 2.5, 0, 0, 0, black), many(box(1.5, .1, 1.5), each(n, i => [(i - (n - 1) / 2) * PITCH, 8.5, 0]), { tone: .02 }), many(box(1.7, .12, .25), each(n, i => [-1, 1].map(j => [(i - (n - 1) / 2) * PITCH, 8.5, j * .9])).flat(), { tone: .6, eachId: false }), many(box(.6, 3, .4), each(n, i => [(i - (n - 1) / 2) * PITCH, -3, 0]), tin));
  const back = group(at(strip(10), X(30.2), 0, 0), at(strip(8), X(53.3), 0, 0)), front = group(at(strip(8), X(36.8), 0, 0), at(strip(6), X(57.2), 0, 0));

  // The chip with 14 legs on each side, and the socket that it stands in.
  const legs = [-1, 1].flatMap(j => each(14, i => [(i - 6.5) * PITCH, 0, j * 3.9]));
  const seat = group(b(36, 3.6, 10, 0, 0, 0, { tone: .22 }), b(33, .1, 4, 0, 3.6, 0, { tone: .5 }), many(box(1.1, .14, 1.4), legs.map(([x, , z]) => [x, 3.6, z]), tin));
  const chip = group(at(extrude([[-17.6, -3.3], [17.6, -3.3], [17.6, 3.3], [-17.6, 3.3], ...each(9, i => { const a = Q - i * P / 8; return [-17.6 + 1.2 * Math.cos(a), 1.2 * Math.sin(a)]; })], 3.3, black), 0, 0, 0)); chip.children[0].geometry.rotateX(-Q); chip.children[0].position.set(0, 1.2, 0); chip.add(many(box(1.3, .3, 1), legs.map(([x, , z]) => [x, 2.4, z * .97]), tin), many(box(.55, 5, .28), legs.map(([x, , z]) => [x, -2.4, z * 1.08]), tin), b(14, .06, .8, 3, 4.5, -.9, { tone: .7 }), b(10, .06, .8, 1, 4.5, .9, { tone: .7 }));

  const usb = group(b(16.4, 10.8, 12.1, 0, 0, 0, tin), b(.2, 8, 8.6, -8.25, 1.4, 0, black), b(1, 3.2, 5.6, -8.2, 4, 0, { tone: .95 }), b(8, .2, 1.2, 0, 10.8, 0, { tone: .5 }));
  const helper = group(b(5.2, 1, 5.2, 0, 0, 0, black), many(box(.3, .3, .8), [-1, 1].flatMap(j => each(8, i => [(i - 3.5) * .62, .1, j * 2.9])), tin), many(box(.8, .3, .3), [-1, 1].flatMap(j => each(8, i => [j * 2.9, .1, (i - 3.5) * .62])), tin));
  const quartz = group(slab(10.6, 3.4, 4.4, 2.2, tin), b(5, .06, .7, 0, 3.4, 0, { tone: .4 }));
  const jack = group(b(13.4, 8, 9, 0, 0, 0, black), at(alongX(cyl(4.5, 4.5, 13.4, black, 36)), -6.7, 6.4, 0), at(alongX(washer(3.4, 2.9, .3, tin, 32)), -6.95, 6.4, 0), at(alongX(cyl(3, 3, .2, { tone: .02 }, 28)), -6.85, 6.4, 0), at(alongX(cyl(1, 1, .9, tin, 16)), -7.6, 6.4, 0));
  const can = group(b(6.8, .8, 6.8, 0, 0, 0, black), at(cyl(3.2, 3.2, 5.4, tin, 32), 0, .8, 0), at(turn(b(6.2, .06, 1.6, 0, 0, 2.2, black), 0, 0, 0), 0, 6.2, 0)), power = group(at(can, 0, 0, 0), at(can.clone(), 7.6, 0, 0), b(6.5, 1.7, 3.6, 16.2, 0, -.6, black), b(3, .8, 1.6, 16.2, 0, -3.2, tin), many(box(.7, .5, 1.6), [-2.3, 0, 2.3].map(x => [16.2 + x, 0, 2]), tin));
  const reset = group(b(6, 3.4, 6, 0, 0, 0, tin), at(cyl(1.7, 1.7, 1.5, { tone: .55, accent: 3 }, 24), 0, 3.4, 0));
  const lights = group(...[[0, 0], [0, -6], [0, -9.2]].map(([x, z], i) => group(b(2, .8, 1.2, x, 0, z, i ? { tone: .9 } : { kind: KIND.signal, tone: .5 }))), b(2, .8, 1.2, 28, 0, -5, { kind: KIND.signal, tone: .5 }));
  const pins = group(b(7.6, 2.5, 5, 0, 0, 0, black), many(box(.64, 8.4, .64), [-1, 0, 1].flatMap(i => [-1, 1].map(j => [i * PITCH, 0, j * PITCH / 2])), gold)); // six pins to load the chip directly

  // The lamp stands behind the board: a dome on a rim, two legs, a resistor in one of the wires.
  const lamp = group(at(revolve([[0, 0], [2.9, 0], [2.9, 1], [2.5, 1], [2.5, 6], ...each(9, i => [2.5 * Math.cos(i * Q / 8), 6 + 2.5 * Math.sin(i * Q / 8)])], {}, { kind: KIND.signal, tone: .5 }, 40), 0, 0, 0), bar([-1.27, 0, 0], [-1.27, -7, 0], .3, tin), bar([1.27, 0, 0], [1.27, -7, 0], .3, tin)); lamp.scale.setScalar(1.7);
  const LX = X(35), LY = 31, LZ = Z(50.8) - 14, pin = u => [X(u), TOP + 8.5, Z(50.8)], gnd = pin(27.9), d13 = pin(30.5), low = LY - 11.9, wires = group(tube([[gnd[0], gnd[1] - 1, gnd[2]], [gnd[0], gnd[1] + 7, gnd[2]], [gnd[0] - 1, low + 1, gnd[2] - 8], [LX - 2.16, low - 2, LZ], [LX - 2.16, low + 1, LZ]], .75, black, 48, 8), tube([[d13[0], d13[1] - 1, d13[2]], [d13[0] + 1, d13[1] + 5, d13[2]], [LX + 7, low - 2, LZ + 6], [LX + 7, low + 1, LZ], [LX + 2.16, low + 1, LZ]], .75, { tone: .6, accent: 2 }, 48, 8));

  const mm = o => { const g = k.pack(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  /** pos: the place of the part. c: its middle, from pos. */
  const part = (n, name, note, node, pos, c, explode, on, call) => ({ n, name, note, on, call, node: mm(group(at(node, ...c.map(q => -q)))), at: m3(pos.map((q, i) => q + c[i])), explode: explode && m3(explode) }), on = (u, v) => [X(u), TOP, Z(v)], main = 'Circuit board', row = 'Black sockets with a number at each hole. A wire goes in without solder.';
  return assembly({ id: 'arduino', name: 'Arduino Uno', dims: [.0686, .015, .0534], parts: [
    part(1, main, 'Carries all parts and connects them with lines of copper.', board, [0, 0, 0], [0, B, 0], undefined),
    part(2, 'Microcontroller', 'A whole small computer in one chip: processor, memory and program.', chip, [X(45.5), TOP + 3.6, Z(16.5)], [0, 2, 0], [0, 30, 0], 'Chip socket'),
    part(3, 'Chip socket', 'Holds the chip without solder, so you can change it.', seat, on(45.5, 16.5), [0, 1.8, 0], [0, 11, 0]),
    part(4, 'Pin sockets', row, back, on(0, 50.8), [X(41) - X(0), 4, 0], [0, 16, -12]),
    part(4, 'Pin sockets', row, front, on(0, 2.5), [X(46) - X(0), 4, 0], [0, 6, 20], undefined, false),
    part(5, 'USB socket', 'Brings the program from the computer, and power too.', usb, on(1.9, 38.1), [0, 5, 0], [-24, 0, 0]),
    part(6, 'USB chip', 'A second small computer. It translates between USB and the main chip.', helper, on(17.5, 39), [0, .5, 0], [-4, 7, -4]),
    part(7, 'Power socket', 'For a battery or a power supply, when no computer is near.', jack, on(4.9, 7.6), [0, 5, 0], [-24, 0, 6]),
    part(8, 'Voltage regulator', 'Makes 5 volts from what comes in. The two cans beside it smooth the voltage.', power, on(16, 9), [7, 3, 0], [-4, 14, 24]),
    part(9, 'Reset button', 'Starts the program from its beginning.', reset, on(5.6, 49.3), [0, 2, 0], [-10, 20, -8]),
    part(10, 'Small lamps', 'One shows that the board has power. Another one is for your first program.', lights, on(27, 34), [0, .4, 0], [6, 26, 0]),
    part(11, 'Loading pins', 'Six pins to load the chip directly, without USB.', pins, on(63.5, 27.5), [0, 3, 0], [18, 10, 0]),
    part(12, 'Lamp', 'The program switches this one on and off through pin 13.', group(at(lamp, LX, LY, LZ), wires), [0, 0, 0], [LX, LY + 6, LZ], [0, 18, -14]),
    part(13, 'Quartz crystal', 'A thin piece of quartz in a metal can. It beats like a very fast clock.', quartz, on(17.5, 48.4).map((q, i) => (i === 2 ? Z(39) + 9.4 : q)), [0, 1.7, 0], [-10, 9, 6]),
  ] });
};
