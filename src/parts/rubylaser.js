// The first laser, built by Theodore Maiman at Hughes Research Laboratories in 1960, in millimeters. The axis lies along x, and the beam leaves towards +x.
// Published: a ruby of 10 mm by 20 mm with silvered ends, a hole of 1 mm in one of them, a GE FT-506 flash lamp with three turns and a polished aluminum cylinder.
// All other sizes are measured in the photo of the taken-apart laser by Guy Immega, with the ruby as the scale. The body is drawn cut open.
import { arc, disc, plan } from './plan.js';
export const meta = {
  id: 'rubylaser', name: 'Ruby laser', tier: '1960s',
  caption: 'The first laser, made by Theodore Maiman in 1960. A flash of white light goes in, and a pulse of red light comes out. Its body is cut open here.',
  source: ['https://www.hrl.com/lasers/pdfs/maiman_work.pdf', 'https://commons.wikimedia.org/wiki/File:5_Maiman_Laser_Components.jpg'],
  view: { height: .245, radius: .28, target: [-.024, .053, 0] },
};
export default k => {
  const { group, at, turn, cyl, washer, revolve, many, tube, bar, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI, Y = 27;
  const lie = o => turn(o, 0, 0, -P / 2), open = P * .56, cut = { open, start: -P / 4 - open / 2 }; // a shape on the y axis turns onto x; the opening looks up and to the front
  const metal = { tone: .78 }, wall = (r, R, a, b, hint, o = cut) => lie(revolve([[r, a], [R, a], [R, b], [r, b]], o, hint, 72));
  // Plate across the axis with a slot at the front for the end of the lamp. In the outline, x is the height and z the depth.
  const slotted = (R, h, hint, hole) => { const a = Math.asin(4.6 / R); return lie(flat([...arc(0, 0, R, P / 2 + a, 2.5 * P - a, 60), [4.6, 5.9], [-4.6, 5.9]], h, hint, hole ? [disc(0, 0, hole, 28)] : [])); };

  const cylinder = group(wall(15.5, 17, -21, 21.5, { tone: .9 }), wall(15.5, 18.6, -26, -21, metal));
  const sleeve = group(wall(17.05, 18.5, -20.9, 20.9, { tone: 1 }));
  const cap = group(at(slotted(18.6, 5, metal, 3.6), 21.5, 0, 0), at(slotted(15.4, 3.4, { tone: .6 }, 3.6), 18.2, 0, 0), [[.7, -1], [-.7, -1], [.9, .3]].map(([a, b]) => at(lie(cyl(1.3, 1.3, .5, { tone: .15 }, 14)), 26.5, a * 13, b * 11)));

  // Flash lamp: three turns of glass tube with a straight end on each side, an electrode in each end.
  const turns = 3, coil = []; for (let i = 0; i <= turns * 20; i++) { const a = i / 20 * 2 * P; coil.push([-13 + 26 * i / (turns * 20), 10 * Math.sin(a), 10 * Math.cos(a)]); }
  const lamp = group(tube([[-28, 0, 10], [-22, 0, 10], [-16, -.3, 10], ...coil.slice(2, -2), [16, .3, 10], [22, 0, 10], [28, 0, 10]], 3.3, { tone: .97, accent: 3 }, 300, 14),
    [-1, 1].map(s => group(at(lie(cyl(s > 0 ? 3.3 : 1, s > 0 ? 1 : 3.3, 3, { tone: .9 }, 16)), s > 0 ? 28 : -31, 0, 10), bar([s * 30.5, 0, 10], [s * 36, 0, 10], .55, { tone: .15 }, 8))), at(turn(cyl(1.4, .4, 3.4, { tone: .85 }, 10), 0, 0, P), 3, -13, 0));
  const ruby = group(lie(at(cyl(5, 5, 19.7, { tone: .55, accent: 1 }, 48), 0, -11, 0)), lie(at(cyl(5, 5, .3, { tone: .95 }, 48), 0, -11.3, 0)));
  const silver = lie(washer(5, .5, .4, { tone: .95 }, 48));

  // Holder: fingers that grip the ruby, a round plate that closes the cylinder, a stem and a foot.
  const fingers = Array.from({ length: 6 }, (_, i) => { const a = i * P / 3 + .09, b = (i + 1) * P / 3 - .09; return at(lie(flat([...arc(0, 0, 6.2, a, b, 6), ...arc(0, 0, 5.05, b, a, 6)], 8, { tone: .85 })), -16, 0, 0); });
  const holder = group(fingers, at(slotted(15.4, 9, { tone: .6 }), -25, 0, 0), lie(at(cyl(5, 5, 28, metal, 40), 0, -53, 0)), lie(at(cyl(5.6, 5.6, 9, { tone: .5 }, 40), 0, -62, 0)), lie(at(cyl(16, 16, 3.4, metal, 64), 0, -65.4, 0)));

  // Cradle: a white bar with a round bed, a wider block in the middle, and four bolts. The outer two hold the leads.
  const bed = (w, h) => { const a = Math.asin(w / 18.6), n = 14; return [[-w, 0], [w, 0], [w, h], ...Array.from({ length: n + 1 }, (_, i) => { const t = a - 2 * a * i / n; return [18.6 * Math.sin(t), Y - 18.6 * Math.cos(t)]; }), [-w, h]]; };
  const side = o => turn(o, 0, P / 2), bolts = [-41, -13, 13, 41], dz = x => (Math.abs(x) > 20 ? 12 : 14.5);
  const cradle = group(side(extrude(bed(12, 13), 100, { tone: .97 })), side(extrude(bed(14.5, 15.4), 40, { tone: 1 })),
    bolts.map(x => group(at(turn(washer(3, 1.4, .8, { tone: .7 }, 24), P / 2), x, 5.5, dz(x) + (Math.abs(x) > 20 ? 1.1 : 0)), at(turn(cyl(2, 2, 1.8, { tone: .4 }, 6), P / 2), x, 5.5, dz(x) + (Math.abs(x) > 20 ? 1.9 : .8)), at(turn(cyl(1.3, 1.3, 2 * dz(x) + 6, { tone: .5 }, 12), P / 2), x, 5.5, -dz(x) - 4), at(turn(cyl(2.7, 2.7, 1.8, { tone: .5 }, 6), P / 2), x, 5.5, -dz(x) - 1.8))));

  // Leads: a braid from each end of the lamp to a lug under its bolt.
  const leads = group([-1, 1].map(s => { const pts = [[s * 34, Y, 10], [s * 37, Y + .3, 10.4], [s * 41, Y - 2, 13.5], [s * 41.6, Y - 9, 16], [s * 41, 12, 14.4], [s * 41, 9.4, 12.7]];
    return group(tube(pts, 1.25, { tone: .45, accent: 2 }, 48, 10), many(washer(1.55, 1.1, .5, {}, 12), [[s * 34.2, Y - .2, 10], [s * 41.6, Y - 8, 15.9], [s * 41, 13, 14.8]], { tone: .2 }), at(turn(flat([...arc(0, 0, 3, -P * .35, P * 1.35, 24), [-1.4, -5], [1.4, -5]], 1, { tone: .75 }, [disc(0, 0, 1.4, 16)]), P / 2), s * 41, 5.5, 12.05)); }));
  const up = 52, go = x => [[0, up, 0], [x, up, 0]];
  return assembly({ id: 'rubylaser', name: 'Ruby laser', dims: [.1, .046, .037], parts: [
    part('End cap', 'Closes the front end. The red light leaves through the hole in its middle.', cap, [0, Y, 0], ...go(112)),
    part('White sleeve', 'A smooth white tube around the metal cylinder, drawn cut open.', sleeve, [0, Y, 0], ...go(64)),
    part('Aluminum cylinder', 'Its polished inside throws the light of the lamp back onto the ruby.', cylinder, [0, Y, 0], ...go(8)),
    part('Flash lamp', 'A glass spiral with xenon gas. One strong flash gives the ruby its energy.', lamp, [0, Y, 0], ...go(-60)),
    part('Front silver', 'A thin mirror on the end of the ruby. A hole of 1 millimeter lets the beam out.', silver, [8.7, Y, 0], ...go(-116)),
    part('Ruby rod', 'A pink crystal, 1 by 2 centimeters. Its chromium atoms give off the red laser light.', ruby, [0, Y, 0], ...go(-125)),
    part('Ruby holder', 'Metal fingers grip one end of the ruby and hold it in the middle of the lamp.', holder, [0, Y, 0], ...go(-146)),
    part('Power leads', 'Two braided wires bring the electric pulse to the ends of the lamp.', leads, [0, 0, 0], [0, 0, 32]),
    part('Cradle', 'A white bar that carries the cylinder. Its outer bolts hold the two leads.', cradle, [0, 0, 0]),
  ] });
};
