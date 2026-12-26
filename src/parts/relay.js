// The British Post Office 3000 type relay, in millimeters. The coil lies along x, the armature is at +x and the soldering tags are at -x.
// No overall size is printed on the pages below. The scale comes from the photograph of a relay with a slug, taken as the 1 inch (25.4 mm) slug of the three listed lengths (0.5, 1 and 1.5 inches).
// In that photograph the relay is about 93 mm long and 49 mm high. The width is an estimate from the other photographs. Contacts: two sets of nine springs, three change-overs in each.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'relay', name: 'Telephone relay', tier: '1930s',
  caption: 'The 3000 type relay of the British Post Office: a small current in the coil moves a stack of switches. Exchanges used it, and so did an early computer.',
  source: ['https://www.britishtelephones.com/relay3000.htm', 'https://www.dfrtelecoms.org.uk/relay.htm', 'https://inria.hal.science/hal-01455261/document'],
  view: { height: .25, radius: .27, target: [.02, .034, -.04] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, ball, washer, revolve, many, tube, helix, extrude, weld, assembly } = k, { flat, part } = plan(k), P = Math.PI;
  const X = o => turn(o, 0, 0, -P / 2), C = 12.9, iron = { tone: .78 }, dark = { tone: .12 }, brass = { tone: .66 }, silver = { tone: .9 }, YT = 28.3;
  /** Plate in y and z of thickness h, from x = 0 on. The outline is [z, y]. */
  const plate = (pts, h, hint, holes = []) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateY(P / 2).translate(h / 2, 0, 0); return m; };
  const side = (pts, w, hint) => extrude(pts, w, hint);
  /** Cheese head screw with a slot, head on y = 0. */
  const screw = (r, h, hint = brass) => group(cyl(r, r, h * .72, hint, 20), [-1, 1].map(s => at(flat([...arc(0, 0, r, .22, P - .22, 10)].map(([x, z]) => [x, z * s]), h * .28, hint), 0, h * .72, 0)));

  const core = group(at(X(cyl(4, 4, 63, iron, 32)), -27, 0, 0), at(X(cyl(3.1, 3.1, 11, { tone: .6 }, 24)), -38, 0, 0), at(X(many(washer(3.3, 3, .3).geometry, Array.from({ length: 12 }, (_, i) => [0, i * .85, 0]), { tone: .5 })), -37.8, 0, 0),
    at(plate([...rect(25, 24.4, 2.4, 0, -.5)], .9, dark, [disc(0, 0, 4, 28)]), 34.4, 0, 0), at(X(cyl(8.4, 8.4, 2.1, { tone: .92 }, 44)), 35.3, 0, 0), at(plate(rect(3, 13, .3, -10.4, -1), .15, { tone: .97 }), 35.3, 0, 0));
  const turns = 32, winding = group(at(X(revolve([[4.3, 0], [10.6, 0], [10.6, 33], [4.3, 33]], {}, { tone: .5, accent: 1 }, 56)), -23, 0, 0), at(X(many(washer(11.05, 10.4, .62, {}, 48).geometry, Array.from({ length: turns }, (_, i) => [0, .2 + i * 1.02, 0]), { tone: .62, accent: 1 })), -23, 0, 0),
    at(plate([...rect(25, 24.6, 1)], 3.4, dark, [disc(0, 0, 4.1, 28)]), -26.4, 0, 0),
    many(box(13, .5, 2.2), [-8, -4, 0, 4, 8].map(z => [-32.4, -10.6, z]), silver), many(washer(1.5, .6, .52, {}, 16).geometry, [-8, -4, 0, 4, 8].map(z => [-39.4, -10.6, z]), silver),
    [-8, 8].map(z => tube([[-26.6, -10.2, z], [-24.4, -10.6, z * .9], [-22.6, -9.6, z * .62], [-21.4, -9.2, z * .5]], .35, { tone: .7, accent: 1 }, 14, 6)));
  const slug = at(X(washer(11.1, 4.2, 24.4, { tone: .55 }, 56)), 10.1, 0, 0);
  const yoke = group(side([[-30.9, 7.2], [-26.6, 7.2], [-26.6, 24.7], [36.2, 24.7], [37.4, 26.9], [35.8, YT], [-28.9, YT], [-30.3, 27.7], [-30.9, 26.3]], 26, iron), many(washer(1.9, 1.1, .16, {}, 18), [[-29, YT, -7.4], [-19.5, YT, -7.4], [-10, YT, -7.4], [-29, YT, 7.4], [-19.5, YT, 7.4], [-10, YT, 7.4]].map(([x, y, z]) => [x + 1.4, y, z]), { tone: .3 }));
  const nut = X(group(cyl(6.2, 6.2, 1, iron, 28), washer(3.5, 3.2, 6.6, brass, 28), at(cyl(3.5, 3.5, 5, brass, 28), 0, -6.0, 0), at(turn(screw(3.5, 3, brass), P), 0, -6, 0)));

  // Armature: a bent plate. Its front half hangs before the pole face, its back half reaches under the springs with two fingers.
  const front = [[-9.6, 31.4], [9.6, 31.4], [10.2, 27], [8.6, 10], ...arc(0, 10.4, 8.6, 0, -P, 16), [-10.2, 27]];
  const armature = group(at(plate(front, 2.4, { tone: .86 }, [disc(0, C, 1.5, 18), rect(2.6, 5, 1.2, 0, 27.6)]), 38.3, 0, 0), side([[40.7, 31.3], [38.4, 33.6], [35.2, 32.9], [31.6, 30.7], [29.5, 30.4], [29.5, 28.9], [32, 28.9], [36, 31], [38.3, 31.3]], 19.2, { tone: .86 }),
    [-7.4, 7.4].map(z => at(box(15, 1.5, 8, { tone: .86 }), 22.4, 28.9, z)), [-7.4, 7.4].map(z => at(cyl(1.7, 1.7, .7, dark, 16), 19.8, 30.4, z)),
    at(X(group(cyl(1.4, 1.4, 6.4, brass, 20), at(cyl(3, 3, 1.8, brass, 6), 0, 3.3, 0), at(cyl(2.3, 2.3, 1.6, brass, 20), 0, 6.4, 0))), 37.9, C, 0));
  const retain = turn(group(cyl(.9, .9, 9, brass, 14), at(washer(2.7, .9, .6, iron, 24), 0, 2.1, 0), at(helix(1.6, .82, 4, .3, { tone: .35 }), 0, 2.9, 0), at(cyl(2.4, 2.4, 3.2, brass, 24), 0, 6.4, 0), at(many(washer(2.52, 2.3, .3, {}, 24), [0, .7, 1.4, 2.1].map(y => [0, y, 0]), { tone: .35 }), 0, 6.6, 0), at(box(4.8, .5, .7, dark), 0, 9.55, 0)), 0, 0, -.42);

  // Two sets of nine springs. Every third spring is moved by the armature, the others rest on the steps of the buffer block.
  const N = 9, pitch = 1.62, y0 = 31.6, lv = i => y0 + i * pitch, Z = [-7.4, 7.4], F = [-1, 1];
  const buffer = group(side([[-3, YT], [12, YT], [12, 31], [25.6, 31], [25.6, 47], [18, 47], [12, 49.2], [8, 46.6], [-3, 46.6]], 4.4, { tone: .98 }), many(box(2.6, .8, 23), Array.from({ length: N }, (_, i) => i).filter(i => i % 3 !== 1).map(i => [24.3, lv(i) - .84, 0]), { tone: .98 }), [.6, 7].map(x => at(screw(1.7, 1.8), x, 46.6, 0)));
  const blade = flat([[-37, -4.2], [22, -4.2], [32, -4.2], [32, -.5], [23, -.5], [23, .5], [32, .5], [32, 4.2], [-37, 4.2]], .36, { tone: .84 }, [disc(19.8, 0, 1.5, 14)]).geometry;
  const fan = i => (i - 4) * .55, tag = (i, z) => k.bar([-36.9, lv(i) + .18, z], [-46.6, lv(i) + fan(i), z], .62, { tone: .84 }, 8);
  const all = f => Z.flatMap(z => Array.from({ length: N }, (_, i) => f(i, z))), dome = [];
  all((i, z) => { const c = i % 3; for (const s of F) { if (c > 0) dome.push([30.3, lv(i) - .02, z + s * 2.35]); if (c < 2) dome.push([30.3, lv(i) + .38, z + s * 2.35]); } });
  const springs = group(many(blade, all((i, z) => [0, lv(i), z]), { tone: .84 }), all((i, z) => tag(i, z)), many(box(29, pitch - .4, 10.4), all((i, z) => [-19.5, lv(i) + .38, z]), { tone: .3 }), many(box(29, lv(0) - YT, 10.4), Z.map(z => [-19.5, YT, z]), { tone: .7 }),
    many(cyl(.62, .62, .62, {}, 14).geometry.translate(0, -.31, 0), dome, { kind: KIND.signal, tone: .6 }), many(cyl(.8, .8, lv(7) - y0 + 1.2, {}, 12), Z.map(z => [19.8, lv(0) - .4, z]), dark), many(cyl(1.35, 1.35, .5, {}, 14), Z.flatMap(z => [1, 4, 7].map(i => [19.8, lv(i) - .5, z])), { tone: .95 }));
  const top = lv(8) + pitch - .02, clamp = group(Z.map(z => group(at(box(29, 1.1, 10.4, iron), 0, 0, z), F.map(s => at(box(29, 1.5, 1, iron), 0, 1.1, z + s * 4.7)), [-9.5, 0, 9.5].map(x => at(screw(2.2, 2), x, 1.1, z)))));

  return assembly({ id: 'relay', name: 'Telephone relay', dims: [.093, .05, .026], parts: [
    part('Clamping screws', 'Three screws in each set press the springs and their insulation together and hold them on the yoke.', clamp, [-19.5, top, 0], [0, 104, 0]),
    part('Contact springs', 'Two stacks of thin metal springs with small silver points. They open and close the circuits.', springs, [0, 0, 0], [0, 76, 0]),
    part('Buffer block', 'A white molded block with steps. The springs that do not move rest on them.', buffer, [0, 0, 0], [0, 42, 0]),
    part('Yoke', 'An L-shaped piece of soft iron. It leads the magnetism from the back of the coil to the armature.', yoke, [0, 0, 0], [0, 27, 0]),
    part('Coil nut', 'Holds the core and the yoke together at the back.', nut, [-31.9, C, 0], [-34, 0, 0]),
    part('Winding', 'Many turns of thin copper wire. A small current here makes the core a magnet.', winding, [0, C, 0]),
    part('Copper slug', 'A thick copper ring on the core that makes this relay slow on purpose.', slug, [0, C, 0], [36, 0, 0]),
    part('Core', 'A rod of soft iron with a wide end, the pole face, which pulls the armature.', core, [0, C, 0], [108, 0, 0]),
    part('Armature', 'The moving part. The magnet pulls its front plate, and its two fingers lift the springs.', armature, [0, 0, 0], [152, 0, 0]),
    part('Retaining screw', 'A screw with a small spring that keeps the armature on the edge of the yoke.', retain, [35.8, 27.6, 0], [152, 24, 0]),
  ] });
};
