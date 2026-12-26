// The second selector of the Automatic Electric Company of Chicago (Strowger system, about 1911), in millimeters. The shapes follow figures 380 and 391 to 393 of the Cyclopedia of Telephony and Telegraphy, volume 2.
// The book gives no sizes. The scale is that of a close relative, a two-motion group selector of 1920 to 1926 in the Science Museum Group (1926-480), listed as 422 x 170 x 200 mm; all parts are in proportion to that height in the photographs.
// The wiring and the small springs are simplified. The shaft stands on level 6 and contact 7, as in the example of the book (figure 380). x: across the switch, z: towards the front, where the shaft is.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'stepswitch', name: 'Step-by-step switch', tier: '1910s',
  caption: 'A Strowger selector of about 1911: a shaft that climbs one step for each pulse of the dial and then turns to a free path.',
  source: ['https://www.gutenberg.org/ebooks/33437', 'https://archive.org/details/automatictelepho00smit'],
  view: { height: .7, radius: .5, target: [0, .235, .03] },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(...c.flat(9)), P = Math.PI, Y0 = 40;
  const brass = { tone: .84 }, nickel = { tone: .93 }, iron = { tone: .42 }, cloth = { tone: .1 }, rubber = { tone: .14 }, silk = { tone: .3 };
  const STEP = 3.6, LIFT = 6 * STEP, FAN = j => -P / 2 + (j - 5.5) * .216, BANKS = [15, 63, 112], first = 3.4;
  const pinZ = (x, y, z0, z1, r, h = nickel, s = 14) => at(turn(cyl(r, r, z1 - z0, h, s), P / 2), x, y, z0), pinX = (x0, x1, y, z, r, h = nickel, s = 14) => at(turn(cyl(r, r, x1 - x0, h, s), 0, 0, -P / 2), x0, y, z);
  const screwZ = (x, y, z, r = 4) => [pinZ(x, y, z, z + 2, r, nickel, 6), at(box(r * 1.5, .9, .3, { tone: .05 }), x, y - .4, z + 2.1)], screwY = (x, y, z, r = 3) => [at(cyl(r, r, 2, nickel, 16), x, y, z), at(box(r * 1.6, .3, .8, { tone: .05 }), x, y + 1.9, z)];
  /** Coil on y = 0: a core, two heads and a winding under black cloth. */
  const coil = (r, h, wind = cloth) => group(cyl(3.6, 3.6, h + 2.4, iron, 16), washer(r + 1, 3.6, 2, rubber, 36), at(washer(r, 3.6, h - 4, wind, 36), 0, 2, 0), at(washer(r + 1, 3.6, 2, rubber, 36), 0, h - 2, 0), many(washer(r + .25, r - .5, .5).geometry, Array.from({ length: Math.floor((h - 8) / 3) }, (_, i) => [0, 5 + i * 3, 0]), { tone: wind.tone + .16 }));

  // Contact bank: ten rows of ten brass contacts between layers of insulation, in an arc around the shaft.
  const HALF = 1.42, sector = (r0, r1, h = HALF) => [...arc(0, 0, r1, -P / 2 - h, -P / 2 + h, 40), ...arc(0, 0, r0, -P / 2 - h, -P / 2 + h, 28).reverse()], rods = [-46, 46].map(x => [x, -14]), holes = rods.map(([x, z]) => disc(x, z, 5.1, 16));
  const bank = hint => { const c = []; for (let i = 0; i < 10; i++) for (let j = 1; j <= 10; j++) { const a = FAN(j), m = 51 + (j % 2 ? 1.5 : -1.5); c.push([m * Math.cos(a), first + i * STEP - .35, m * Math.sin(a), P / 2 - a]); }
    return group(Array.from({ length: 11 }, (_, i) => at(flat(sector(31, 61), 2.6, { tone: i % 2 ? .1 : .16 }, holes), 0, first - STEP / 2 - 1.3 + i * STEP, 0)), at(flat(sector(31.4, 60.6), 36, { tone: .06 }, holes), 0, first - STEP / 2, 0), many(box(2.6, .7, 48), c, hint), [-1.4, first + 9.5 * STEP + 1.3].map(y => at(flat(sector(33, 59.5), 1.4, brass, holes), 0, y, 0)),
      [-.95, -.48, 0, .48, .95].map(d => { const a = -P / 2 + d; return screwY(46 * Math.cos(a), first + 9.5 * STEP + 2.7, 46 * Math.sin(a), 2.4); }), rods.map(([x, z]) => at(washer(8, 5.1, 3.2, brass, 24), x, first + 9.5 * STEP + 2.7, z))); };

  // Frame: a back plate that hangs in the rack, two bearings for the shaft, a web on the left, the rods for the banks and a shelf for the relays.
  const bearing = (h, arms) => flat([...(arms ? [[-56, -22], [-30, -26], [-26, -122], [26, -122], [30, -26], [56, -22], [56, -6], [14, -4]] : [[-26, -122], [26, -122], [26, -34], [13, -6]]), ...arc(0, 2, 12, 0, P, 12), ...(arms ? [[-14, -4], [-56, -6]] : [[-13, -6], [-26, -34]])], h, brass, [disc(0, 0, 3.6, 16), arms ? rect(30, 40, 4, 0, -66) : rect(30, 26, 4, 0, -58)]);
  const slot = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], ...arc(x, y + h, w / 2, 0, P, 8)];
  const frame = group(at(extrude([[-25, 132], [25, 132], [25, 330], [-25, 330]], 6, brass, [slot(0, 132.5, 8, 9), slot(0, 304, 8, 12), disc(-14, 316, 2), disc(14, 316, 2)]), 0, 0, -125), at(bearing(6, 1), 0, 155, 0), at(bearing(5), 0, 325, 0),
    at(turn(extrude([[20, 161], [122, 161], [122, 325], [34, 325], [30, 300], [44, 268], [44, 214], [24, 190]], 4, { tone: .74 }, [[[54, 176], [112, 176], [112, 204], [54, 204]], [[56, 222], [112, 222], [112, 312], [56, 312]]]), 0, P / 2, 0), -28, 0, 0),
    rods.map(([x, z]) => [at(cyl(5, 5, 155, nickel, 20), x, 0, z), at(cyl(5.8, 5.8, 5, { tone: .6 }, 6), x, 161, z)]), at(washer(8, 3.6, 5, brass, 28), 0, 150, 0), at(washer(8, 3.6, 5, brass, 28), 0, 330, 0),
    at(flat(rect(158, 112, 4, -32, -80), 4, nickel, [disc(0, 0, 6)]), 0, 340, 0), at(box(50, 10, 8, brass), 0, 330, -118), [-18, 18].map(x => at(box(8, 10, 8, brass), x, 330, -60)),
    at(box(64, 9, 7, { tone: .2 }), 0, 262, -135.1), many(box(1.2, 16, 3), Array.from({ length: 10 }, (_, i) => [-27 + i * 6, 259, -140]), nickel), [-14, 14].map(x => at(turn(cyl(3.5, 3.5, 2, nickel, 6), -P / 2), x, 266, -138.6)), [-10, 10].flatMap(x => [180, 292].map(y => at(turn(cyl(4, 4, 2.5, nickel, 6), -P / 2), x, y, -128))));

  // Relays on the shelf: coil, iron frame, armature on top and a pile of contact springs.
  const relay = (n = 3) => group(at(coil(15, 58), 0, 2, 0), at(box(18, 2, 38, nickel), 0, 0, -4), at(box(18, 62, 2.4, nickel), 0, 0, -21), at(box(20, 2.4, 40, nickel), 0, 63, -3), at(box(10, 8, 8, rubber), 0, 38, -27), Array.from({ length: n }, (_, i) => [at(box(3, 40, .7, brass), -4 + i * 4, 32, -25 - i * 1.6), at(box(3, 34, .7, brass), -4 + i * 4, 36, -30)]), at(turn(cyl(3, 3, 2, brass, 6), 0, 0, 0), 0, 65.4, 0));
  const relays = group([[-86, -72], [-32, -102], [22, -102], [-32, -50]].map(([x, z]) => at(relay(), x, 0, z)), tube([[-86, 1, -110], [-60, 2, -134], [-10, 2, -138], [30, 0, -136], [40, -20, -132], [42, -80, -130], [38, -150, -128], [26, -176, -128]], 3.4, silk, 60, 10), [[22, -86], [30, -120]].map(([x, z]) => tube([[x + 14, 4, z], [48, 2, z - 6], [44, -14, -126], [42, -40, -131]], 1.3, { tone: .6 }, 30, 6)));

  // Vertical magnet: two coils pull a lever, and its pawl lifts the shaft by one tooth.
  const RACK = 249 + LIFT, vmag = group([-13, 13].map(x => at(coil(11.5, 42), x, 278, -92)), at(box(46, 5, 24, iron), 0, 320, -92), at(box(44, 5, 24, nickel), 0, 270, -92), at(extrude([[-104, 0], [-78, 0], [-40, -5], [-16, -5], [-16, 0], [-40, 1], [-78, 6], [-104, 6]].map(([a, b]) => [-a, b]).reverse(), 10, nickel).rotateY(P / 2), 0, 266, 0), pinX(-22, 22, 268, -40, 3), at(box(10, 5, 9, nickel), 0, 261, -13), at(turn(box(5, 16, 3, { tone: .7 }), .16), 0, 263, -10.6), tube([[0, 268, -50], [0, 256, -52], [0, 246, -56]], 1.2, brass, 12, 6));
  // Rotary magnet: the same movement on its side.
  const rmag = group([-13, 13].map(x => at(turn(coil(11.5, 46), P / 2), x, 214, -112)), at(box(46, 24, 5, iron), 0, 202, -117), at(box(44, 26, 4, nickel), 0, 201, -62), at(box(8, 8, 40, nickel), 17, 210, -62 + 20), at(box(6, 8, 26, nickel), 14, 210, -12), at(turn(box(3, 7, 9, { tone: .7 }), 0, -.7, 0), 10.6, 210.5, -.6), pinX(-22, 22, 229, -62, 2.6));

  // Shaft with the vertical ratchet, the long rotary ratchet and the cup with the return spring.
  const teeth = []; for (let i = 0; i < 11; i++) teeth.push([7.2, i * STEP], [7.2, i * STEP + .9], [4.6, i * STEP + 1.4], [4.6, (i + 1) * STEP]);
  const saw = Array.from({ length: 44 }, (_, i) => { const a = i * P / 22, r = i % 2 ? 7.4 : 9.4; return [r * Math.cos(a), r * Math.sin(a)]; });
  const shaft = group(at(cyl(3.2, 3.2, 372, nickel, 24), 0, 8 + LIFT, 0), at(revolve([[3.2, 0], ...teeth, [3.2, 11 * STEP]], { crease: .95 }, { tone: .8 }, 36), 0, RACK, 0), at(flat(saw, 42, { tone: .72 }, [disc(0, 0, 3.1, 16)]), 0, 204, 0), at(cyl(6, 6, 6, brass, 28), 0, 198, 0), at(cyl(6, 6, 5, brass, 28), 0, 246, 0), at(revolve([[3.2, 0], [13, 0], [13, 12], [11.6, 12], [11.6, 1.4], [3.2, 1.4]], {}, brass, 40), 0, 350, 0), at(turn(tube(Array.from({ length: 97 }, (_, i) => { const a = i * P / 12, r = 4 + i * .073; return [r * Math.cos(a), 0, r * Math.sin(a)]; }), .6, { tone: .3 }, 240, 6), 0, 0, 0), 0, 361, 0), at(cyl(5, 5, 6, brass, 6), 0, 366, 0));

  // Wipers: one pair of springs for each bank, clamped on the shaft and insulated from it.
  const wiper = y => group(at(washer(7, 3.3, 12, rubber, 28), 0, y - 9, 0), at(washer(8.4, 3.3, 4, { tone: .8 }, 28), 0, y - 2, 0), at(turn(group([-1, 1].map(s => [at(extrude([[6, -4], [18, -3], [27, -1.8], [30.6, -1.2], [30.6, 1.2], [27, 1.8], [18, 3], [6, 4]], .5, { kind: KIND.signal, tone: .6 }).rotateX(P / 2), 0, s * .68, 0)])), 0, -FAN(7), 0), 0, y, 0), pinZ(0, y - 5, 6, 10, 2, brass, 6));
  const WY = BANKS.map(y => y + first + 5 * STEP), wipers = group(WY.map(wiper));

  // Double dog: one finger in the vertical ratchet, one in the rotary ratchet.
  const dog = group(at(cyl(2.4, 2.4, 128, nickel, 16), -21, 197, 6), [[-17, 210], [-17, 262]].map(([, y], i) => at(flat([[-26, 2], [-18, 0], [i ? -7.4 : -9.2, -1.5], [i ? -7 : -8.6, 1], [-16, 6], [-18, 11], [-26, 10]], 5, { tone: .7 }), 0, y, 0)), at(box(3, 57, 8, { tone: .7 }), -24.4, 210, 6), at(box(12, 8, 4, brass), -21, 189, 6), at(box(8, 32, 4, brass), -21, 161, 6), tube([[-23, 240, 10], [-26, 240, 20], [-30, 236, 12], [-28, 230, 8]], .7, { tone: .3 }, 20, 6));
  // Release magnet on the left side of the frame.
  const release = group(at(turn(coil(14, 40), 0, 0, P / 2), -34, 296, -64), at(box(4, 34, 30, iron), -32, 279, -64), at(box(42, 3, 24, nickel), -54, 311, -64), at(box(3, 36, 26, nickel), -77.4, 278, -64), at(box(44, 7, 3, nickel), -55, 276, -49), at(box(3, 7, 53, nickel), -33.5, 276, -22), at(box(8, 7, 3, nickel), -30, 276, 3));

  // Side switch: an arm with four wipers that steps over three positions and passes the line on.
  const side = group(at(box(5, 30, 60, { tone: .7 }), 31, 163, -78), many(box(20, .9, 3), [0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => [43, 168 + r * 6, -88 + c * 10])), brass), at(box(12, 27, 34, rubber), 39, 164, -78), at(cyl(2.6, 2.6, 38, nickel, 16), 50, 159, -44), at(cyl(5.5, 5.5, 28, rubber, 24), 50, 163, -44), many(box(3.4, .8, 34).geometry.translate(0, 0, -17), [0, 1, 2, 3].map(r => [50, 169 + r * 6, -44, -.06]), nickel), at(box(26, 4, 12, brass), 42, 159, -44), at(box(26, 3, 12, brass), 42, 194, -44), at(box(5, 38, 12, brass), 31, 159, -44), tube([[52, 192, -40], [56, 192, -30], [44, 190, -26], [34, 188, -36]], .8, { tone: .4 }, 30, 6));

  // Cords from the wipers, around the banks and up to the frame.
  const cords = group([-1, 0, 1].map((s, i) => tube([[s * 1.6 + 5, WY[i] - 5, 9], [s * 2 + 6, WY[i] - 12, 14], [s * 3 + 4, 20, 17], [s * 3 + 2, -10, 10], [s * 3, -30, -18], [s * 3, -34, -46], [s * 3, -20, -78], [s * 3, 20, -100], [s * 3, 80, -106], [s * 3, 154, -106]], 1.7, silk, 90, 8)), at(box(14, 5, 8, brass), 0, 150, -106), at(box(13, 4, 5, { tone: .7 }), 0, 80, -106));

  return assembly({ id: 'stepswitch', name: 'Step-by-step switch', dims: [.17, .46, .2], parts: [
    part('Relays', 'Small magnets with contacts. They pass the pulses to the right magnet of the switch.', relays, [0, Y0 + 344, 0], [0, 110, 0]),
    part('Frame', 'A brass frame that hangs in a rack and holds all the parts in line.', frame, [0, Y0, 0]),
    part('Vertical magnet', 'Each pulse of a dialed digit lifts the shaft by one step.', vmag, [0, Y0, 0], [175, 0, 0]),
    part('Rotary magnet', 'Turns the shaft from contact to contact until it finds a free path.', rmag, [0, Y0, 0], [190, 0, 0]),
    part('Release magnet', 'Frees the shaft at the end of the call.', release, [0, Y0, 0], [-120, 0, 0]),
    part('Double dog', 'Two fingers that hold the shaft at its height and at its angle.', dog, [0, Y0, 0], [0, 0, 90]),
    part('Shaft', 'Climbs and turns. Its upper teeth are for the height, its lower teeth for the angle.', shaft, [0, Y0, 0], [0, 0, 180]),
    part('Side switch', 'Steps on when a part of the work is done, and gives the line to the next part.', side, [0, Y0, 0], [60, 0, 0]),
    part('Wipers', 'Springs on the shaft that touch one contact in each bank. The call goes through them.', wipers, [0, Y0, 0], [0, 0, 290]),
    part('Wiper cords', 'Soft wires that follow the wipers up and around.', cords, [0, Y0, 0], [0, -30, 0], [0, -30, 290]),
    part('Contact banks', 'Three banks with ten rows of ten contacts. Two carry the call, and the top one shows which paths are in use.', group([0, 1, 2].map(i => at(bank({ tone: .85 }), 0, BANKS[i], 0))), [0, Y0, 0], [0, -185, 0]),
  ] });
};
