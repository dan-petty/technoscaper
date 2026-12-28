import { pack } from './rack.js';
// A small data center building with its yard. Halls at the back, power rooms and yard at +z, people and goods at +x.
export const meta = {
  id: 'datacenter', name: 'Data center', tier: 'Surface', caption: 'A data center is a building that keeps computers running all day, every day of the year.',
  source: ['https://en.wikipedia.org/wiki/Data_center', 'https://www.cat.com/en_ID/products/new/power-systems/electric-power/diesel-generator-sets/1000028912.html', 'https://www.shareddocs.com/hvac/docs/1001/Public/09/30XA-13450-PSD-10-2016.pdf'],
  view: { target: [4, 9, 6], height: 84, radius: 80 },
};
export default k => {
  const { KIND, box, cyl, group, at, turn, many, weld, extrude, tube, washer, bar, assembly } = k, Q = Math.PI / 2;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = [-1, 1];
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cut = { kind: KIND.cut, tone: 0 }, up = (o, y) => at(turn(o, Q), 0, y, 0); // up: an outline in x and z that lies flat
  const X0 = -21, X1 = 21, Z0 = -14, Z1 = 14, H = 7, wall = .5, FL = .4; // the building, its walls and its floor

  // Site: ground, road, kerbs, the floor of the building, a fence with a gate.
  const GX0 = -25, GX1 = 38, GZ0 = -18, GZ1 = 32, post = [], px = i => GX0 + .8 + i * (GX1 - GX0 - 1.6) / 16, pz = i => GZ0 + .8 + i * (GZ1 - GZ0 - 1.6) / 12;
  for (let i = 0; i <= 16; i++) post.push([px(i), 0, GZ0 + .8], [px(i), 0, GZ1 - .8]); for (let i = 1; i < 12; i++) { post.push([GX0 + .8, 0, pz(i)]); if (i < 2 || i > 4) post.push([GX1 - .8, 0, pz(i)]); }
  const rail = y => group(...[GZ0 + .8, GZ1 - .8].map(z => b(GX1 - GX0 - 1.6, .1, .1, (GX0 + GX1) / 2, y, z)), b(.1, .1, GZ1 - GZ0 - 1.6, GX0 + .8, y, (GZ0 + GZ1) / 2), b(.1, .1, pz(1) - pz(0), GX1 - .8, y, (pz(0) + pz(1)) / 2), b(.1, .1, pz(12) - pz(5), GX1 - .8, y, (pz(5) + pz(12)) / 2));
  const ground = group(b(GX1 - GX0, .8, GZ1 - GZ0, (GX0 + GX1) / 2, -.8, (GZ0 + GZ1) / 2, { tone: .8 }), b(.03, .8, GZ1 - GZ0, GX1 + .015, -.8, (GZ0 + GZ1) / 2, cut), b(GX1 - GX0, .8, .03, (GX0 + GX1) / 2, -.8, GZ1 + .015, cut), b(X1 - X0 + 1, FL, Z1 - Z0 + 1, 0, 0, 0, { tone: .95 }),
    b(GX1 - X1 - .6, .03, 13, (GX1 + X1 + .6) / 2, 0, -8, { tone: .45 }), many(g1(2, .04, .16), each(4, i => [24 + i * 4, 0, -3]), { tone: 1 }), many(g1(.18, 2.2, .18), post, { tone: .35 }), weld(group(rail(2.1), rail(.5)), { tone: .35 }),
    ...xs.map(i => b(.5, 2.5, .5, GX1 - .8, 0, i > 0 ? pz(5) - .1 : pz(1) + .1, { tone: .6 })), at(bar([0, 1.1, pz(1) + .4], [0, 1.1, pz(5) - .4], .1, { tone: .8, accent: 1 }), GX1 - .8, 0, 0), b(2, 2.4, 2, GX1 - 3, 0, pz(5) + 1.2, { tone: .85 }), b(.03, 1, 1.5, GX1 - 1.98, 1, pz(5) + 1.2, { kind: KIND.glass, tone: .85 }), b(2.4, .15, 2.4, GX1 - 3, 2.4, pz(5) + 1.2, { tone: .6 }));

  const yard = b(17, .03, 12, 27, 0, 21, { tone: .6 }); // a parking lot, where the label of the site ends
  const cars = [[0, 0], [1, 0], [3, 0], [5, 0], [1, 1], [2, 1], [4, 1]].map(([i, j]) => [20.1 + i * 2.8, j ? 24.6 : 17.4]), lot = group(many(g1(.12, .05, 4.6), each(7, i => i).flatMap(i => [17.4, 24.6].map(z => [18.7 + i * 2.8, 0, z])), { tone: 1 }),
    many(g1(1.8, .75, 4.3), cars.map(([x, z]) => [x, .35, z]), { tone: .85 }), many(g1(1.55, .55, 2.2), cars.map(([x, z]) => [x, 1.1, z]), { tone: .25 }), many(g1(1.86, .4, .7), cars.flatMap(([x, z]) => xs.map(i => [x, .05, z + i * 1.35])), { tone: .1 }));

  // A room: a floor and low cut walls on the two far sides, so that you look into it.
  const room = (w, d, h = 3) => group(b(w, .15, d, 0, 0, 0, { tone: .9 }), b(w, h, .2, 0, .15, -d / 2 + .1, { tone: .8 }), b(.2, h, d - .2, -w / 2 + .1, .15, .1, { tone: .7 }), b(w, .03, .2, 0, h + .15, -d / 2 + .1, cut), b(.2, .03, d - .2, -w / 2 + .1, h + .15, .1, cut));

  // Data hall: six rows of racks. Each pair of rows shares a closed aisle for cold air.
  const N = 15, rx = i => (i - (N - 1) / 2) * .8, rows = [-1, 0, 1].flatMap(p => xs.map(s => [p * 5 + .3 + s * 1.2, s]));
  const hall = () => group(room(16, 16, 3.4), many(g1(.78, 2.2, 1.15), rows.flatMap(([z]) => each(N, i => [rx(i) + .4, .15, z])), { tone: .4 }), many(g1(.5, 1.6, .03), rows.filter(([, s]) => s > 0).flatMap(([z]) => each(N, i => [rx(i) + .4, .5, z + .58])), { tone: .7, eachId: false }), many(g1(.12, .12, .03), rows.filter(([, s]) => s > 0).flatMap(([z]) => each(N, i => [rx(i) + .4, 1.85, z + .6])), { kind: KIND.signal, tone: .6, eachId: false }),
    many(g1(12, .08, 1.3), [-1, 0, 1].map(p => [.4, 2.36, p * 5 + .3]), { kind: KIND.glass, tone: .9 }), many(g1(.1, 2.2, 1.25), [-1, 0, 1].map(p => [6.45, .15, p * 5 + .3]), { tone: .85 }), many(g1(13.4, .15, .5), [-1, 0, 1].map(p => [.2, 2.95, p * 5 + 1.6]), { tone: .55, accent: 2 }), many(g1(.9, 2.3, 1.9), [-5, -2.4, .3, 3, 5.6].map(z => [-7.2, .15, z]), { tone: .85 }), many(g1(.03, .9, 1.4), [-5, -2.4, .3, 3, 5.6].map(z => [-6.74, .8, z]), { tone: .35 }));

  // Power rooms: switchgear along the wall, UPS cabinets in the middle, battery racks at the front.
  const power = group(room(22.4, 10), many(g1(1.1, 2.4, 1), each(17, i => [-10 + i * 1.2, .15, -4.1]), { tone: .65 }), many(g1(.5, .35, .04), each(17, i => [-10 + i * 1.2, 1.7, -3.58]), { tone: .15, eachId: false }), many(g1(2.1, 2.1, 1.1), each(7, i => [-8.8 + i * 2.8, .15, -.6]), { tone: .9 }), many(g1(.7, .4, .04), each(7, i => [-9.2 + i * 2.8, 1.5, -.03]), { kind: KIND.screen, tone: .2 }), many(g1(1.6, .3, .04), each(7, i => [-8.8 + i * 2.8, .4, -.03]), { tone: .3, eachId: false }),
    ...[.35, 1.05].map(y => many(g1(.42, .4, .8), each(7, i => i).flatMap(i => each(5, j => [-9.8 + i * 2.8 + j * .5, y, 3])), { tone: .5, accent: 1 })), many(g1(2.6, .08, .95), [.25, .95, 1.6].flatMap(y => each(7, i => [-8.8 + i * 2.8, y, 3])), { tone: .75 }), many(g1(.08, 1.6, .95), each(8, i => [-10.2 + i * 2.8, .15, 3]), { tone: .75 }), b(20.6, .2, .5, -.3, 2.75, -2.6, { tone: .5, accent: 1 }));

  // Meet-me room: cages with the racks of the carriers, a frame of fiber panels, and two ducts for the cables from the street.
  const meet = group(room(9.2, 10), ...[0, 1, 2].map(i => group(many(g1(.8, 2.2, 1), [0, 1].map(j => [-3.1 + i * 2.8 + j * .85, .15, -3.6]), { tone: .4 }), many(g1(.08, 2.6, .08), [-.55, 1.45].map(x => [-3.1 + i * 2.8 + x, .15, -1.9]), { tone: .5 }), b(2.06, .08, .08, -2.65 + i * 2.8, 2.7, -1.9, { tone: .5 }))), many(g1(.9, 2.4, .7), each(6, i => [-2.8 + i * 1, .15, .8]), { tone: .8 }), many(g1(.7, .1, .03), each(6, i => i).flatMap(i => each(6, j => [-2.8 + i * 1, .45 + j * .32, 1.17])), { tone: .3, accent: 2, eachId: false }),
    ...[-1.2, .9].map(x => tube([[x, .5, 4.9], [x, .5, 3.4], [x, .7, 2.6], [x, 1.8, 2], [x, 2.7, 1.5], [x, 2.75, .8]], .17, { tone: .5, accent: 2 }, 40, 10)), b(6.8, .15, .5, -.2, 2.65, .8, { tone: .6 }));

  // Entrance and control room: guard desk, two doors one after the other, desks before a wall of screens.
  const desk = (x, z) => group(b(1, .75, 2.2, x, .15, z, { tone: .75 }), ...xs.map(j => b(.08, .5, .85, x - .15, .95, z + j * .5, { kind: KIND.screen, tone: .2 })), ...xs.map(j => group(b(.5, .45, .5, x + 1, .15, z + j * .5, { tone: .45 }), b(.1, .6, .5, x + 1.25, .6, z + j * .5, { tone: .45 }))));
  const entry = group(room(7, 16.6), ...[-6, -3.6].map(z => desk(-.6, z)), b(.12, 1.9, 5.6, -3.2, .9, -4.8, { kind: KIND.screen, tone: .3 }), many(g1(.14, 1.9, .06), [-6.2, -4.8, -3.4].map(z => [-3.19, .9, z]), { tone: .8 }), b(6.8, 3, .2, .1, .15, -.9, { tone: .8 }), b(6.8, .03, .2, .1, 3.15, -.9, cut),
    ...[1.6, 4].map(z => group(b(3, 2.6, .12, -1.8, .15, z, { kind: KIND.glass, tone: .85 }), ...[-3.3, -.3].map(x => b(.14, 2.7, .16, x, .15, z, { tone: .4 })), b(3.1, .16, .16, -1.8, 2.7, z, { tone: .4 }))), b(.12, 2.6, 2.3, -.3, .15, 2.8, { kind: KIND.glass, tone: .85 }), b(.9, 1.1, 2.6, 1.6, .15, 5.6, { tone: .6 }), b(1.1, .1, 2.8, 1.6, 1.25, 5.6, { tone: .95 }), b(.5, .5, .06, 1.5, 1.35, 5.2, { kind: KIND.screen, tone: .2 }));

  // Loading dock: storage racks, crates, and a truck that stands with its back to the raised floor.
  const wheel = turn(cyl(.5, .5, .35, {}, 24), Q).children[0].geometry.clone().rotateX(Q), dock = group(room(7, 10), b(.4, 1.1, 8.4, 3.5, -.4, .3, { tone: .35 }), ...[-3.6, -2.2].map(z => group(many(g1(4.6, .1, 1), [.7, 1.5, 2.3].map(y => [-.6, y, z]), { tone: .6 }), many(g1(.1, 2.5, 1), [-2.9, -.6, 1.7].map(x => [x, .15, z]), { tone: .5 }))), many(g1(.8, .55, .7), each(10, i => [-2.35 + (i % 5) * .9, i > 4 ? 1.6 : .8, -2.2]), { tone: .85, accent: 3 }), ...[[-1.6, 1.4], [0, 1.4], [-1.6, 3.2]].map(([x, z]) => group(b(1.1, .15, 1.1, x, .15, z, { tone: .5 }), b(.8, 2, 1, x, .3, z, { tone: .8 }))));
  const truck = group(b(8.6, 2.7, 2.5, 0, 1.1, 0, { tone: .95 }), b(8.6, .25, 2.2, 0, .8, 0, { tone: .3 }), b(.6, .4, 1.6, 4.6, .7, 0, { tone: .3 }), b(2, 2.5, 2.4, 5.8, .6, 0, { tone: .7, accent: 2 }), b(.04, .9, 2, 6.82, 1.8, 0, { kind: KIND.glass, tone: .7 }), b(1.1, .8, .04, 5.9, 1.9, 1.22, { kind: KIND.glass, tone: .7 }), many(wheel, [-3.4, -2.2, 3.4, 5.9].flatMap(x => xs.map(j => [x, .5, j * 1.05 - .175])), { tone: .15 }));

  // Four generators in containers, each on its own base, with a louvre, a door and two exhausts.
  const gen = group(b(23, .25, 13.4, 0, 0, 0, { tone: .7 }), ...each(4, i => at(group(b(2.6, 2.9, 11.6, 0, .25, 0, { tone: .85 }), b(2.7, .3, 11.7, 0, .25, 0, { tone: .35 }), b(2, 1.9, .04, 0, .8, 5.82, { tone: .3 }), many(g1(2, .06, .06), each(6, j => [0, .95 + j * .3, 5.85]), { tone: .85, eachId: false }), ...[3.7, -.6, -4].map(z => b(.04, 1.8, z > 3 ? 2.4 : 1.3, 1.32, .8, z, { tone: .5 })), many(g1(.06, .06, 2.4), each(6, j => [1.35, .95 + j * .28, 3.7]), { tone: .9, eachId: false }), ...[2.6, 4.6].map(z => at(group(cyl(.95, .95, .2, { tone: .6 }, 32), at(cyl(.75, .75, .04, { tone: .15 }, 32), 0, .2, 0)), 0, 3.15, z)), ...[-1.2, -2.4].map(z => at(group(cyl(.24, .24, 2.1, { tone: .5 }, 16), at(cyl(.3, .3, .15, { tone: .2 }, 16), 0, 2.1, 0)), 0, 3.15, z))), (i - 1.5) * 5.6, 0, 0)));

  // Substation: an incoming line, two transformers with cooling fins, and a fire wall between them.
  const bush = (x, y, z, h) => group(at(cyl(.16, .12, h, { tone: .9 }, 14), x, y, z), many(washer(.28, .1, .08, {}, 18).geometry, each(5, i => [x, y + .15 + i * h / 6, z]), { tone: .7, eachId: false })), trafo = x => at(group(b(3.4, .3, 4.4, 0, .2, 0, { tone: .4 }), b(2.4, 2.4, 3.4, 0, .5, 0, { tone: .7 }), b(2.6, .15, 3.6, 0, 2.9, 0, { tone: .9 }), ...xs.map(i => many(g1(.55, 1.9, .1), each(9, j => [i * 1.5, .7, -1.3 + j * .32]), { tone: .5 })), turn(at(cyl(.4, .4, 2.4, { tone: .8 }, 24), 0, -1.2, 0), 0, 0, Q).translateY(4).translateZ(1.4), b(.2, .6, .2, 0, 3.05, 1.4, { tone: .4 }), ...[-.7, 0, .7].map(i => bush(i, 3.05, -.6, 1.7))), x, 0, 1.5);
  const mast = x => weld(group(...xs.map(i => bar([x + i * .5, .2, -4.6], [x + i * .16, 8.4, -4.6], .1)), ...each(6, i => bar([x + (i & 1 ? 1 : -1) * (.5 - i * .055), .3 + i * 1.35, -4.6], [x + (i & 1 ? -1 : 1) * (.5 - (i + 1) * .055), .3 + (i + 1) * 1.35, -4.6], .06))), { tone: .5 });
  const station = group(b(14, .25, 13.4, 0, 0, 0, { tone: .6 }), trafo(-3.4), trafo(3.4), b(.35, 4.6, 6.4, 0, .25, 1.5, { tone: .9 }), ...[-6, 0, 6].map(mast), b(13, .3, .3, 0, 8.2, -4.6, { tone: .5 }), ...[-3.4, 3.4].flatMap(x => [-.7, 0, .7].map(i => group(at(cyl(.14, .14, .9, { tone: .85, accent: 3 }, 12), x + i * 1.6, 7.3, -4.6), tube([[x + i * 1.6, 7.3, -4.6], [x + i * 1.4, 5.9, -2.2], [x + i, 4.8, .9]], .05, { tone: .2 }, 20, 6)))));

  // Chillers on the roof: long frames with coils at the sides and eight fans each.
  const fan = [], cx = i => -13.5 + i * 9, cool = group(...each(3, i => group(b(7.6, .25, 2.4, cx(i), 0, 0, { tone: .4 }), b(7.2, 2, 1.9, cx(i), .25, 0, { tone: .6 }), many(g1(1.55, 1.3, .05), each(4, j => [cx(i) - 2.7 + j * 1.8, .7, .96]), { tone: .35 }), b(7.4, .25, 2.25, cx(i), 2.25, 0, { tone: .9 }), b(.06, 1.5, 1.4, cx(i) + 3.62, .5, 0, { tone: .9 })))); for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) fan.push([cx(i) - 2.7 + (j >> 1) * 1.8, 2.5, j & 1 ? .54 : -.54]);
  cool.add(many(cyl(.5, .5, .2, {}, 28).geometry, fan, { tone: .7 }), many(cyl(.4, .4, .03, {}, 28).geometry, fan.map(([x, y, z]) => [x, y + .2, z]), { tone: .15 }), ...[0, 1].map(i => tube([[-17, .35, -1.8 - i * .7], [0, .35, -1.8 - i * .7], [9, .35, -1.8 - i * .7]], .2, { tone: .6, accent: i ? 0 : 2 }, 20, 12)));

  // Walls and roof.
  const line = { tone: .5, eachId: false }, left = group(b(wall, H, Z1 - Z0, 0, 0, 0, { tone: .82 }), b(wall, .04, Z1 - Z0, 0, H, 0, cut), b(wall, H, .04, 0, 0, Z1 + .02, cut), many(g1(.03, H - .1, .05), each(8, i => [wall / 2 + .01, .05, Z0 + 1.6 + i * 3.5]), line));
  const back = group(b(X1 - X0, H, wall, 0, 0, 0, { tone: .9 }), b(X1 - X0, .04, wall, 0, H, 0, cut), b(.04, H, wall, X1 + .02, 0, 0, cut), many(g1(.05, H - .1, .03), each(12, i => [X0 + 1.75 + i * 3.5, .05, wall / 2 + .01]), line));
  const cy = [6, 3], L6 = [[X0 - .5, Z0 - .5], [X1 + .5, Z0 - .5], [X1 + .5, cy[1]], [cy[0], cy[1]], [cy[0], Z1 + .5], [X0 - .5, Z1 + .5]], edge = (x0, z0, x1, z1) => b(Math.abs(x1 - x0) + .4, .7, Math.abs(z1 - z0) + .4, (x0 + x1) / 2, .5, (z0 + z1) / 2, { tone: .75 });
  const roof = group(up(extrude(L6, .5, { tone: .96 }), .25), b(X1 + .5 - cy[0], .5, .03, (X1 + .5 + cy[0]) / 2, 0, cy[1] + .015, cut), b(.03, .5, Z1 + .5 - cy[1], cy[0] + .015, 0, (Z1 + .5 + cy[1]) / 2, cut), edge(X0 - .3, Z0 - .3, X1 + .3, Z0 - .3), edge(X0 - .3, Z0 - .3, X0 - .3, Z1 + .3), edge(X0 - .3, Z1 + .3, cy[0] - .2, Z1 + .3), edge(X1 + .3, Z0 - .3, X1 + .3, cy[1] - .2),
    weld(group(...[9.5, 13, 16.5, 20].map(x => b(.25, .6, Z1 - cy[1], x, -.1, (Z1 + cy[1]) / 2)), b(X1 - cy[0], .5, .25, (X1 + cy[0]) / 2, 0, Z1 - .2)), { tone: .5 }), many(g1(.05, .03, Z1 - Z0 - 1), each(4, i => [X0 + 5 + i * 5, .5, 0]), line), b(2.4, 2.2, 2.4, 16.5, .5, -9, { tone: .8 }), b(.05, 1.8, 1, 17.72, .5, -9, { tone: .4 }));

  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(k, at(node, ...pos))), -c[0], -c[1], -c[2]), at: c, explode });
  return assembly({ id: 'datacenter', name: 'Data center', dims: [GX1 - GX0, 11, GZ1 - GZ0], parts: [
    { n: 1, name: 'Site', note: 'A flat site with a fence, a guarded gate and a road for trucks.', node: group(pack(k, ground), pack(k, lot), yard), aim: yard },
    ...xs.map((s, i) => part(2, 'Data halls', 'The rooms with the computers. Racks stand in rows, and a closed aisle feeds each pair of rows with cold air.', hall(), [-12.4 + i * 17, FL, -5.4], [-12.4 + i * 17, FL + 2, -5.4], [0, 8, 0], s < 0)),
    part(3, 'Power rooms', 'Switchgear splits the power, and cabinets with batteries fill the gap when the grid fails.', power, [-9.3, FL, 8.8], [-9.3, FL + 1, 8.8], [0, 2, 0]),
    part(4, 'Backup generators', 'Diesel engines in containers make power when the grid is down for longer than the batteries last.', gen, [-11, 0, 23.6], [-11, 1.5, 23.6], [0, 0, 19]),
    part(5, 'Substation', 'Takes high voltage from the grid and lowers it for the building.', station, [11, 0, 23.6], [11, 1.5, 23.6], [[0, 0, 19], [8, 0, 19]]),
    part(6, 'Meet-me room', 'Cables from the street end here, and the networks of many companies connect.', meet, [8, FL, 8.8], [8, FL + 1, 8.8], [[0, 2, 0], [5, 2, 0]]),
    part(7, 'Entrance and control room', 'Visitors pass two doors, one after the other. Staff watch the building around the clock.', entry, [17.2, FL, 5.5], [17.2, FL + 1, 5.5], [[0, 2, 0], [18, 2, 0]]),
    part(8, 'Loading dock', 'New servers arrive by truck, and old ones leave.', group(dock, at(truck, 9.2, -FL, .6)), [17.2, FL, -8.6], [17.2, FL + 1, -8.6], [24, 0, 0]),
    part(9, 'Outer walls', 'Insulated walls, with few windows or none.', left, [X0 - wall / 2, FL, 0], [X0 - wall / 2, FL + 3, 0], [-16, 0, 0]),
    part(9, 'Outer walls', 'Insulated walls, with few windows or none.', back, [0, FL, Z0 - wall / 2], [0, FL + 3, Z0 - wall / 2], [0, 0, -16], false),
    part(10, 'Roof', 'Closes the building and carries the chillers. One corner is cut away here.', roof, [0, FL + H, 0], [0, FL + H, 0], [0, 40, 0]),
    part(11, 'Chillers', 'Make cold water for the halls and give the heat to the outside air.', cool, [-.5, FL + H + .5, -5], [-.5, FL + H + 1.5, -5], [0, 51, 0]),
  ] });
};
