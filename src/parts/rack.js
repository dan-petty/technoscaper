// A 42U server rack, front towards +z. The equipment leaves through the front, power and cables through the back.
export const meta = {
  id: 'rack', name: 'Server rack', tier: 'Interior', caption: 'A 42U rack holds servers, switches and power in one cabinet, two meters tall.',
  source: ['https://www.andovercg.com/datasheets/apc-ar3100-rack-cabinet.pdf'], view: { target: [0, 1.15, 0], height: 3.95, radius: 3.8 },
};
/** The kit has this helper now; the other files of this folder still import it from here. */
export const pack = (k, o) => k.pack(o);
export default k => {
  const { T, KIND, box, slab, cyl, group, at, turn, many, weld, extrude, tube, bar, ring, washer, assembly } = k;
  const W = .6, H = 1.991, D = 1.07, U = .04445, Y0 = .075, u = n => Y0 + (n - 1) * U; // u(n): lower edge of slot n
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const front = (pts, depth, z, hint, holes) => at(extrude(pts, depth, hint, holes), 0, 0, z), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const hex = (x, y, r) => each(6, i => [x + r * Math.cos(i * Math.PI / 3 + Math.PI / 6), y + r * Math.sin(i * Math.PI / 3 + Math.PI / 6)]);

  // Frame: four posts, beams, the slotted rails that carry the equipment, and the far side wall.
  const xs = [-1, 1], posts = xs.flatMap(i => xs.map(j => b(.045, 1.88, .045, i * .2725, .055, j * .47)));
  const beams = xs.flatMap(j => [b(.5, .045, .045, 0, .055, j * .47), b(.5, .045, .045, 0, 1.89, j * .47)]).concat(xs.flatMap(i => [.055, .98, 1.89].map(y => b(.045, .045, .9, i * .2725, y, 0))));
  const rails = weld(group(xs.flatMap(i => xs.map(j => b(.034, 1.87, .012, i * .238, Y0, j * .4))), xs.flatMap(i => xs.flatMap(j => [.35, 1.6].map(y => b(.03, .03, .06, i * .248, y, j * .43))))), { tone: .8 });
  const holes = many(g1(.011, .015, .004), xs.flatMap(i => each(42, n => [i * .238, u(n + 1) + .015, .4065])), { tone: .05, eachId: false });
  const foot = weld(group(xs.flatMap(i => xs.flatMap(j => [at(turn(at(cyl(.032, .032, .03), 0, -.015, 0), 0, 0, Math.PI / 2), i * .235, .032, j * .42), b(.05, .012, .05, i * .235, .045, j * .42), at(cyl(.022, .008, .05), i * .27, 0, j * .47)]))), { tone: .25 });
  const frame = group(weld(group(posts, beams), { tone: .6 }), rails, holes, foot, b(.004, 1.83, .9, -.293, .09, 0, { tone: .35 }));

  // Front door. The honeycomb is one mesh with a plate behind it: its cells are drawn by depth, so they
  // appear when there is room for them and leave a clean panel when the rack is small.
  const cells = y0 => { const c = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 6 - (r & 1); i++) c.push(hex((i - 2.5 + (r & 1) * .5) * .084, y0 + .0545 + r * .0728, .04)); return c; };
  const bays = each(4, i => .1 + i * .4525), door = group(front(rect(-.292, .05, .292, 1.94), .026, .522, { tone: .45 }, bays.map(y => rect(-.258, y, .258, y + .432))), weld(group(bays.map(y => front(rect(-.258, y, .258, y + .432), .003, .522, {}, cells(y + .0155))), b(.57, 1.86, .002, 0, .065, .478)), { tone: .3 }),
    weld(group(at(slab(.03, .22, .016, .008), .273, .9, .538), b(.012, .14, .012, .273, .94, .546)), { tone: .9 }), many(g1(.016, .06, .03), [.2, .98, 1.75].map(y => [-.29, y, .518]), { tone: .8, eachId: false }));

  // Rear doors: two narrow leaves with slots.
  const slots = s => each(26, i => rect(s * .147 - .094, .12 + i * .0672, s * .147 + .094, .152 + i * .0672)).filter((_, i) => i !== 12 && i !== 13);
  const rear = group(xs.map(s => front(rect(s * .147 - .144, .05, s * .147 + .144, 1.94), .012, -.52, { tone: .45 }, slots(s))), b(.02, .18, .02, .024, .92, -.534, { tone: .9 }));

  // Side wall in two halves: a pressed frame line and two latches on each.
  const side = group([.07, 1.003].flatMap(y => [b(.008, .925, 1.0, 0, y, 0, { tone: .5 }), b(.003, .68, .84, .005, y + .07, 0, { tone: .42 })]), many(g1(.012, .06, .08), [.07, 1.003].flatMap(y => xs.map(j => [.008, y + .82, j * .34])), { tone: .95, eachId: false }));

  // Roof with brush strips for cables.
  const hole = (x, z, w, d) => rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), roofHoles = [hole(0, -.36, .36, .09), hole(0, .3, .36, .09), hole(-.2, -.03, .07, .34), hole(.2, -.03, .07, .34)];
  const roof = group(at(turn(extrude(rect(-.3, -.535, .3, .535), .02, { tone: .5 }, roofHoles), Math.PI / 2), 0, 1.945 + .036, 0), b(.56, .02, 1.03, 0, 1.94, 0, { tone: .06 }), at(ring(.028, .005, { tone: .9 }, 24), 0, 1.993, -.03),
    many(g1(.004, .006, .09), each(14, i => [-.17 + i * .026, 1.962, .36]).concat(each(14, i => [-.17 + i * .026, 1.962, -.3])), { tone: .7, eachId: false }));

  // Rack equipment: bodies, front plates with ears, and a lid with a seam. Marks on a front use the full
  // height of the unit: a unit is only a few pixels high, and short marks would clog.
  const top = n => u(n) - .0015, stack = (n, from, count, d, tone) => [many(g1(.438, n * U - .003, d), each(count, i => [0, u(from + i * n) + .0015, .405 - d / 2]), { tone }), many(g1(.4826, n * U - .003, .004), each(count, i => [0, u(from + i * n) + .0015, .407]), { tone: .9 })];
  const marks = (n, from, count, list, hint, trim = 0) => many(g1(1, n * U - .003 - trim, .004), each(count, i => i).flatMap(i => list.map(([x, w]) => [x, u(from + i * n) + .0015 + trim / 2, .4095, 0, w, 1, 1])), { eachId: false, ...hint });
  const lid = (y, d) => [b(.4, .002, d * .5, 0, y, .4 - d * .27, { tone: .85 }), many(g1(.05, .002, .014), each(8, i => [-.14 + (i % 4) * .092, y, .33 - d * .62 - (i >> 2) * .04]), { tone: .1, eachId: false })];

  const guard = washer(.056, .046, .006, {}, 32).geometry, hub = cyl(.02, .02, .008, {}, 20).geometry, blades = weld(group(each(5, i => turn(b(.026, .002, .014, .032, .002, 0), 0, i * 1.2566)))).geometry, spots = xs.flatMap(i => [-1, 0, 1].map(j => [j * .135, U, .247 + i * .068]));
  const fans = group(stack(1, 42, 1, .32, .4), at(group(b(.42, .001, .29, 0, U - .001, .247, { tone: .08 }), many(guard, spots, { tone: .95 }), many(hub, spots, { tone: .95 }), many(blades, spots, { tone: .5 })), 0, u(42), 0), marks(1, 42, 1, [[0, .3]], { tone: .1 }));
  const sw = group(stack(1, 39, 2, .42, .5), marks(1, 39, 2, [[-.13, .1], [-.02, .1]], { tone: .05 }), marks(1, 39, 2, [[.1, .1]], { tone: .5, accent: 2 }), marks(1, 39, 2, [[.205, .012]], { kind: KIND.signal, tone: .6 }), lid(top(41), .42));
  const one = group(stack(1, 28, 8, .72, .6), marks(1, 28, 8, [[-.12, .14], [.06, .14]], { tone: .1 }), marks(1, 28, 8, [[.2, .012]], { kind: KIND.signal, tone: .6 }), lid(top(36), .72));
  const two = group(stack(2, 15, 6, .74, .6), marks(2, 15, 6, each(8, i => [-.182 + i * .049, .037]), { tone: .15 }, .014), marks(2, 15, 6, [[.226, .012]], { kind: KIND.signal, tone: .6 }, .05), lid(top(27), .74));
  const ups = group(stack(4, 1, 1, .68, .35), marks(4, 1, 1, [[-.105, .2], [.105, .2]], { tone: .5 }, .09), many(g1(.08, .014, .014), xs.map(i => [i * .105, u(1) + .08, .415]), { tone: .95 }), b(.1, .034, .005, -.14, u(1) + .137, .41, { kind: KIND.screen, tone: .2 }), many(g1(.018, .034, .004), each(6, i => [0 + i * .036, u(1) + .137, .41]), { tone: .05, eachId: false }), lid(top(5), .68));

  // Vertical power strip with outlets, and the cable bundle that comes in from the roof.
  const strip = group(b(.056, 1.78, .044, 0, 0, 0, { tone: .85 }), many(g1(.006, .03, .026), each(30, i => [.028, .14 + i * .053 + (i / 10 | 0) * .02, 0]), { tone: .1, eachId: false }), many(g1(.006, .016, .02), each(3, i => [.028, .1 + i * .55, 0]), { tone: .5, accent: 1, eachId: false }), b(.004, .05, .03, .029, 1.71, 0, { kind: KIND.screen, tone: .2 }), tube([[0, 1.78, 0], [0, 1.83, 0], [0, 1.87, -.02]], .013, { tone: .3 }, 12));
  const ways = [1.62, 1.42, 1.22, .98, .72, .46], bundle = group(ways.map((y, i) => { const x = (i % 3 - 1) * .021, z = (i > 2 ? 1 : -1) * .0105; return tube([[x, 1.83, z], [x, y + .1, z], [x * 1.2, y + .03, z + .01], [x + .05, y, z + .05], [x + .1, y, z + .1]], .0095, { tone: i & 1 ? .85 : .5, accent: i === 2 ? 2 : 0 }, 36, 8); }), many(washer(.044, .034, .022, {}, 24).geometry, [1.72, 1.5, 1.3, 1.08, .82].map((y, i) => [0, y, 0, 0, i > 3 ? .85 : 1, 1, i > 3 ? .85 : 1]), { tone: .2 }));

  // A part is pinned at its middle, so that the assembly line runs through it.
  const part = (name, note, node, c, explode) => ({ name, note, node: at(group(pack(k, node)), -c[0], -c[1], -c[2]), at: c, explode });
  return assembly({ id: 'rack', name: 'Server rack', dims: [W, H, D], parts: [
    { name: 'Frame', note: 'Steel posts and slotted rails carry the equipment. The rails count 42 units of 44 mm.', node: pack(k, frame) },
    part('Front door', 'Perforated steel lets cool air reach the equipment.', door, [0, 1, .52], [[0, 0, .5], [-2.9, 0, .5]]),
    part('Rear doors', 'Two short leaves need little room in the aisle. Warm air leaves here.', rear, [0, 1.2, -.52], [0, 0, -1.84]),
    part('Side panel', 'Lifts off for access and keeps cool and warm air apart.', at(side, .293, 0, 0), [.293, .8, 0], [[1.6, 0, 0], [1.6, 0, -1.45]]),
    part('Roof', 'Cables come in through openings with brush strips.', roof, [0, 1.95, 0], [0, 1.1, 0]),
    part('Fan tray', 'Six fans move warm air up and out of the rack.', fans, [0, u(42.5), .25], [[0, 0, 1.3], [-.5, 0, 1.3], [-.5, 1.75, 1.3]]),
    part('Network switches', 'Connect every server in the rack to the network.', sw, [0, u(40), .2], [[0, 0, 1.45], [-.5, 0, 1.45], [-.5, 1.25, 1.45]]),
    part('1U servers', 'Thin servers, one rack unit high.', one, [0, u(32), .05], [[0, 0, 1.5], [-.5, 0, 1.5], [-.5, .75, 1.5]]),
    part('2U servers', 'Two units high, with room for more drives and cards.', two, [0, u(21), .05], [[0, 0, 1.5], [0, .6, 1.5]]),
    part('UPS', 'Its batteries carry the load for a short time when mains power fails.', ups, [0, u(3), .05], [0, 0, 1.95]),
    part('Power strip', 'Feeds each device in the rack.', at(strip, .235, .1, -.462), [.235, 1, -.462], [0, 0, -.98]),
    part('Cable bundle', 'Network cables run down the back, with one branch to each group.', at(bundle, -.225, .1, -.455), [-.225, 1.2, -.455], [0, 0, -.98]),
  ] });
};
