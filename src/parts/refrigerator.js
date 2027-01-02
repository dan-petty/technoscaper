// A refrigerator with the freezer on top, in millimeters: 711 wide, 1711 high and 822 deep with the handles.
// The doors are at +z, their hinges on the left. y = 0 is the floor of the kitchen. The right wall is cut away.
// The three outer sizes are those of a product on sale. The places of the parts inside are typical. Thin pipes, wires and sheets are thicker than real ones.
import { plan } from './plan.js';
export const meta = {
  id: 'refrigerator', name: 'Refrigerator', tier: '2010s',
  caption: 'A refrigerator carries heat from the food out into the kitchen. A gas goes around in one closed pipe: it takes up heat in the cold coil and gives it off in the hot coil. A pump drives it. The right wall is cut away.',
  source: ['https://www.explainthatstuff.com/refrigerator.html', 'https://www.secop.com/products/hermetic-compressors-basics', 'https://en.wikipedia.org/wiki/Auto-defrost', 'https://irc.wisc.edu/export.php?ID=246', 'https://www.geappliances.com/appliance/GE-18-2-Cu-Ft-Top-Freezer-Refrigerator-GTS18CBSRBB'],
  view: { height: 3.3, radius: 2.9, target: [.15, .85, -.1] },
};
export default k => {
  const { KIND, T, at, box, cyl, ball, many, slab, tube, turn, extrude, washer, helix, assembly } = k, { part } = plan(k), group = (...c) => k.group(...c.flat(3)), P = Math.PI, both = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d);
  /** A piece w wide with the outline pts in z and y, its middle at x. */
  const side = (pts, w, x, hint) => { const m = extrude(pts.map(([z, y]) => [-z, y]), w, hint); m.geometry.rotateY(P / 2); return at(m, x, 0, 0); };
  /** A cylinder that lies along x, with its left end at x = 0. */
  const lay = (r, l, hint, seg = 32) => { const m = cyl(r, r, l, hint, seg); m.geometry.rotateZ(-P / 2); return m; };
  const steel = { tone: .5 }, dark = { tone: .3 }, trim = { tone: .14 }, paint = { tone: .84 }, white = { tone: .97 }, clear = { kind: KIND.glass }, hot = { accent: 3 }, cold = { kind: KIND.water, accent: 1, tone: .5 } /* blue in all styles that have a blue */, copper = { tone: .42 };
  const TOP = 1700, FRONT = 311, BACK = -381, CUT = 311;

  // The cabinet: foam between a steel skin and a plastic wall. At the back below, a step makes room for the machine.
  const shape = [[FRONT, 30], [-130, 30], [-130, 330], [BACK, 330], [BACK, TOP - 8], [FRONT, TOP - 8], [FRONT, 1650], [-331, 1650], [-331, 1190], [FRONT, 1190], [FRONT, 1130], [-331, 1130], [-331, 380], [-80, 380], [-80, 80], [FRONT, 80]];
  const foam = [side(shape, 612, 1, { tone: .96, cast: false }) /* no shadows inside: they would hide everything there */, side(shape, 4, 309, { kind: KIND.cut, tone: .2, cast: false })]; // the cut itself is dark
  const cabinet = group(foam, b(50, TOP - 30, FRONT - BACK, -330, 30, (FRONT + BACK) / 2, { ...paint, cast: false }), b(CUT + 355, 8, FRONT - BACK, (CUT - 355) / 2, TOP - 8, (FRONT + BACK) / 2, { ...steel, cast: false }), b(CUT + 355, 12, 251, (CUT - 355) / 2, 30, -255, steel),
    both.map(s => [at(cyl(20, 20, 30, trim, 16), s * 270, 0, 250), at(cyl(20, 20, 30, trim, 16), s * 270, 0, -330)]), b(60, 11, 70, -310, TOP, 320, trim));

  // A door turns around its hinge, so its zero point is there: x to the right, z to the front.
  const W = 711, bin = (y, h, d = 105) => [b(560, 10, d, W / 2, y, -d / 2 - 6, white), b(560, h, 8, W / 2, y, -d - 6, clear), both.map(s => b(8, h, d, W / 2 + s * 280, y, -d / 2 - 6, white))];
  const leaf = (h, low) => [at(slab(W, h, 66, 14, paint), W / 2, 0, 37), b(W - 90, h - 90, 10, W / 2, 45, 2, white), at(slab(26, Math.min(420, h * .6), 20, 8, steel), W - 60, low ? h - 470 : 40, 90), many(g(26, 24, 16), [[W - 60, low ? h - 450 : 60, 75], [W - 60, low ? h - 90 : 320, 75]], steel)];
  const bottle = (x, y, r, h, hint) => [at(cyl(r, r, h * .66, hint, 20), x, y, -60), at(cyl(r, r * .4, h * .14, hint, 20), x, y + h * .66, -60), at(cyl(r * .4, r * .4, h * .2, trim, 14), x, y + h * .8, -60)];
  const freezerDoor = group(leaf(540, false), bin(90, 70), bin(320, 70));
  const fridgeDoor = group(leaf(1110, true), bin(130, 110), bin(480, 90), bin(790, 80), bottle(150, 140, 40, 290, { accent: 2 }), bottle(250, 140, 38, 270, dark), b(74, 190, 74, 370, 140, -58, { tone: .7 }), bottle(500, 140, 36, 250, { tone: .6 }), [140, 230, 320].map(x => [at(cyl(30, 30, 80, { tone: .75 }, 18), x, 490, -58), at(cyl(31, 31, 16, trim, 18), x, 570, -58)]), b(150, 60, 70, 470, 490, -58, { tone: .7 }));
  const frame = (h, y0) => [many(g(W - 40, 26, 14), [[W / 2, y0 + 20, 0], [W / 2, y0 + h - 46, 0]], trim), many(g(26, h - 92, 14), [[33, y0 + 46, 0], [W - 33, y0 + 46, 0]], trim)];
  const seal = group(frame(1110, 0), frame(540, 1140));

  // What stands in the cold.
  const shelf = y => [b(590, 10, 440, 0, y, -40, clear), b(590, 18, 12, 0, y - 4, 180, steel), b(590, 18, 12, 0, y - 4, -258, steel)];
  const jar = (x, y, z, r, h, hint) => [at(cyl(r, r, h, hint, 20), x, y, z), at(cyl(r + 2, r + 2, 16, trim, 20), x, y + h, z)];
  const food = group(shelf(640), shelf(880), at(slab(190, 90, 150, 12, { tone: .7 }), 180, 650, 60), at(cyl(95, 120, 70, { tone: .8 }, 32), -60, 650, 20), many(ball(30, {}, 14), [[-90, 740, 30], [-30, 742, 40], [-60, 745, -25]], { accent: 2 }), jar(-220, 650, 60, 36, 110, { tone: .6 }), jar(-220, 650, -50, 36, 110, { tone: .6 }),
    b(74, 190, 74, 220, 890, 60, { tone: .7 }), at(extrude([[-37, 0], [37, 0], [0, 44]], 74, { tone: .7 }), 220, 1080, 60), at(cyl(100, 100, 70, { tone: .8 }, 32), 20, 890, 20), jar(-150, 890, 80, 40, 90, { accent: 2 }), jar(-240, 890, 80, 40, 90, { tone: .6 }));
  const drawer = group(b(580, 10, 340, 0, 92, 110, white), many(g(8, 220, 340), [[-286, 92, 110], [286, 92, 110]], clear), b(580, 220, 8, 0, 92, -56, white), b(580, 220, 10, 0, 92, 280, clear), b(200, 24, 14, 0, 280, 290, trim), b(590, 10, 400, 0, 330, 90, clear),
    many(ball(44, {}, 16), [[190, 150, 40], [215, 150, 140], [120, 150, 90]], { accent: 2 }), [0, 1, 2].map(i => { const m = cyl(6, 24, 190, { tone: .5 }, 14); m.geometry.rotateZ(P / 2); return at(m, 40, 130 + i * 30, 60 + i * 50); }), at(ball(80, { accent: 2 }, 18), -170, 185, 100));

  // The machine room: a welded can with the motor and the pump in it, and the pan for the water on top.
  const CX = 40, CZ = -262, can = group(at(slab(250, 96, 176, 80, trim), CX, 62, CZ), b(300, 10, 120, CX, 50, CZ, steel), many(cyl(16, 16, 14, {}, 14), both.flatMap(s => both.map(q => [CX + s * 130, 42, CZ + q * 40])), trim), b(50, 90, 90, CX + 138, 90, CZ + 30, { tone: .7 }), tube([[CX + 90, 112, CZ - 50], [225, 112, CZ - 50]], 10, cold, 4, 10));
  const lid = group(at(slab(262, 12, 188, 86, dark), CX, 152, CZ), at(slab(250, 76, 176, 80, trim), CX, 164, CZ));
  const spring = [-1, 1].flatMap(s => [-1, 1].map(q => at(helix(11, 11, 4, 3, steel), CX + s * 52, 66, CZ + q * 42)));
  const ringOf = (R, r, h, y, hint) => at(washer(R, r, h, hint, 40), CX, y, CZ);
  const motor = group(spring, ringOf(66, 36, 52, 112, dark), ringOf(58, 38, 12, 164, { accent: 2 }), ringOf(58, 38, 10, 102, { accent: 2 }), at(cyl(34, 34, 56, steel, 32), CX, 110, CZ), at(cyl(11, 11, 110, { tone: .8 }, 18), CX, 92, CZ), b(132, 14, 100, CX, 176, CZ, steel), at(cyl(22, 22, 12, { tone: .8 }, 20), CX + 6, 190, CZ), at(lay(8, 50, { tone: .8 }, 14), CX + 10, 206, CZ), b(54, 46, 62, CX + 84, 186, CZ, steel), at(lay(17, 30, { tone: .8 }, 20), CX + 42, 207, CZ), b(10, 56, 72, CX + 116, 182, CZ, dark));
  const pan = group(b(290, 8, 190, CX, 254, CZ, white), many(g(290, 40, 8), [[CX, 254, CZ - 95], [CX, 254, CZ + 95]], white), many(g(8, 40, 190), [[CX - 145, 254, CZ], [CX + 145, 254, CZ]], white), b(276, 16, 176, CX, 262, CZ, { kind: KIND.water }));

  // The closed pipe, in the order of the flow. The hot coil hangs behind the cabinet.
  const ZC = -400, rows = 11, rowY = i => 1590 - i * 104, half = 262;
  const zig = (n, y, r, z) => { const p = []; for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; p.push([-s * half, y(i), z], [s * half, y(i), z]); if (i < n - 1) { const m = (y(i) + y(i + 1)) / 2, d = Math.abs(y(i) - y(i + 1)) / 2; p.push([s * (half + d * .8), m, z]); } } return p; };
  const coil = group(tube(zig(rows, rowY, 9, ZC), 9, hot, 420, 8), many(g(8, 1120, 6), each(8, i => [-231 + i * 66, 510, ZC + 11]), { ...hot, tone: .8 }) /* real ones have many more wires */, tube([[CX - 90, 235, CZ - 60], [CX - 130, 250, CZ - 100], [-320, 260, -380], [-330, 400, ZC], [-330, 1500, ZC], [-320, 1590, ZC], [-half, 1590, ZC]], 9, hot, 90, 8));
  const filter = group(at(cyl(21, 21, 110, copper, 24), 262, 130, -345), at(cyl(9, 21, 24, copper, 24), 262, 106, -345), at(cyl(21, 8, 24, copper, 24), 262, 240, -345), tube([[half, 550, ZC], [290, 520, ZC], [296, 330, ZC], [290, 110, -370], [262, 76, -345], [262, 110, -345]], 8, hot, 60, 8));
  const narrow = group(at(helix(40, 13, 4, 4.5, { accent: 2 }), 262, 268, -345), tube([[262, 262, -345], [262, 272, -345], [285, 274, -345], [302, 270, -345]], 4.5, { accent: 2 }, 24, 8), tube([[302, 320, -345], [326, 340, -388], [326, 420, -398], [326, 1380, -398], [322, 1462, -385], [290, 1470, -300]], 4.5, { accent: 2 }, 90, 8));
  const back = group(tube([[280, 1225, -290], [318, 1222, -330], [342, 1190, -392], [342, 1100, -398], [342, 420, -398], [342, 250, -385], [300, 130, -330], [225, 112, CZ - 50]], 11, cold, 110, 10));
  const fins = group(tube(zig(6, i => 1470 - i * 48, 8, -290).map(([x, y, z]) => [x * .96, y, z]), 9, cold, 260, 8), many(g(9, 290, 62), each(15, i => [-224 + i * 32, 1205, -290]), cold), both.map(s => b(8, 310, 70, s * 244, 1196, -290, steel)));
  const heater = group(tube([[-250, 1330, -246], [-250, 1206, -246], [-230, 1198, -246], [230, 1198, -246], [250, 1206, -246], [250, 1330, -246]], 8, { kind: KIND.signal }, 90, 8), both.map(s => b(30, 26, 20, s * 250, 1330, -246, trim)));

  // The fan pushes the cold air through the cover into the freezer, and part of it down a duct into the larger room.
  const fan = group(b(150, 150, 14, 0, 1488, -290, steel), at(turn(cyl(26, 26, 40, dark, 24), P / 2, 0, 0), 0, 1563, -282), each(5, i => { const m = box(34, 46, 5, { accent: 2 }); m.geometry.translate(0, 18, 0).rotateY(.5); return at(turn(m, 0, 0, i * 2 * P / 5), 0, 1563, -238); }), at(turn(cyl(15, 15, 16, trim, 20), P / 2, 0, 0), 0, 1563, -244));
  const wall = extrude([[-300, 1192], [300, 1192], [300, 1648], [-300, 1648]], 10, white, [each(24, i => [Math.cos(i * P / 12) * 66, 1563 + Math.sin(i * P / 12) * 66])]);
  const cover = group(at(wall, 0, 0, -225), many(g(360, 10, 6), each(3, i => [0, 1215 + i * 24, -218]), trim));
  const duct = group(b(120, 700, 34, -220, 420, -313, { tone: .9 }), many(g(80, 16, 6), each(4, i => [-220, 520 + i * 150, -294]), trim), b(140, 70, 70, -220, 1060, -295, paint), b(110, 8, 60, -220, 1100, -296, { accent: 1 }));
  const control = group(at(slab(300, 46, 150, 12, paint), 90, 1082, 80), b(120, 20, 6, 20, 1096, 158, { kind: KIND.screen }), at(turn(cyl(20, 20, 16, trim, 20), P / 2, 0, 0), 170, 1105, 152), b(200, 8, 90, 90, 1074, 80, { kind: KIND.glass }));

  // The doors swing open to the left while the machine comes apart.
  const ease = t => { const s = Math.min(1, t / .6); return s * s * (3 - 2 * s); }, swing = p => ({ ...p, bend: t => p.node.rotation.set(0, -ease(t) * P * .56, 0) });
  /** The lid stays with its can, but lifts off, so that the motor can come out between them. */
  const lifts = (p, top, by) => { const o = k.pack(top); p.node.add(o); return { ...p, bend: t => { o.position.y = by * t; } }; };
  const HX = -355.5, HZ = FRONT + 8;
  return assembly({ id: 'refrigerator', name: 'Refrigerator', dims: [.711, 1.711, .822], parts: [
    part('Cabinet', 'steel, foam and plastic', cabinet, [0, 0, 0]),
    swing(part('Freezer door', 'two small shelves', freezerDoor, [HX, 1160, HZ], [0, 0, 60])),
    swing(part('Fridge door', 'for bottles', fridgeDoor, [HX, 30, HZ], [0, 0, 60])),
    part('Door seal', 'with a magnet inside', seal, [HX, 30, HZ - 8], [0, 0, 560]),
    part('Shelves', 'glass', food, [0, 0, 0], [860, 0, 0]),
    part('Vegetable drawer', 'keeps the air moist', drawer, [0, 0, 0], [860, -60, 0]),
    part('Control and light', 'sets the temperature', control, [0, 0, 0], [-110, -480, 110]),
    lifts(part('Compressor can', 'welded shut', can, [0, 0, 0], [1220, 0, -105]), lid, 520),
    part('Motor and pump', 'on four springs', motor, [0, 0, 0], [1220, 300, -105]),
    part('Water pan', 'dries by itself', pan, [0, 0, 0], [1220, 640, -105]),
    part('Hot coil', 'warms the kitchen', coil, [0, 0, 0], [420, 0, -1000]),
    part('Filter', 'catches water', filter, [0, 0, 0], [1500, 0, -100]),
    part('Narrow tube', 'less than 1 mm inside', narrow, [0, 0, 0], [1170, -60, -400]),
    part('Return pipe', 'back to the pump', back, [0, 0, 0], [1000, -100, -350]),
    part('Cold coil', 'takes up the heat', fins, [0, 0, 0], [750, 440, 0]),
    part('Ice melter', 'an electric heater', heater, [0, 0, 0], [750, 120, 0]),
    part('Fan', 'moves the cold air', fan, [0, 0, 0], [700, 720, 0]),
    part('Freezer back wall', 'hides the cold coil', cover, [0, 0, 0], [0, 0, 60]),
    part('Air duct', 'with a flap', duct, [0, 0, 0], [0, 0, 160]),
  ] });
};
