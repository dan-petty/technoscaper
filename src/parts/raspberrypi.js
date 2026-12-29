// A Raspberry Pi 4 Model B in millimetres, with a stick-on heat sink and a camera. The pins are at the back (-z), power and screens at the front (+z), the tall sockets at +x.
// The places come from the mechanical drawing of the maker: u runs from the left edge, v from the front edge.
export const meta = {
  id: 'raspberrypi', name: 'Raspberry Pi 4', tier: 'Interior',
  caption: 'A whole computer on a board of 85 by 56 millimeters. You add a memory card, power, a screen and a keyboard.',
  source: ['https://datasheets.raspberrypi.com/rpi4/raspberry-pi-4-mechanical-drawing.pdf', 'https://datasheets.raspberrypi.com/rpi4/raspberry-pi-4-datasheet.pdf'],
  view: { target: [-.004, .021, -.002], height: .125, radius: .13 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, bar, many, extrude, washer, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), X = u => u - 42.5, Z = v => 28 - v, B = 6, TOP = B + 1.4, dark = { tone: .1 }, tin = { tone: .85 }, gold = { tone: .75, accent: 3 };
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), s = (w, h, d, r, x, y, z, hint) => at(slab(w, h, d, r, hint), x, y, z);
  /** A ring of points in the plane of the board. */
  const disc = (x, z, r, n = 24) => each(n, i => [x + r * Math.cos(i / n * 2 * P), z + r * Math.sin(i / n * 2 * P)]);
  const corner = (cx, cz, a) => each(7, i => [cx + 3 * Math.cos(a + i * Q / 6), cz + 3 * Math.sin(a + i * Q / 6)]);
  const edge = [...corner(39.5, 25, 0), ...corner(-39.5, 25, Q), ...corner(-39.5, -25, P), ...corner(39.5, -25, 3 * Q)], holes = [3.5, 61.5].flatMap(u => [3.5, 52.5].map(v => [X(u), Z(v)]));

  // The bare board: holes with bright rings, small parts and short lines in the copper.
  const plate = turn(at(extrude(edge, 1.4, { tone: .45, accent: 2 }, holes.map(([x, z]) => disc(x, z, 1.35))), 0, 0, 0), Q, 0, 0), dots = (list, w, h, d, hint) => many(box(w, h, d), list.map(([u, v, r = 0]) => [X(u), TOP, Z(v), r]), hint);
  const board = group(at(plate, 0, B + .7, 0), many(washer(3, 1.4, .12, {}, 32), holes.map(([x, z]) => [x, TOP, z]), gold), many(cyl(2.4, 2.4, B, {}, 6), holes.map(([x, z]) => [x, 0, z]), { tone: .7 }),
    dots([...each(7, i => [20.5 + i * 2.6, 23.2]), ...each(6, i => [21 + i * 3, 42.6]), ...each(4, i => [51.6, 25 + i * 4]), ...each(5, i => [17 + i * 1.6, 13]), ...each(4, i => [64.5, 30 + i * 3.5]), ...each(3, i => [54.5 + i * 2.4, 13])], 1.1, .6, .7, { tone: .8 }),
    dots([...each(5, i => [19.2, 25 + i * 3.6, Q]), ...each(4, i => [37.6, 24 + i * 4.6, Q]), ...each(4, i => [54 + i * 2.6, 31])], 1, .5, .6, dark), dots([[56, 41.5], [59.4, 17.6]], 6.5, .9, 6.5, dark), dots([[14.5, 23.4], [66, 20]], 3.4, 1.8, 3.4, { tone: .3 }),
    many(box(9, .05, .35), each(6, i => [X(28 + i * .0) + i * 1.4, TOP, Z(46.4) + i * .7]), { tone: .7, eachId: false }), many(box(.35, .05, 8), each(7, i => [X(47 + i * .8), TOP, Z(18)]), { tone: .7, eachId: false }),
    b(2.8, 1.2, 20, X(3.6), TOP, Z(28), { tone: .92 }), b(1.2, 1.3, 20.4, X(5.2), TOP, Z(28), dark)); // the socket for a screen with a flat cable

  // Processor: a green carrier with a metal lid.
  const cpu = group(s(15, .9, 15, .4, 0, 0, 0, { tone: .5, accent: 2 }), s(13, .9, 13, 1.6, 0, .9, 0, { tone: .9 }), many(box(4.6, .05, .5), [[0, 1.8, -2.4], [0, 1.8, -.6], [0, 1.8, 1.2]], { tone: .35, eachId: false }), at(cyl(.5, .5, .06, dark, 14), -4.8, 1.8, 4.8));
  const sink = group(s(14, 1.4, 14, .3, 0, 0, 0, { tone: .6, accent: 1 }), many(box(1.1, 5.2, 14), each(7, i => [-6.4 + i * 2.133, 1.4, 0]), { tone: .7, accent: 1 }));
  const ram = group(s(10, 1, 14.5, .2, 0, 0, 0, dark), at(cyl(.5, .5, .05, tin, 14), -3.8, 1, 6), many(box(.4, .04, 5), [[1.8, 1, 0], [.4, 1, 0]], { tone: .6, eachId: false }));

  // 40 pins in two rows.
  const pins = group(b(50.8, 2.5, 5, 0, 0, 0, dark), many(box(.64, 8.4, .64), each(40, i => [-24.13 + (i % 20) * 2.54, .2, i < 20 ? -1.27 : 1.27]), gold), many(box(.12, 2.52, 5.05), each(19, i => [-22.86 + i * 2.54, 0, 0]), { tone: .35, eachId: false }));

  // Two sockets above each other. The tongue is blue in the fast ones.
  const usb = blue => group(b(17.5, 15.6, 13.1, 0, 0, 0, tin), b(1.2, 16.2, 14.6, 8.2, -.2, 0, { tone: .95 }), ...[1.6, 8.9].map(y => group(b(.4, 5, 11.4, 8.8, y, 0, dark), b(.7, 1.7, 10.2, 8.9, y + (y < 5 ? 2.7 : 2.7), 0, blue ? { tone: .55, accent: 1 } : { tone: .97 }), many(box(.12, .16, 1.1), each(4, i => [9.3, y + 2.5, -3.6 + i * 2.4]), gold))), many(box(5, .1, 1.4), xs.flatMap(i => [[-2, 15.6, i * 3.2]]), { tone: .5 }));
  const lan = group(b(21, 13.4, 16, 0, 0, 0, tin), b(.4, 8.6, 11.8, 10.4, 2.4, 0, dark), b(.42, 2, 5.4, 10.4, 11, 0, dark), many(box(.3, .5, .5), each(8, i => [10.5, 9.4, -3.9 + i * 1.11]), gold), b(.4, 1.5, 2.2, 10.45, .5, -5.4, { tone: .6, accent: 2 }), b(.4, 1.5, 2.2, 10.45, .5, 5.4, { tone: .6, accent: 3 }));

  // Radio: a small can. The antenna is a cut in the copper of the board itself.
  const radio = group(s(12, 1.6, 10, .6, 0, 0, 0, tin), s(10, .08, 8, .5, 0, 1.6, 0, { tone: .7 }), at(turn(extrude([[-2.6, -3], [2.6, -3], [0, 2.6]], .08, gold), -Q, 0, -Q), -8.6, .06, 0));

  // Power socket with the chip that makes the other voltages.
  const shell = (w, h, d, r) => at(extrude([...each(9, i => [w / 2 - r + r * Math.cos(-Q + i * P / 8), h / 2 + (h / 2 - r) * Math.sign(i - 4) + r * Math.sin(-Q + i * P / 8)]), ...each(9, i => [-w / 2 + r + r * Math.cos(Q + i * P / 8), h / 2 - (h / 2 - r) * Math.sign(i - 4) + r * Math.sin(Q + i * P / 8)])], d, tin), 0, 0, 0);
  const power = group(shell(9, 3.2, 7.4, 1.5), at(extrude([[-3.6, .8], [3.6, .8], [3.9, 1.6], [3.6, 2.4], [-3.6, 2.4], [-3.9, 1.6]], .1, dark), 0, 0, 3.72), b(5.4, .5, .1, 0, 1.35, 3.8, gold), s(6, .9, 6, .3, .2, 0, -12.6, dark), b(4, 2, 4, -7, 0, -10, { tone: .3 }), at(cyl(.7, .7, .5, { kind: KIND.signal, tone: .5 }, 12), -8.4, 0, 1));
  const hdmi = () => group(at(extrude([[-3.2, .9], [-2.4, .1], [2.4, .1], [3.2, .9], [3.2, 3], [-3.2, 3]], 7.4, tin), 0, 0, 0), at(extrude([[-2.6, 1.1], [-2, .7], [2, .7], [2.6, 1.1], [2.6, 2.5], [-2.6, 2.5]], .1, dark), 0, 0, 3.72), b(3.8, .4, .1, 0, 1.5, 3.8, gold)), screens = group(at(hdmi(), -6.75, 0, 0), at(hdmi(), 6.75, 0, 0));
  const jack = group(b(7, 6, 12, 0, 0, 0, dark), at(turn(cyl(3, 3, 2.6, dark, 28), Q, 0, 0), 0, 3, 6), at(turn(cyl(1.8, 1.8, .1, { tone: .7 }, 24), Q, 0, 0), 0, 3, 8.6), at(turn(cyl(1.4, 1.4, .1, { tone: 0 }, 24), Q, 0, 0), 0, 3, 8.65));

  // Memory card and its slot below the board.
  const slot = group(b(12, 1.4, 13, 6.5, 0, 0, tin), b(.8, 1, 11.4, .6, .1, 0, dark)), card = group(at(turn(extrude([[-7.5, -5.5], [7.5, -5.5], [7.5, 3.9], [2.2, 3.9], [1.2, 5.5], [-7.5, 5.5]], .75, dark), -Q, 0, 0), 0, .4, 0), b(6, .05, 7, -2.6, .78, 0, { tone: .6, accent: 1 }), b(.7, .3, 9, -7, .78, 0, { tone: .4 }));

  // The flat cable goes up from its holder and over the edge of the board. One fold turns it to the front, and it goes down behind the camera, which looks away from it.
  const band = points => { const way = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal'), line = each(37, i => { const p = way.getPoint(i / 36), t = way.getTangent(i / 36); return [p.x, p.y, -t.y, t.x]; }); return extrude([...line.map(([x, y, a, c]) => [x + a * .2, y + c * .2]), ...line.map(([x, y, a, c]) => [x - a * .2, y - c * .2]).reverse()], 16, { tone: .95 }); };
  const TIP = 44, FRONT = 18, ribbon = group(band([[2.5, 4.6], [2.2, 20], [-6, 36], [-24, 43.4], [-40, TIP], [-54, TIP]]), at(turn(extrude([[-54, -8], [-54, 8], [-70, 8]], .4, { tone: .95 }), Q, 0, 0), 0, TIP, 0), at(turn(band([[-8, TIP], [-12, TIP - .8], [1.4 - FRONT, TIP - 6], [1.4 - FRONT, 25.6]]), 0, Q, 0), -62, 0, 0));
  const face = o => turn(o, 0, Q, 0), lens = o => at(turn(o, 0, 0, -Q), 0, 0, 0); // face: from +z to +x; lens: along +x
  const eye = group(at(face(extrude([[-12.5, -12], [12.5, -12], [12.5, 12], [-12.5, 12]], 1, { tone: .45, accent: 2 }, [[-10.5, -2], [10.5, -2], [-10.5, 10], [10.5, 10]].map(([x, y]) => disc(x, y, 1.1, 16)))), 0, 0, 0), b(3.4, 8.5, 8.5, 2, -6.6, 0, dark), at(lens(cyl(3.6, 3.3, 2.2, { tone: .25 }, 32)), 3.7, -2.3, 0), at(lens(cyl(2, 2, .12, { kind: KIND.glass, tone: .3 }, 24)), 5.9, -2.3, 0), b(2.6, 2.4, 18, -1.4, 7.6, 0, { tone: .92 }), b(.8, 2.2, 18.4, -3, 9.2, 0, dark), many(box(.6, .6, 1), each(5, i => [.7, 4.8, -8 + i * 4]), { tone: .8 }));
  const holder = group(b(2.8, 4, 20, 2.5, 0, 0, { tone: .92 }), b(1.3, 1.4, 20.4, 3.9, 3.4, 0, dark)), foot = group(s(18, 2.4, 26, 2, 0, 0, 0, { tone: .3 }), many(box(3.4, 10, 3), xs.map(i => [0, 2.4, i * 10.4]), { tone: .3 }));

  const mm = o => { const g = k.pack(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  /** pos: the place of the part. c: its middle, from pos. */
  const part = (n, name, note, node, pos, c, explode, on, call) => ({ n, name, note, on, call, node: mm(group(at(node, ...c.map(q => -q)))), at: m3(pos.map((q, i) => q + c[i])), explode: explode && m3(explode) }), on = (u, v) => [X(u), TOP, Z(v)], main = 'Circuit board';
  const usbNote = 'Sockets for a keyboard, a mouse or a disk. The two with the blue tongue are the fast ones.';
  return assembly({ id: 'raspberrypi', name: 'Raspberry Pi 4', dims: [.0856, .017, .056], parts: [
    part(1, main, 'Connects all parts with thin lines of copper in several layers.', board, [0, 0, 0], [0, B, 0], undefined),
    part(2, 'Processor', 'Four cores and the graphics in one chip. A metal lid leads the heat away.', cpu, on(29.3, 32.5), [0, .9, 0], [0, 24, 0]),
    part(3, 'Heat sink', 'Fins of aluminum that you can stick on the processor.', sink, [X(29.3), TOP + 1.8, Z(32.5)], [0, 3, 0], [0, 22, 0], 'Processor'),
    part(4, 'Memory', 'Holds the running programs and their data.', ram, on(45.2, 32.5), [0, .5, 0], [0, 30, 0]),
    part(5, 'Pins', 'Two rows of 20 pins for lamps, motors, sensors and boards that sit on top.', pins, on(32.5, 52.5), [0, 4, 0], [0, 22, -22]),
    part(6, 'USB sockets', usbNote, usb(true), on(79.3, 27), [0, 8, 0], [44, 0, -4]),
    part(6, 'USB sockets', usbNote, usb(false), on(79.3, 9), [0, 8, 0], [44, 0, 8], undefined, false),
    part(7, 'Network socket', 'For a network cable. With an extra board, the same cable also brings the power.', lan, on(77.4, 45.75), [0, 6.7, 0], [44, 0, -18]),
    part(8, 'Radio module', 'Wi-Fi and Bluetooth in a metal can. The gold triangle beside it is the antenna.', radio, on(12.2, 40.5), [0, .8, 0], [-12, 24, -6]),
    part(9, 'Power socket', 'Takes 5 volts from a USB-C plug. The chip behind it makes the lower voltages.', power, on(11.2, 3), [0, 1.6, 0], [0, 0, 26]),
    part(10, 'Screen sockets', 'Two small HDMI sockets for two screens.', screens, on(32.75, 3), [0, 1.6, 0], [0, 0, 26]),
    part(11, 'Sound and TV jack', 'One round plug for headphones and for an old television.', jack, on(54, 6), [0, 3, 0], [0, 0, 26]),
    part(12, 'Memory card', 'Holds the operating system and your files. The slot is below the board.', group(slot, at(card, 5, -.1, 0)), [X(0), B - 1.4, Z(28)], [4, .7, 0], [-34, 0, 8]),
    part(13, 'Camera', 'A small camera on a flat cable of 15 thin lines.', group(holder, ribbon, at(turn(eye, 0, -Q, 0), -62, 18, FRONT), at(turn(foot, 0, Q, 0), -62, -TOP, FRONT)), [0, TOP, Z(11.5)], [-30, 24, 0], [-22, 26, 34]),
  ] });
};
