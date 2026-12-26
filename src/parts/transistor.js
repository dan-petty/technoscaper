// The point-contact transistor of Bardeen and Brattain, Bell Labs, December 1947, in millimeters. x: along the foot of the stand, open side at +x; z: thickness, front at +z.
// No drawing with dimensions is published. The whole is in proportion from photos of the Bell Labs replica of 1997 (Computer History Museum 102677103: 127 by 140 by 127 mm with pedestal and dome): the stand is about 64 mm high.
// On that scale the wedge is about 11 mm high, which agrees with "about half an inch high" at PBS. The gap in the foil is drawn wider than the real 0.05 mm.
import { disc, plan } from './plan.js';
export const meta = {
  id: 'transistor', name: 'First transistor', tier: '1940s',
  caption: 'The point-contact transistor made at Bell Labs in December 1947: two gold contacts on a piece of germanium.',
  source: ['https://www.computerhistory.org/siliconengine/invention-of-the-point-contact-transistor/', 'https://www.computerhistory.org/collections/catalog/102677103', 'https://www.pbs.org/transistor/science/events/pointctrans.html'],
  view: { height: .148, radius: .17, target: [0, .037, -.03] },
};
export default k => {
  const { T, group, at, turn, box, cyl, washer, ball, revolve, tube, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI, CX = 5, TIP = 20.9;
  const lying = o => turn(o, P / 2), brass = { tone: .6 }, copper = { tone: .55 }, steel = { tone: .4 }, glassy = { tone: .93 };
  /** Wire with sharp bends: every corner is held by two points close to it. */
  const bent = (pts, r, hint, q = .7) => { const v = pts.map(p => new T.Vector3(...p)), out = [v[0]]; for (let i = 1; i < v.length - 1; i++) for (const w of [v[i - 1], v[i + 1]]) { const d = w.clone().sub(v[i]), l = d.length(); out.push(v[i].clone().addScaledVector(d, Math.min(q / l, .4))); } out.push(v.at(-1)); return tube(out, r, hint, out.length * 5, 10); };
  /** Fine wire from a to b that makes a loose coil in the middle, as on the real device. */
  const coiled = (pre, a, b, post, turns, R, hint) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), u = d.clone().normalize(), v = new T.Vector3(0, 0, 1), w = u.clone().cross(v), n = turns * 12, p = [...pre]; for (let i = 0; i <= n; i++) { const t = i / n * turns * 2 * P; p.push(A.clone().addScaledVector(d, i / n).addScaledVector(v, Math.sin(t) * R).addScaledVector(w, (1 - Math.cos(t)) * R)); } return tube([...p, ...post], .2, hint, p.length * 3, 6); };
  /** Screw terminal through a plate: lug, knurled nut and screw end; it stands on the plane z = 0 and looks to +z. */
  const knob = () => { const rim = Array.from({ length: 32 }, (_, i) => { const a = i * P / 16, r = i & 1 ? 2.15 : 2.5; return [r * Math.cos(a), r * Math.sin(a)]; }); return group(lying(washer(2.6, .8, .4, { tone: .9 }, 24)), at(extrude(rim, 2, { tone: .18 }), 0, 0, 1.7), at(lying(cyl(.9, .9, 1, brass, 16)), 0, 0, 2.7)); };

  // Stand of clear plastic: a frame like the letter C on a round foot, with two terminals on the post and one on the foot.
  const E = [-19.5, 38], C = [-19.5, 51], B = [-9, 21];
  const frame = extrude([[-25, 6], [25, 6], [25, 18], [-14, 18], [-14, 59], [22, 59], [25, 62], [25, 67], [22, 70], [-25, 70]], 10, glassy, [E, C].map(([x, y]) => disc(x, y, 1, 14)));
  const stand = group(revolve([[0, 0], [30.4, 0], [31, .6], [31, 5.4], [30.4, 6], [0, 6]], {}, { tone: .86 }, 72), frame, [E, C].map(([x, y]) => at(knob(), x, y, 5)), [E, C].map(([x, y]) => at(turn(cyl(1.7, 1.7, 1.4, brass, 6), -P / 2), x, y, -5)), at(turn(knob(), -P / 2), B[0], 6, B[1]));

  const plate = group(at(box(39, 1.2, 10.8, brass), 5.5, 0, 0), [1, -1].map(s => at(box(39, 6, .8, brass), 5.5, -4.8, s * 5.4)), [-9, 20].map(x => at(lying(cyl(1, 1, .5, { tone: .4 }, 14)), x, -2.6, 5.8)));
  const crystal = group(flat([[-5.2, -3.6], [4.8, -3.8], [5.4, 3.4], [-4.9, 3.8]], 1.5, { tone: .22 }), at(flat([[-4.5, -3], [4.2, -3.2], [4.7, 2.8], [-4.3, 3.1]], .12, { tone: .4 }), 0, 1.5, 0));

  // Wedge: a triangle with its point down. The foil lies on its two edges and is cut through at the point.
  const H = 10.4, S = H / Math.sqrt(3), wedge = group(extrude([[-.28, .25], [.28, .25], [S, H], [-S, H]], 3, { tone: .97 }), at(cyl(2.3, 2, 1, brass, 24), 0, H, 0), at(ball(1.9, brass, 20), 0, H + 1.1, 0));
  const strip = s => { const e = .3, m = extrude([[.09, 0], [.34, 0], [S + .5, H + .1], [S + .5, H + .55], [S - 2.4, H + .55], [S - 2.4, H + .06], [S - .1, H + .06], [.18 + e * .4, .3], [.09, .3]].map(([x, y]) => [x * s, y]), 3.1, { tone: .8, accent: 2 }); return m; };
  const foil = group(strip(1), strip(-1));

  // Spring: one stiff wire bent to and fro, like a paper clip.
  const spring = bent([[0, 0, 0], [0, 2, 0], [-1.5, 3.2, .4], [4.6, 5, 1.2], [4.8, 6.8, 1], [-4.6, 8.6, -.6], [-4.6, 10.6, -1], [4.4, 12.2, .6], [4, 14, .4], [0, 15.6, 0], [0, 19, 0]], .5, steel, .8);
  const clamp = group(revolve([[0, 0], [1.4, 0], [2.2, .7], [2.2, 5], [1.4, 6], [0, 6]], {}, brass, 28), at(washer(2.35, 2.2, .7, { tone: .5 }, 28), 0, 3.6, 0), at(cyl(.95, .95, 19, { tone: .8 }, 16), 0, 6, 0), at(cyl(1.5, 1.5, 1.2, { tone: .5 }, 6), 0, 18.6, 0));

  // Wires. Positions are those in the closed device.
  const y0 = TIP + H + .5, stub = (s, to) => bent([[CX + s * (S - 1.4), y0 + .4, .4], [CX + s * (S + .8), y0 + .4, .5], to], .42, { tone: .55, accent: s < 0 ? 2 : 1 }, .8), bead = (p, r = .8) => at(ball(r, { tone: .85 }, 14), ...p);
  const eEnd = [-4.4, 35, 1.4], cEnd = [13.6, 36, 1.4], fine = { tone: .5 };
  const emitter = group(stub(-1, eEnd), bead(eEnd), coiled([eEnd, [-5.4, 36.6, 3]], [-6.6, 37.4, 5.6], [-13, 38.4, 6.6], [[-15, 38.4, 7], [E[0] + 2.4, E[1], 6]], 4, 1.5, fine));
  const collector = group(stub(1, cEnd), bead(cEnd), coiled([cEnd, [15, 41, 4], [12.6, 48, 7.4]], [8, 51, 8.6], [-9, 51.4, 7.6], [[-13, 51.4, 7], [C[0] + 2.4, C[1], 6]], 8, 1.5, fine));
  const baseWire = group(at(box(4, 3.4, .6, { tone: .85 }), -9, 13.4, 6.4), bead([-9, 14.8, 7.1], .9), tube([[-9, 14.8, 7.1], [-9.4, 13.4, 10], [-11, 10, 13], [-11.4, 7.4, 17], [B[0] - 2, 6.6, B[1] - 1]], .35, copper, 30, 8));
  const own = (o, [x, y, z]) => at(group(o), -x, -y, -z), way = y => [[58, 0, -58], [58, y, -58]];
  return assembly({ id: 'transistor', name: 'First transistor', dims: [.062, .07, .062], parts: [
    part('Spring clamp', 'A brass sleeve grips the end of the spring. Its rod goes up into the arm of the stand.', clamp, [CX, 52.2, 0], ...way(58)),
    part('Spring', 'A stiff wire, bent to and fro. It presses the wedge down with a light, steady force.', spring, [CX, 33.4, 0], ...way(47)),
    part('Plastic wedge', 'A small triangle of plastic that stands on its point and holds both gold contacts.', wedge, [CX, TIP, 0], ...way(35)),
    part('Gold foil', 'One strip of foil around the edges, cut at the point. It makes two contacts a hair apart.', foil, [CX, TIP - .15, 0], ...way(17)),
    part('Germanium crystal', 'A small slab of very pure germanium, a semiconductor. The amplifying happens at its surface.', crystal, [CX, 19.2, 0], ...way(7)),
    part('Metal base', 'The plate under the crystal is the third connection of the transistor.', plate, [0, 18, 0], ...way(-6)),
    part('Emitter wire', 'Brings the small input signal to one of the two gold contacts.', own(emitter, eEnd), eEnd, [-22, 6, 34]),
    part('Collector wire', 'Takes the stronger output signal away from the other gold contact.', own(collector, cEnd), cEnd, [-14, 32, 30]),
    part('Base wire', 'Connects the metal base with a terminal on the foot.', own(baseWire, [-9, 14, 7]), [-9, 14, 7], [0, -8, 30]),
    part('Stand', 'A frame of clear plastic that holds the crystal below and the spring above.', stand, [0, 0, 0]),
  ] });
};
