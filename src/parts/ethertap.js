// The Digital Equipment H4000 transceiver on thick Ethernet cable, in millimeters. x: along the cable, y: height, z: towards the viewer.
// Published sizes: transceiver 302 long, 95 wide, 90 high (technical manual EK-H4000-TM-PRE, November 1982, section 1.2.3); its inside follows figures 1-2, 1-3, 4-1 and 4-3 of that manual.
// Cable: Belden 9880, made to the DEC part number 17-00451-00: conductor 2.18, foam 6.17, jacket 10.3 wide. Interface card: DEQNA (M7504), a dual-height Q-bus module, 132 by 226 (DEC interfaces handbook of 1980), drawn after figure 2-2 of its user's guide.
// The parts on the transceiver board are placed after the circuit description; the manual shows no picture of that side.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'ethertap', name: 'Ethernet tap', tier: '1980s',
  caption: 'The H4000 transceiver of 1982. It bites into a thick yellow cable and connects one computer to an Ethernet of 10 million bits a second.',
  source: ['https://vt100.net/mirror/hcps/h4000tmp.pdf', 'https://www.farnell.com/datasheets/2604890.pdf', 'https://archive.org/details/h42_DEC_DEQNA_Ethernet_Users_Guide_EK_DEQNA-UG-001'],
  view: { height: .76, radius: .62, target: [.06, .205, .04] },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, bar, extrude, slab, assembly } = k, { flat, part } = plan(k), P = Math.PI, group = (...c) => k.group(c.flat(4));
  const tin = { tone: .92 }, dark = { tone: .1 }, black = { tone: .2 }, gold = { tone: .75 }, Y = 53, bosses = [-126, -42, 42, 126].flatMap(x => [[x, 41.5], [x, -41.5]]);
  const alongX = (o, x) => at(turn(o, 0, 0, -P / 2), x, 0, 0), pipe = (R, r, x0, x1, h, seg = 32) => alongX(washer(R, r, x1 - x0, h, seg), x0), rod = (r, x0, x1, h, seg = 24) => alongX(cyl(r, r, x1 - x0, h, seg), x0), profile = (pts, len, h, holes) => { const m = extrude(pts, len, h, holes); m.geometry.rotateY(-P / 2); return m; }; // profile: outline in z and y, along x
  const outline = (o = 0) => { const a = 151 - o, b = 41.5 - o; return [[-a, -b + 8], [-a + 8, -b], [a - 8, -b], [a, -b + 8], [a, b - 8], [a - 8, b], [-a + 8, b], [-a, b - 8]]; };

  // Backshell: a tub with ribs outside, eight captive screws and an opening for the connector.
  const wall = (h, hint) => group(flat([[-151, -33.5], [-143, -41.5], [143, -41.5], [151, -33.5], [151, -22], [148, -22], [148, -32.3], [141.8, -38.5], [-141.8, -38.5], [-148, -32.3], [-148, 32.3], [-141.8, 38.5], [141.8, 38.5], [148, 32.3], [148, 22], [151, 22], [151, 33.5], [143, 41.5], [-143, 41.5], [-151, 33.5]], h, hint));
  const back = group(flat(outline(), 2.6, black), at(wall(18.4, black), 0, 2.6, 0), at(box(3, 11, 44, black), 149.5, 2.6, 0), many(cyl(6, 6, 21, {}, 20), bosses.map(([x, z]) => [x, 0, z]), { tone: .24 }), many(cyl(3.2, 3.2, 1.6, {}, 16), bosses.map(([x, z]) => [x, 21, z]), tin), many(box(3, 5, 76), [-84, 0, 84].map(x => [x, 2.6, 0]), { tone: .3 }), at(box(270, 3.5, 2.4, { tone: .3 }), 0, 2.6, 0));

  // Main housing: lid with ribs, the tray for the coaxial cable and two U-shaped guides for the clamp.
  const tray = [[-16, 37], [16, 37], [16, Y], [5.3, Y], ...arc(0, Y, 5.3, 0, -P, 14).slice(1, -1), [-5.3, Y], [-16, Y]];
  const main = group(at(wall(14, black), 0, 21, 0), at(box(3, 3, 44, black), 149.5, 32, 0), at(flat(outline(), 2.4, black, [disc(0, 0, 3.4, 16), rect(3, 13, .4, 18, 0), rect(3, 13, .4, -18, 0)]), 0, 34.6, 0), many(cyl(6, 6, 17, {}, 20), bosses.map(([x, z]) => [x, 21, z]), { tone: .24 }), many(cyl(2.4, 2.4, .4, {}, 12), bosses.map(([x, z]) => [x, 38, z]), { tone: .7 }),
    many(box(2.4, 3.2, 77), [-126, -98, -70, 70, 98, 126].map(x => [x, 37, 0]), { tone: .28 }), many(box(286, 3.2, 2.4), [-29, 29].map(z => [0, 37, z]), { tone: .28 }), many(box(80, 3.2, 2.4), [[-103, 37, -14], [103, 37, -14], [-103, 37, 14], [103, 37, 14]], { tone: .28 }),
    [-1, 1].map(s => at(profile(tray, 48, { tone: .24 }), s * 36, 0, 0)), [-1, 1].map(s => at(profile([[-16, 37], [16, 37], [16, 44], [-16, 44]], 24, { tone: .24 }), 0, 0, 0)).slice(0, 1), [-1, 1].map(s => at(profile([[s * 8, 44], [s * 16, 44], [s * 16, Y], [s * 8, Y]], 24, { tone: .24 }), 0, 0, 0)),
    [-1, 1].flatMap(s => [at(box(20, 20, 3, { tone: .24 }), s * 50, Y, 14.6), at(box(20, 20, 3, { tone: .24 }), s * 50, Y, -14.6), at(box(3, 12, 32, { tone: .24 }), s * 41, 37, 0)]), at(cyl(3, 3, 1.4, { tone: .85 }, 16), -24, Y - .6, 10.4), at(slab(42, .5, 22, 1, { tone: .9 }), -100, 40, 0));

  // Pins: one insulated needle for the center conductor, two forks for the shield.
  const fork = x => group(at(box(1.2, 8, 11, gold), x, 40, 0), at(box(1.2, 17, 3, gold), x, 24, 0), [-3.4, 3.4].map(z => at(turn(cyl(1.2, .15, 6, gold, 4), 0, P / 4, 0), x, 45, z)), at(box(3, 1.4, 14, { tone: .6 }), x, 44, 0));
  const pins = group(at(cyl(3, 3, 8, { tone: .97 }, 20), 0, 37, 0), at(cyl(3, 1.7, 3, { tone: .97 }, 20), 0, 45, 0), at(cyl(1.6, 1.6, 2.2, { tone: .97 }, 16), 0, 48, 0), at(cyl(.8, .25, 2.4, { kind: KIND.signal, tone: .7, accent: 1 }, 12), 0, 50.2, 0), at(cyl(.8, .8, 14, { kind: KIND.signal, tone: .7, accent: 1 }, 12), 0, 24, 0), [-18, 18].map(fork));

  // Clamp: presses the cable into the tray. One screw holds the block, the other drives the backing pin.
  const roof = [[-12.8, Y + .3], [-5.3, Y + .3], ...arc(0, Y, 5.3, P, 0, 14).slice(1, -1), [5.3, Y + .3], [12.8, Y + .3], [12.8, 71], [-12.8, 71]], tab = s => group([-1, 1].map(q => at(box(17, 16, 3, { tone: .5 }), s * 50, 71, q * 11.3)), at(box(3, 16, 25.6, { tone: .5 }), s * 43, 71, 0));
  const clamp = group([-1, 1].map(s => at(profile(roof, 46, { tone: .5 }), s * 37, 0, 0)), at(profile(roof, 28, { tone: .44 }), 0, 0, 0), tab(1), tab(-1), at(washer(7.5, 4, 12, { tone: .5 }, 28), 0, 71, 0), at(cyl(4, 4, 9, tin, 24), 0, 71, 0), at(cyl(2, 2, .4, dark, 6), 0, 80, 0), at(cyl(5, 5, 4.6, tin, 24), -24, 71, 8), at(cyl(2.2, 2.2, .4, dark, 6), -24, 75.6, 8), at(cyl(2, 2, 24, tin, 12), -24, 46.5, 10.4), at(cyl(1.2, .5, 5, { tone: .8 }, 10), 0, 58.4, 0).rotateX(P));

  // Coaxial cable: jacket with its N plug, then the layers from the outside to the inside. The right end is cut back in steps.
  const lie = o => at(group(o), 0, Y, 0);
  const jacket = lie(group(pipe(5.15, 4.35, -214, 190, { tone: .82, accent: 2 }, 40), pipe(5.22, 5.1, -6, 6, dark, 40), at(cyl(1.9, 1.9, .3, dark, 16), 0, 5, 0), alongX(cyl(7, 5.6, 22, black, 28), -230), alongX(cyl(8, 8, 5, tin, 6), -234), alongX(washer(10, 7.4, 17, { tone: .85 }, 36), -252), many(box(16, .8, 1), Array.from({ length: 24 }, (_, i) => { const a = i * P / 12; return [-243.5, Math.sin(a) * 9.9 - .4, Math.cos(a) * 9.9]; }), { tone: .5, eachId: false }), rod(1, -250, -234, gold, 12)));
  const weave = (R, x0, x1, n, r, tone) => { const L = x1 - x0, turns = L / 26; return [-1, 1].flatMap(d => Array.from({ length: n }, (_, i) => { const pts = Array.from({ length: Math.ceil(turns * 14) + 1 }, (_, j, q) => { const u = j / Math.ceil(turns * 14), a = d * u * turns * 2 * P + i * 2 * P / n; return [x0 + u * L, Math.cos(a) * R, Math.sin(a) * R]; }); return tube(pts, r, { tone }, pts.length * 2, 5); })); };
  const shield = lie(group(pipe(4.05, 3.8, -210, 204, { tone: .5 }), weave(4.08, 84, 204, 7, .24, .95), pipe(3.78, 3.66, -210, 212, { tone: .98 }), pipe(3.6, 3.3, -210, 220, { tone: .5 }), weave(3.42, 200, 220, 7, .2, .95), pipe(3.28, 3.12, -210, 227, { tone: .98 })));
  const foam = lie(pipe(3.08, 1.12, -210, 236, { tone: .99 })), wire = lie(rod(1.09, -212, 252, { kind: KIND.signal, tone: .7, accent: 1 }));

  // Terminator, cut open: the resistor between the center contact and the shell.
  const open = { open: P * .6, crease: .7 }, tx = o => turn(o, 0, 0, P / 2);
  const term = lie(at(tx(group(revolve([[4, 0], [7.2, 0], [7.2, 17], [9.4, 17], [9.4, 38], [8.2, 40], [0, 40], [0, 37.5], [6.6, 37.5], [6.6, 15], [4, 15]], open, { tone: .8 }, 48), Array.from({ length: 5 }, (_, i) => at(revolve([[7.2, 0], [7.7, .7], [7.2, 1.4]], open, { tone: .6 }, 40), 0, 2 + i * 2.6, 0)), at(cyl(3.6, 3.6, 7, { tone: .99 }, 24), 0, 8, 0), at(washer(1.6, .9, 8, gold, 16), 0, 1, 0), at(cyl(.7, .7, 24, tin, 10), 0, 14, 0), at(cyl(3, 3, 13, { tone: .35, accent: 3 }, 24), 0, 20, 0), many(washer(3.1, 2.9, 1.4, {}, 24), [22.5, 25.5, 28.5].map(y => [0, y, 0]), { tone: .95 }))), -245, 0, 0));

  // Transceiver board. It is built with its parts up; in the closed housing it hangs with the parts down.
  const chips = [], legs = [], chip = (x, z, w, d = 7, h = 3.6) => { chips.push([x, .8, z, 0, w, h, d]); for (let i = -w / 2 + 1.3; i < w / 2; i += 2.54) for (const s of [1, -1]) legs.push([x + i, .8, z + s * (d / 2 + .5)]); };
  [[-20, 20, 20], [-20, 6, 20], [-20, -8, 20], [-50, 20, 20], [-50, 6, 20], [6, -22, 18], [-52, -22, 9]].forEach(a => chip(...a));
  const three = [[62, 24, 0], [62, 6, 0], [62, -12, 0]], toroid = ([x, z]) => group(at(slab(20, 2, 14, 1, { tone: .2 }), x, .8, z), at(turn(washer(6, 3, 5, { tone: .4 }, 28), 0, 0, 0), x, 3, z), many(box(4.2, 6, 1.1), Array.from({ length: 11 }, (_, i) => { const a = i * 2 * P / 11 + .2; return [x + Math.cos(a) * 4.5, 2.7, z + Math.sin(a) * 4.5, -a]; }), { tone: .8, accent: 3 }));
  const dee = (w, h) => { const s = 1.4, r = 2.2; return [[-w / 2, h / 2 - r], [-w / 2 + r, h / 2], [w / 2 - r, h / 2], [w / 2, h / 2 - r], [w / 2 - s, -h / 2 + r], [w / 2 - s - r, -h / 2], [-w / 2 + s + r, -h / 2], [-w / 2 + s, -h / 2 + r]]; };
  const contacts = Array.from({ length: 15 }, (_, i) => [i < 8 ? -9.7 + i * 2.77 : -8.3 + (i - 8) * 2.77, i < 8 ? 1.4 : -1.4, 0]);
  const facing = (o, x, y, z) => at(turn(o, 0, P / 2), x, y, z); // a connector that looks towards +x
  const da = (male, latch) => group(extrude(rect(39, 12.4, 1.4), 1, tin, [disc(-16.7, 0, 1.6), disc(16.7, 0, 1.6)]), at(extrude(dee(25.2, 8.4), 6, { tone: .86 }, [dee(23.6, 6.8)]), 0, 0, 3), male ? many(turn(cyl(.5, .5, 5.4, {}, 8), P / 2).children[0].geometry.clone().rotateX(P / 2), contacts, gold) : group(at(extrude(dee(23.6, 6.8), 5.2, black), 0, 0, 3), many(box(.9, .9, .3), contacts.map(([x, y]) => [x, y - .45, 5.7]), dark)), at(extrude(rect(31, 11, 1), 8, { tone: .3 }), 0, 0, -4.4),
    latch ? group(at(extrude(rect(46, 9.4, 1), .9, { tone: .97 }, [dee(27.5, 9), [[-18.6, 1.4], [-15, 1.4], [-15, -1.4], [-18.6, -1.4]], [[18.6, 1.4], [15, 1.4], [15, -1.4], [18.6, -1.4]]].slice(1)), 0, 0, 1.2), at(box(1, 9.4, 6, { tone: .97 }), 23, -4.7, 3.6)) : many(turn(cyl(2.3, 2.3, 5, {}, 16), P / 2).children[0].geometry.clone().rotateX(P / 2), [[-16.7, 0, .5], [16.7, 0, .5]], tin));
  const board = group(at(flat(rect(280, 74, 2), 1.6, { tone: .5 }, [disc(0, 0, 2, 12), disc(-112, 0, 1.6, 10), disc(112, 20, 1.6, 10)]), 0, -.8, 0), many(box(1, 1, 1), chips, { tone: .14 }), many(box(.7, 2.6, .5), legs, { ...tin, eachId: false }), three.map(toroid),
    at(slab(30, 17, 26, 1.5, { tone: .3 }), 98, .8, -20), at(slab(20, 13, 32, 1.5, { tone: .75, accent: 3 }), 98, 3, -20), many(cyl(6.3, 6.3, 18, {}, 24), [[122, .8, 6], [74, .8, -28]], { tone: .35 }), many(cyl(4, 4, 12, {}, 20), [[126, .8, -8], [40, .8, -28], [-76, .8, -26], [-88, .8, -26]], { tone: .35 }), many(cyl(6, 6, .3, {}, 24), [[122, 18.8, 6], [74, 18.8, -28]], tin), at(box(13, 12, 2, { tone: .85 }), 54, .8, -30), at(box(10, 9, 4, dark), 54, .8, -27), at(box(9, 4, 7, { tone: .97 }), 30, .8, -10),
    many(rod(1.2, -3.2, 3.2, {}, 10).children[0].geometry.clone().rotateZ(-P / 2).translate(-3.2, 0, 0), Array.from({ length: 26 }, (_, i) => [-122 + (i % 7) * 7 + (i > 20 ? 118 : 0), 2, 26 - Math.floor(i / 7) * 13, P / 2]), { tone: .82 }), many(box(5, 5, 2.4), [[-76, .8, 26], [-76, .8, 12], [-76, .8, -2], [36, .8, 24], [36, .8, 12], [22, .8, 24], [26, .8, 8]], { tone: .65 }), at(washer(9, 5, 2.6, { tone: .6 }, 28), 0, .8, 0),
    many(box(4.4, 5, 4.4), [[0, -5.8, 0], [-18, -5.8, 0], [18, -5.8, 0]], { tone: .3 }), at(turn(da(true, false), 0, P / 2), 147, 8, 0), many(box(8, .6, .6), contacts.map(([z, y]) => [139, y < 0 ? 5.5 : 9.5, z]), { ...gold, eachId: false }), at(box(9, 11, 30, { tone: .3 }), 139.5, .8, 0));

  // Transceiver cable with a slide latch at the transceiver and locking posts at the computer.
  const hood = s => group(extrude(dee(41, 15), 12, { tone: .3 }), at(extrude([[-19, -7], [19, -7], [19, 7], [-19, 7]], 8, { tone: .3 }), 0, 0, -9), at(extrude([[-12, -6.4], [12, -6.4], [12, 6.4], [-12, 6.4]], 14, { tone: .3 }), 0, 0, -20), at(turn(cyl(7, 6, 12, { tone: .25 }, 20), -P / 2), 0, 0, -26), many(cyl(2, 2, .8, {}, 12), [[-13, 7.4, 1], [13, 7.4, 1]], tin));
  const plug = (x, y, z, male) => group(at(turn(group(at(hood(), 0, 0, -11), da(male, !male)), 0, -P / 2), x, y, z));
  const drop = group(plug(158, 21, 0, false), plug(158, 15, 176, true), tube([[190, 21, 0], [214, 20, 1], [246, 17, 18], [262, 13, 58], [262, 9, 88], [262, 9, 118], [246, 11, 158], [214, 14, 175], [190, 15, 176]], 5, { tone: .6 }, 90, 14));

  // Interface card with its flat cable and the connector plate of the cabinet.
  const small = [], big = [[-14, 118, 52, 15], [-4, 152, 0, 0], [-30, 143, 40, 15], [-72, 154, 40, 15], [-116, 118, 40, 15]].filter(a => a[2]); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const x = -136 + i * 23, z = 118 + j * 19.5; if (big.some(b => Math.abs(b[0] - x) < b[2] / 2 + 11 && Math.abs(b[1] - z) < b[3] / 2 + 6) || (Math.abs(x + 2) < 26 && Math.abs(z - 214) < 24) || (Math.abs(x + 96) < 26 && Math.abs(z - 200) < 22) || x > 52) continue; small.push([x, 7.6, z, 0, 18, 3.4, 7]); }
  const cardlegs = [...small, ...big.map(([x, z, w, d]) => [x, 7.6, z, 0, w, 4, d])].flatMap(([x, , z, , w, , d]) => [-1, 1].map(s => [x, 7.6, z + s * (d / 2 + .5), 0, w - 1.6, 1.8, .6]));
  const card = group(at(flat([[-150, 114], [-138, 114], [-138, 110], [72, 110], [72, 242], [-138, 242], [-138, 238], [-150, 238], [-150, 180], [-139, 180], [-139, 174], [-150, 174]], 1.6, { tone: .52 }), 0, 6, 0), many(box(9, 1.9, 2), Array.from({ length: 36 }, (_, i) => [-145, 5.85, i < 18 ? 117 + i * 3.2 : 183 + (i - 18) * 3.1]), { ...gold, eachId: false }), many(box(1, 1, 1), small, { tone: .15 }), many(box(1, 1, 1), big.map(([x, z, w, d]) => [x, 7.6, z, 0, w, 4, d]), { tone: .22 }), many(box(1, 1, 1), cardlegs, { ...tin, eachId: false }),
    [[-2, 214], [-96, 200]].map(([x, z]) => group(at(box(28, 3, 28, { tone: .6 }), x, 7.6, z), at(box(19, .5, 19, { tone: .97 }), x, 10.6, z))), at(box(9, 9, 52, { tone: .3 }), 62, 7.6, 208), at(box(6, 7, 48, { tone: .7 }), 63, 14, 208), many(box(4, 4, 3), [150, 158, 166].map(z => [66, 7.6, z]), { kind: KIND.signal, tone: .8, accent: 2 }), [[132, 0], [226, 0]].map(([z]) => group(at(box(8, 7, 30, { tone: .97 }), 76, 3.5, z === 132 ? 128 : 224), at(box(5, 14, 12, { tone: .97 }), 81, 0, z === 132 ? 117 : 235))), at(box(5, 4, 132, { tone: .7 }), 73, 4.8, 176),
    many(tube([[63, 19, 0], [64, 26, 0], [76, 30, 0], [100, 24, 0], [122, 16, 0], [140, 15, 0]], .95, {}, 30, 6), Array.from({ length: 16 }, (_, i) => [0, 0, 194 - 15 + i * 1.9]).map(([a, b, z]) => [a, b, z]), { tone: .75, eachId: false }), at(box(2, 30, 76, { tone: .88 }), 151, 0, 176), facing(da(false, true), 152.5, 15, 176), many(alongX(cyl(3, 3, 1.4, {}, 14), 0).children[0].geometry.clone().rotateZ(-P / 2), [[152, 15, 144], [152, 15, 208]], tin), at(box(9, 11, 32, { tone: .5 }), 144.5, 9.5, 176));

  const smooth = t => { const u = Math.min(1, Math.max(0, (t - .3) / .6)); return u * u * (3 - 2 * u); };
  const module_ = part('Circuit board', 'Sends and receives, and notices when two computers speak at once. Shown turned over, so that its parts can be seen.', board, [0, 29.2, 0], [0, 88, 0]); module_.bend = t => module_.node.rotation.set(P * (1 - smooth(t)), 0, 0);
  return assembly({ id: 'ethertap', name: 'Ethernet tap', dims: [.302, .09, .095], parts: [
    part('Clamp block', 'Presses the cable onto the pins. The tall screw pushes a second pin against the center wire from behind.', clamp, [0, 0, 0], [0, 430, 0]),
    part('Cable jacket', 'Thick yellow plastic. A black ring each 2.5 meters shows where a tap may sit.', jacket, [0, 0, 0], [0, 335, 0]),
    part('Shield', 'Two layers of foil and two of woven wire carry the return current and keep noise out.', shield, [0, 0, 0], [0, 335, 0], [84, 335, 0]),
    part('Foam', 'Holds the center wire exactly in the middle of the shield.', foam, [0, 0, 0], [0, 335, 0], [162, 335, 0]),
    part('Center wire', 'A solid copper wire, 2.2 millimeters thick. All computers share the signal on it.', wire, [0, 0, 0], [0, 335, 0], [240, 335, 0]),
    part('Terminator', 'A 50-ohm resistor at the end of the cable. It swallows the signal, so that no echo comes back.', term, [0, 0, 0], [0, 335, 0], [-50, 335, 0]),
    part('Tap pins', 'A needle reaches the center wire through a drilled hole. Two forks bite into the shield.', pins, [0, 0, 0], [0, 288, 0]),
    part('Main housing', 'Carries the cable in a tray and guides the pins to the board.', main, [0, 0, 0], [0, 206, 0]),
    module_,
    part('Backshell', 'The other half of the case, held by eight screws that cannot fall out.', back, [0, 0, 0]),
    part('Transceiver cable', 'Four twisted pairs carry data, the collision signal and power between tap and computer.', drop, [0, 0, 0], [110, 0, 0]),
    part('Interface card', 'The DEQNA card in the computer makes packets from data and packs them in the right electrical code.', card, [0, 0, 0], [0, 0, 70]),
  ] });
};
