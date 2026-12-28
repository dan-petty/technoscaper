// Enigma I, the cipher machine of the German army, in millimeters.
// Published: the whole machine 280 mm wide, 340 mm deep and 150 mm high (Wikipedia); a rotor 101.6 mm across and 31.8 mm wide (Computer History Museum); 26 contacts on each side of a rotor.
// Not published, so in proportion from photos on Wikimedia Commons and in the Crypto Museum: the lid, the metal plate with its rows of keys and lamps, the plugs and the inside. The rotor follows the exploded view on Wikipedia.
// The wires inside a rotor and a reflector join their contacts in a real order: rotor I and reflector B as Wikipedia lists them.
// The clerk sits at +z. y = 0 is the table.
import { disc, rect, plan } from './plan.js';
export const meta = {
  id: 'enigma', name: 'Enigma cipher machine', tier: '1930s',
  caption: 'An Enigma I of the German army. Each key lights a lamp with another letter, and the rotors change the code after each key.',
  source: ['https://www.cryptomuseum.com/crypto/enigma/i/index.htm', 'https://en.wikipedia.org/wiki/Enigma_machine', 'https://en.wikipedia.org/wiki/Enigma_rotor_details'],
  view: { target: [0, .26, 0], height: 1.02, radius: .75 },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI, group = (...c) => k.group(...c.flat(9));
  const oak = { tone: .62 }, edge = { tone: .5 }, black = { tone: .06 }, paint = { tone: .16 }, tin = { tone: .88 }, brass = { tone: .8 }, white = { tone: .97 }, bakelite = { tone: .1 };
  const side = (pts, w, hint, holes = []) => { const f = q => q.map(([z, y]) => [-z, y]), m = extrude(f(pts), w, hint, holes.map(f)); m.geometry.rotateY(P / 2); return m; }, zcyl = (r, l, s = 20) => cyl(r, r, l, {}, s).geometry.rotateX(P / 2), xcyl = (r, l, s = 24) => cyl(r, r, l, {}, s).geometry.rotateZ(-P / 2);
  const quad = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

  // Wooden case: open at the top. The front wall has a flap on hinges, which hangs down here.
  const HW = 140, BACK = -170, FR = 170, WALL = 8, RIM = 112;
  const casing = group(at(box(280, 8, 340, oak), 0, 0, 0), [-1, 1].map(s => at(side([[BACK, 0], [FR, 0], [FR, 52], [BACK, RIM]], WALL, oak), s * (HW - WALL / 2), 0, 0)), at(box(264, RIM, WALL, oak), 0, 0, BACK + WALL / 2), at(box(264, 14, WALL, oak), 0, 0, FR - WALL / 2),
    [-1, 1].map(s => at(turn(group(washer(17, 13, 5, tin, 28), at(box(60, 5, 8, { tone: .3 }), 0, 0, 0)), 0, 0, s * -P / 2), s * HW, 62, -20)));
  const flap = group(at(box(264, 60, 7, oak), 0, -60, 0), at(box(40, 26, 2, tin), 0, -34, 4), at(turn(cyl(5, 5, 8, brass, 18), P / 2), 0, -20, 5), many(box(24, 12, 2), [[-90, -10, 4], [90, -10, 4]], brass), many(xcyl(2.4, 26), [[-103, 0, 3], [77, 0, 3]], brass));

  // Lid: a shallow box that stands open. It holds spare lamps, a green filter, two spare cables and the rules.
  const LH = 38, lid = turn(group(at(box(280, 6, 340, oak), 0, LH - 6, 170), [-1, 1].map(s => at(box(WALL, LH, 340, oak), s * (HW - WALL / 2), 0, 170)), at(box(264, LH, WALL, oak), 0, 0, WALL / 2), at(box(264, LH, WALL, oak), 0, 0, 340 - WALL / 2),
    at(box(150, .6, 84, white), 6, LH - 7, 205), many(box(126, .5, 1.6), Array.from({ length: 10 }, (_, i) => [6, LH - 7.6, 174 + i * 7]), { tone: .3, eachId: false }), at(box(156, 2, 46, { kind: KIND.glass, tone: .5 }), 6, LH - 9, 275), many(cyl(4, 4, 6, {}, 16), [[-82, LH - 13, 275], [94, LH - 13, 275]], tin),
    at(box(240, 4, 16, tin), 0, LH - 11, 318), many(revolve([[0, 0], [5, 0], [5, 8], [7, 13], [7, 18], [4, 23], [0, 24]], { crease: .8 }, {}, 16).geometry.rotateX(P), Array.from({ length: 10 }, (_, i) => [-108 + i * 24, LH - 11, 318]), { tone: .92 }),
    [60, 95].map((z, i) => [tube([[-96, LH - 16, z], [-60, LH - 13, z + 10], [0, LH - 13, z - 6], [60, LH - 13, z + 8], [96, LH - 16, z]], 2.6, { tone: .24 }, 50, 8), [-1, 1].map(s => at(box(22, 14, 18, bakelite), s * 106, LH - 22, z))])), 0, 0, 0);
  lid.rotation.x = -P / 2 - .16;

  // Rotor. Its axis is x. The spring pins are at the right side and the flat plates at the left.
  const RR = 50.8, RW = 31.8, CR = 35, ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ROTOR = 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', UKW = 'YRUHQSLDPXNGOKMIEBFZCWVJAT', ang = i => i * 2 * P / 26, ring = (r, i) => [r * Math.cos(ang(i)), r * Math.sin(ang(i))];
  const lay = (o, x) => at(turn(o, 0, 0, -P / 2), x, 0, 0), wheel = Array.from({ length: 104 }, (_, i) => { const a = i * P / 52, r = i % 4 < 2 ? RR : RR - 2.6; return [r * Math.cos(a), r * Math.sin(a)]; }), saw = Array.from({ length: 26 }, (_, i) => [ring(43, i), ring(38, i + .92)]).flat();
  const yz = (pts, w, hint, holes) => { const m = extrude(pts, w, hint, holes); m.geometry.rotateY(P / 2); return m; };
  /** open: the drum is a glass one, so that the wires show. */
  const rotor = open => group(at(yz(wheel, 5, { tone: .5 }, [disc(0, 0, 30, 32)]), 5, 0, 0), at(yz(saw, 4, { tone: .72 }, [disc(0, 0, 30, 32)]), 11.5, 0, 0), lay(washer(42, 39, 11, { tone: .93 }, 52), -9), many(box(5, 5, .5), ALPHA.split('').map((_, i) => { const a = ang(i); return [-3.5, 42.2 * Math.cos(a) - 2.5 * (Math.cos(a) > 0 ? 0 : 1), 42.2 * Math.sin(a)]; }).filter((_, i) => i % 26 === 0), black),
    open ? lay(washer(39.5, 37.5, 22, { kind: KIND.glass, tone: .9 }, 52), -12) : lay(cyl(38.5, 38.5, 22, { tone: .7 }, 52), -12), lay(washer(38.5, 6, 2, bakelite, 52), -14.2), lay(washer(38.5, 6, 2, bakelite, 52), 13.4), lay(washer(6, 4, RW + 6, brass, 24), -RW / 2 - 3),
    many(xcyl(2.4, .8, 12), ALPHA.split('').map((_, i) => [-14.9, ...ring(CR, i)]), brass), many(xcyl(1.5, 3, 10), ALPHA.split('').map((_, i) => [15.2, ...ring(CR, i)]), brass),
    open && ALPHA.split('').map((_, i) => { const j = ALPHA.indexOf(ROTOR[i]), a = ring(CR - 3, i), b = ring(CR - 3, j), m = [a[0] * .35 + b[0] * .35, a[1] * .35 + b[1] * .35]; return tube([[13.2, ...a], [9, a[0] * .92, a[1] * .92], [0, ...m], [-8, b[0] * .92, b[1] * .92], [-12, ...b]], .8, { tone: .3, accent: i % 3 ? 0 : 1 }, 24, 6); }));
  const AX = [-62, -26, 10], AY = 61.5, AZ = -106, shaft = group(at(turn(cyl(3.6, 3.6, 150, tin, 20), 0, 0, -P / 2), -105, 0, 0), lay(washer(9, 3.6, 8, tin, 24), -108));
  const pair = group(rotor(false), at(rotor(false), 36, 0, 0)), end = (w, hint) => lay(cyl(41, 41, w, hint, 52), 0);
  const reflector = group(lay(cyl(41, 41, 3, bakelite, 52), 8), lay(washer(41, 38.5, 17, { kind: KIND.glass, tone: .9 }, 52), -9), lay(cyl(41, 41, 2, { tone: .5 }, 52), -11), many(xcyl(2.4, .8, 12), ALPHA.split('').map((_, i) => [11, ...ring(CR, i)]), brass), ALPHA.split('').map((c, i) => { const j = ALPHA.indexOf(UKW[i]); if (j < i) return null; const a = ring(CR - 2, i), b = ring(CR - 2, j), f = .5 - .3 * Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1]) / 66); return tube([[8, ...a], [3, ...a], [-5, (a[0] + b[0]) * f, (a[1] + b[1]) * f], [3, ...b], [8, ...b]], .9, { tone: .3, accent: i % 3 ? 0 : 1 }, 24, 6); }));
  const entry = group(lay(cyl(41, 41, 9, bakelite, 52), 0), many(xcyl(2.4, .8, 12), ALPHA.split('').map((_, i) => [-.7, ...ring(CR, i)]), brass), tube([[9, -30, 0], [20, -40, 6], [24, -52, 24], [10, -58, 50]], 6, { tone: .7, accent: 2 }, 24, 10));

  // Metal plate. It slopes to the clerk. ROW: distance from its rear edge along the slope.
  const TILT = Math.atan2(58, 250), S = (o, u, z, h = 0) => at(o, u, h, z), plate = (...o) => at(turn(group(...o), TILT), 0, 118, BACK + 9), ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'], cx = (r, i) => (i - (ROWS[r].length - 1) / 2) * 25.5 + [0, 0, 0][r], LZ = [128, 146, 164], KZ = [198, 219, 240];
  const letters = f => ROWS.flatMap((w, r) => w.split('').map((c, i) => f(c, cx(r, i), r)));
  const HOLES = AX.map(x => rect(8, 52, 3, x, 64)), cover = plate(at(flat(quad(-131, 0, 131, 182), 3, paint, [...HOLES, ...letters((c, x, r) => disc(x, LZ[r], 8, 20)), ...AX.map(x => rect(7, 9, 1, x - 14, 74))]), 0, 0, 0), many(washer(9.4, 8, 1, {}, 22), letters((c, x, r) => [x, 3, LZ[r]]), { tone: .5 }), AX.map(x => at(flat(rect(12, 16, 1.5, x - 14, 74), 1.2, tin, [rect(7, 9, 1, x - 14, 74)]), 0, 3, 0)), at(box(104, 2, 8, tin), -26, 3, 24), many(cyl(2, 2, 1, {}, 10), [-70, 18].map(x => [x, 5, 24]), { tone: .5 }),
    S(at(flat([...Array.from({ length: 13 }, (_, i) => { const a = P + .5 + i * (P - 1) / 12; return [30 * Math.cos(a), 30 * Math.sin(a)]; }), ...Array.from({ length: 13 }, (_, i) => { const a = 2 * P - .5 - i * (P - 1) / 12; return [20 * Math.cos(a), 20 * Math.sin(a)]; })], .8, white), 0, 3, 0), 78, 92), S(turn(group(cyl(9, 9, 6, black, 24), at(box(9, 12, 34, bakelite), 0, 4, 0)), 0, .9), 78, 90, 3), many(revolve([[0, 0], [4, 0], [4, 5], [6, 6], [6, 11], [0, 12]], {}, {}, 18), [[114, 3, 74], [114, 3, 92]], tin),
    many(revolve([[0, 0], [7, 0], [7, 6], [4, 7], [4, 9], [0, 9]], {}, {}, 20), [[-120, 3, 164], [120, 3, 164]], { tone: .9 }), many(cyl(4, 4, .4, {}, 18), [[-120, 12, 164], [120, 12, 164]], { tone: .6, accent: 1 }));
  const LIT = 'E', lampboard = plate(at(flat(quad(-122, 114, 122, 178), 4, bakelite), 0, -26, 0), many(revolve([[0, 0], [4, 0], [4, 7], [6.4, 11], [6.4, 15], [3, 19], [0, 19.4]], { crease: .8 }, {}, 16), letters((c, x, r) => c !== LIT && [x, -22, LZ[r]]).filter(Boolean), { tone: .85 }), many(revolve([[0, 0], [4, 0], [4, 7], [6.4, 11], [6.4, 15], [3, 19], [0, 19.4]], { crease: .8 }, {}, 16), letters((c, x, r) => c === LIT && [x, -22, LZ[r]]).filter(Boolean), { tone: 1, accent: 1 }), at(flat(quad(-122, 116, 122, 176), .8, { tone: .9 }), 0, -2.4, 0), many(cyl(7.4, 7.4, .4, {}, 20), letters((c, x, r) => c === LIT && [x, -1.6, LZ[r]]).filter(Boolean), { tone: 1, accent: 1 }));
  const DOWN = 'Q', keys = plate(at(flat(quad(-131, 182, 131, 252), 3, paint, letters((c, x, r) => disc(x, KZ[r], 4, 14))), 0, -4, 0), at(box(262, 5, 3, paint), 0, -4, 183.5), at(box(262, 5, 3, paint), 0, -4, 208), at(box(262, 5, 3, paint), 0, -4, 229), letters((c, x, r) => at(group(cyl(2.4, 2.4, 40, tin, 10), at(cyl(8.6, 8.6, 4, tin, 26), 0, 40, 0), at(cyl(7.2, 7.2, .8, black, 24), 0, 43.6, 0), at(box(3, .3, 5, white), 0, 44.4, 0)), x, c === DOWN ? -30 : -24, KZ[r])), at(flat(quad(-122, 186, 122, 250), 3, bakelite), 0, -28, 0), many(box(9, 2, 22), letters((c, x, r) => [x, -33, KZ[r] - 6]), brass));

  // Plugboard at the front: a pair of holes for each letter, ten cables that swap twenty letters.
  const PX = (r, i) => (i - (ROWS[r].length - 1) / 2) * 27, PY = [56, 38, 20], where = c => { const r = ROWS.findIndex(w => w.includes(c)); return [PX(r, ROWS[r].indexOf(c)), PY[r]]; }, holesOf = ROWS.flatMap((w, r) => w.split('').flatMap((_, i) => [disc(PX(r, i), PY[r] + 4, 2.4, 12), disc(PX(r, i), PY[r] - 3, 1.8, 12)]));
  const board = group(extrude(rect(250, 62, 2, 0, 38), 6, bakelite, holesOf), many(box(4, 5, .4), ROWS.flatMap((w, r) => w.split('').map((_, i) => [PX(r, i) - 8, PY[r] - 2, 3])), white), many(zcyl(2.4, 10, 12), ROWS.flatMap((w, r) => w.split('').map((_, i) => [PX(r, i), PY[r] + 4, -13])), brass));
  const PAIRS = ['QW', 'EA', 'RD', 'TG', 'ZH', 'UK', 'IO', 'PY', 'XV', 'BM'], plugs = PAIRS.flatMap(([a, b], n) => { const p = where(a), q = where(b), z = 6, f = 22 + n % 3 * 5, plug = ([x, y]) => group(at(box(11, 15, 18, bakelite), x, y - 7, z + 6), many(zcyl(2.2, 9, 12), [[x, y + 4, z - 8]], brass), many(zcyl(1.6, 9, 12), [[x, y - 3, z - 8]], brass)); return [plug(p), plug(q), tube([[...p, z + 14], [p[0], p[1] - 4, z + f], [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 9 - n % 3 * 3, z + f + 6], [q[0], q[1] - 4, z + f], [...q, z + 14]], 2, { tone: .3, accent: n % 2 ? 0 : 2 }, 36, 8)]; });
  const battery = group(box(26, 62, 62, { tone: .8 }), at(box(26.6, 26, 62.6, { tone: .4 }), 0, 18, 0), many(box(1.4, 12, 7), [[0, 62, -18], [0, 62, 18]], brass));

  return assembly({ id: 'enigma', name: 'Enigma cipher machine', dims: [.28, .15, .34], parts: [
    part('Lid', 'It holds spare lamps, spare cables, a green filter and the rules for use.', lid, [0, RIM, BACK], [0, 90, -110]),
    part('Case', 'A wooden box, so that soldiers could carry the machine.', casing, [0, 0, 0]),
    part('Cover plate', 'A metal plate with windows. Each window shows one mark of a rotor.', cover, [0, 0, 0], [0, 420, 0]),
    part('Reflector', 'It joins the letters in pairs and sends the current back through the rotors on another way.', reflector, [-90, AY, AZ], [0, 170, 0], [-230, 170, 0]),
    part('Shaft', 'The three rotors sit on it. The clerk pulls it out to change them.', shaft, [0, AY, AZ], [0, 170, 0], [-170, 170, 70]),
    part('Rotors', 'Each one swaps all letters in its own way. They turn while the clerk types.', pair, [AX[0], AY, AZ], [0, 170, 0], [-110, 170, 0]),
    part('Open rotor', 'Inside, 26 wires join the contacts of one side to those of the other in a mixed order.', rotor(true), [AX[2], AY, AZ], [0, 170, 0], [30, 170, 0]),
    part('Entry disc', 'A fixed disc. It passes the current from the keys to the first rotor and later from the rotor to the lamps.', entry, [30, AY, AZ], [0, 170, 0], [130, 170, 0]),
    part('Battery', 'It gives 4.5 volts for the lamps. The keys and the rotors move by the force of the finger.', battery, [104, 9, -120], [0, 170, 0], [150, 170, 0]),
    part('Lamp board', 'One small lamp for each letter. The lit one is the letter to write down.', lampboard, [0, 0, 0], [0, 190, 0]),
    part('Keyboard', 'Twenty-six keys. Each press first turns a rotor and then closes a switch.', keys, [0, 0, 0], [0, 110, 0], [0, 110, 70]),
    part('Plugboard', 'Two holes for each letter. Without a cable a letter goes straight on.', board, [0, 0, FR - 20], [0, 0, 90]),
    part('Plug cables', 'Each cable swaps two letters.', group(plugs), [0, 0, FR - 20], [0, 0, 190]),
    part('Front flap', 'It covers the plugs while the machine is in use.', flap, [0, 14, FR + 4], [0, 0, 260]),
  ] });
};
