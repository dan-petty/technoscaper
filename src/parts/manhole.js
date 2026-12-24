// Beach manhole, cut open along its long side. The sea is at +x and the land at -x. Vault size (3 x 2 x 2 m), the four
// seaward ducts 150 mm apart and the armor clamps are those of the METISS landing report; the closure follows the
// Tykoflex Beachflex (a 240 mm canister with a V-clamp on a base plate with cable clamps).
export const meta = {
  id: 'manhole', name: 'Beach manhole', tier: 'Underground',
  caption: 'Beach manhole: a buried concrete room where a sea cable is anchored and joined to the land cable',
  source: ['https://www.erm.com/contentassets/8d063ffcf00d41d5b7ec2ae84d68b10c/1-metiss-final-eia-report.pdf', 'https://www.tykoflex.se/en/product/joint-closure-ta-beachflex/', 'https://www.noaa.gov/sites/default/files/2025-07/GTMO-SFOC-Final-EA-clean.pdf'],
  view: { height: 7.9, radius: 8, target: [-.2, 0, .25] },
};

export default k => {
  const { T, KIND, mesh, group, turn, at, box, cyl, slab, washer, extrude, tube, bar, many, weld, revolve, assembly } = k;
  const X = 1.5, Z0 = -1, Z1 = .3, TOP = -.3, BOT = -2.3, W = .15, HX = -.72, HZ = -.36, CUT = { kind: KIND.cut, tone: 0 }; // Z1: the cut plane. HX, HZ: middle of the hatch
  const poly = (pts, z, h = CUT) => at(mesh(new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p)))), h), 0, 0, z);           // flat face in the plane z
  const plan = (x0, x1, z0, z1, h, hint, holes = []) => turn(at(extrude([[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]], h, hint, holes), 0, 0, h / 2), -Math.PI / 2); // plate on y = 0 seen from above
  const sq = (r, cx = HX, cz = HZ) => [[cx - r, -cz - r], [cx + r, -cz - r], [cx + r, -cz + r], [cx - r, -cz + r]], disc = (x, y, r) => Array.from({ length: 24 }, (_, i) => [x + r * Math.cos(i * Math.PI / 12), y + r * Math.sin(i * Math.PI / 12)]);
  const DY = -1.42, DZ = -.32, four = [[-.075, -.075], [-.075, .075], [.075, -.075], [.075, .075]], stub = X + W;

  // Vault: floor, back wall and two end walls with holes for the ducts.
  const end = (x, holes) => at(turn(extrude([[Z0, BOT], [Z1, BOT], [Z1, TOP - W], [Z0, TOP - W]].map(([z, y]) => [-z, y]), W, {}, holes.map(([z, y, r]) => disc(-z, y, r))), 0, Math.PI / 2), x);
  const vault = group(weld(group(at(box(2 * X, W, Z1 - Z0), 0, BOT, (Z0 + Z1) / 2), at(box(2 * X, TOP - W - BOT, W), 0, BOT, Z0 + W / 2), end(X - W / 2, four.map(([y, z]) => [DZ + z, DY + y, .06])), end(-X + W / 2, [-.09, .09].map(z => [DZ + z, DY, .06]))), { tone: .82 }),
    poly([[-X, BOT], [X, BOT], [X, TOP - W], [X - W, TOP - W], [X - W, BOT + W], [-X + W, BOT + W], [-X + W, TOP - W], [-X, TOP - W]], Z1 + .002),
    at(plan(-.2, .2, -.2, .2, .012, { tone: .2 }), .75, BOT + W, -.55), many(box(.03, .02, .36), [0, 1, 2, 3, 4, 5].map(i => [.6 + i * .06, BOT + W + .008, -.55]), { tone: .7 }),             // sump grate
    weld(group([-.1, .75].map(x => at(box(.05, 1.25, .03), x, -1.95, Z0 + W + .015))), { tone: .45 }), many(box(.03, .025, .2), [-.1, .75].flatMap(x => [-1.75, -1.4, -1.05].map(y => [x, y, Z0 + W + .12])), { tone: .55 }), // cable rack
    weld(group([0, .04, .08].map(d => at(mesh(new T.TorusGeometry(.33 + d * .4, .017, 8, 56)), .325, -1.4, Z0 + W + .07 + d))), { tone: .12 }));                                                  // slack loops
  const ladder = weld(group(...[-.2, .2].map(x => at(box(.035, 1.72, .06), x, 0, 0)), ...Array.from({ length: 6 }, (_, i) => bar([-.2, .2 + i * .27, 0], [.2, .2 + i * .27, 0], .014, {}, 8)), ...[-.2, .2].map(x => at(box(.09, .015, .12), x, 0, 0))), { tone: .55 });
  const roof = group(at(plan(-X, X, Z0, Z1, W, { tone: .85 }, [sq(.4)]), 0, TOP - W), poly([[-X, TOP - W], [X, TOP - W], [X, TOP], [-X, TOP]], Z1 + .002),
    many(weld(group(cyl(.06, .06, .012, {}, 24), at(turn(mesh(new T.TorusGeometry(.036, .009, 8, 20, Math.PI)), 0, .6), 0, .012, 0))), [[-1.3, -.8], [-1.3, .12], [1.3, -.8], [1.3, .12], [.25, -.8], [.25, .12]].map(([x, z]) => [x, TOP, z]), { tone: .3 }));   // lifting eyes
  const shaft = group(many(weld(group(plan(-.42, .42, -.42, .42, .092, {}, [sq(.33, 0, 0)]))), [0, 1, 2].map(i => [0, i * .096, 0]), { tone: .85 }), many(box(.2, .018, .07), [.05, .16, .26].map(y => [0, y, -.3]), { tone: .3 }));

  // Ground: a layer of soil with a concrete apron, the cover frame, grass and a cable marker post.
  const rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }, blade = new T.ConeGeometry(.012, .1, 3).translate(0, .05, 0), tufts = [];
  for (let i = 0; i < 90; i++) { const x = -1.42 + rnd(i) * 2.7, z = -.94 + rnd(i + 200) * 1.16; if (Math.abs(x - HX) > .66 || Math.abs(z - HZ) > .66) for (let j = 0; j < 3; j++) tufts.push([x + j * .03, 0, z + (j % 2) * .03, j, 1, .6 + rnd(i + j) * .9, 1]); }
  const diamond = (r, d) => extrude([[0, -r], [r, 0], [0, r], [-r, 0]], d), marker = group(cyl(.035, .035, 1.2, { tone: .5 }, 16), at(weld(diamond(.33, .025), { tone: .97 }), 0, 1.02, .05), at(weld(extrude([[0, -.25], [.25, 0], [0, .25], [-.25, 0]], .012, {}, [[[0, -.19], [.19, 0], [0, .19], [-.19, 0]]]), { tone: .5, accent: 1 }), 0, 1.02, .068), at(box(.24, .05, .012, { tone: .1 }), 0, .995, .068));
  const ground = group(at(plan(-X, X, Z0, Z1, -TOP, { tone: .72, kind: KIND.ground }, [sq(.43)]), 0, TOP), poly([[-X, TOP], [X, TOP], [X, 0], [-X, 0]], Z1 + .002), at(plan(-.6, .6, -.6, .6, .035, { tone: .9 }, [sq(.41, 0, 0)]), HX, 0, HZ), at(plan(-.45, .45, -.45, .45, .05, { tone: .35 }, [sq(.39, 0, 0)]), HX, 0, HZ), many(blade, tufts, { tone: .25, eachId: false }), at(turn(marker, 0, Math.PI / 4), 1.15, 0, -.68));
  // Cover: two leaves with a tread pattern, hinges, lift handles and a lock.
  const tread = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) { const x = -.324 + i * .072, z = -.29 + j * .0725; if (Math.abs(x) > .02) tread.push([x, .034, z, (i + j) % 2 ? .785 : -.785]); }
  const cover = group(...[-1, 1].map(s => at(slab(.378, .034, .77, .015, { tone: .6 }), s * .192, 0, 0)), many(box(.045, .006, .011), tread, { tone: .9 }), many(cyl(.016, .016, .07, {}, 12).geometry.clone().rotateX(Math.PI / 2), [-1, 1].flatMap(s => [-.25, .2].map(z => [s * .385, .03, z])), { tone: .2 }), many(box(.05, .02, .13), [-1, 1].map(s => [s * .07, .034, 0]), { tone: .1 }));

  // Armor clamp: anchor plate, stopper body and two rings that grip the fanned armor wires. The cable runs along x.
  const lay = o => turn(group(o), 0, 0, -Math.PI / 2), clamp = group(at(box(.03, .42, .42, { tone: .5 }), .105, -.21, 0), lay(many(cyl(.018, .018, .03, {}, 6), [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [a * .165, .058, b * .165]), { tone: .85 })), lay(at(revolve([[.03, 0], [.06, 0], [.06, .05], [.095, .1], [.095, .13], [.03, .13]], {}, { tone: .75 }, 40), 0, -.04, 0)),
    lay(many(washer(.12, .03, .025, {}, 48), [[0, -.075, 0], [0, -.125, 0]], { tone: .9 })), lay(many(cyl(.009, .009, .13, {}, 6), Array.from({ length: 8 }, (_, i) => [.1 * Math.cos(i * Math.PI / 4), -.145, .1 * Math.sin(i * Math.PI / 4)]), { tone: .35 })),
    weld(group(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); return tube([[-.02, .02 * c, .02 * s], [-.12, .03 * c, .03 * s], [-.17, .07 * c, .07 * s], [-.19, .11 * c, .11 * s]], .0045, {}, 8, 5); })), { tone: .8 }), lay(at(cyl(.011, .011, .34, { tone: .95 }, 16), 0, -.46, 0)));
  // Splice closure on its bracket: canister with V-clamp, two saddles and cable tails.
  const can = weld(group(revolve([[0, 0], [.12, 0], [.12, .06], [.132, .07], [.132, .1], [.12, .11], [.12, .3], [.108, .335], [.07, .35], [0, .35]], { crease: .8 }, {}, 48)), { tone: .85 }), saddle = x => group(at(box(.05, .035, .12), x, .026, 0), at(turn(cyl(.032, .032, .05, {}, 20), 0, 0, Math.PI / 2), x + .025, .07, 0), at(cyl(.008, .008, .09, {}, 6), x, .02, .046), at(cyl(.008, .008, .09, {}, 6), x, .02, -.046));
  const closure = group(at(slab(1, .026, .3, .02, { tone: .55 }), 0, 0, 0), weld(group([-.36, .36].map(x => group(at(box(.05, .05, .3), x, -.05, 0), at(box(.05, .5, .04), x, -.55, .12), at(box(.05, .5, .04), x, -.55, -.12), at(box(.05, .02, .34), x, -.56, 0)))), { tone: .5 }), at(can, 0, .026, 0), at(turn(weld(group(box(.03, .05, .045), at(turn(cyl(.009, .009, .11, {}, 6), 0, 0, Math.PI / 2), .055, .025, 0)), { tone: .3 }), 0, -Math.PI / 4), .09, .086, .09),
    weld(group(...[0, 1, 2, 3, 4, 5].map(i => at(box(.006, .2, .02), .122 * Math.sin(i * Math.PI / 3 + .26), .15, .122 * Math.cos(i * Math.PI / 3 + .26)))), { tone: .6 }), weld(group(saddle(-.4), saddle(.4)), { tone: .4 }), tube([[.1, .09, 0], [.4, .096, 0], [.62, .1, 0]], .016, { tone: .1 }), tube([[-.1, .09, 0], [-.4, .096, 0], [-.62, .1, 0]], .013, { tone: .7, accent: 1 }));

  // Ducts. Each pipe has a bell mouth outside; the unused ones have a plug.
  const pipe = (len, plug) => weld(group(revolve([[.044, 0], [.055, 0], [.055, len - .13], [.067, len - .1], [.067, len], [.056, len], [.056, len - .08], [.044, len - .1]], { crease: .8 }, {}, 28), plug ? at(cyl(.052, .052, .06, {}, 24), 0, len - .03, 0) : null, plug ? at(cyl(.02, .02, .03, {}, 6), 0, len + .03, 0) : null));
  const L1 = .95, spacer = (x, zs, ys) => at(box(.035, ys, zs), x, DY - ys / 2, DZ), ducts = group(weld(group(four.map(([y, z], i) => at(lay(pipe(L1, i !== 3)), X - W - .02, DY + y, DZ + z))), { tone: .7 }), weld(group(spacer(X + .28, .33, .33), spacer(X + .55, .33, .33)), { tone: .35 }));
  const land = group(weld(group([-.09, .09].map(z => at(turn(lay(pipe(.8, z < 0)), 0, Math.PI), -X + W + .02, DY, DZ + z))), { tone: .7 }), spacer(-X - .3, .34, .16), tube([[-X + .5, DY, DZ + .09], [-X, DY, DZ + .09], [-X - .7, DY, DZ + .09], [-X - 1, DY - .02, DZ + .09], [-X - 1.25, DY - .02, DZ + .09]], .014, { tone: .8, accent: 1 }));

  // Beach: a soil layer that slopes into the sea.
  const bx = Array.from({ length: 25 }, (_, i) => X + i * 2.2 / 24), by = x => { const t = (x - X) / 2.2; return .09 * Math.sin(Math.PI * Math.min(1, t * 2.6)) ** 2 - 1.02 * t ** 1.35; }, prof = [...bx.map(x => [x, by(x)]), ...[...bx].reverse().map(x => [x, by(x) + TOP])], SEA = -.62;
  const top = () => { const pos = [], idx = [], N = 14; bx.forEach((x, i) => { for (let j = 0; j <= N; j++) { pos.push(x, by(x) + .002, Z0 + (Z1 - Z0) * j / N); if (i && j) { const a = i * (N + 1) + j, b = a - N - 1; idx.push(b - 1, b, a - 1, a - 1, b, a); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, { kind: KIND.ground, tone: .9 }); };
  const wet = bx.filter(x => by(x) < SEA), beach = group(at(extrude(prof, Z1 - Z0, { tone: .85 }), 0, 0, (Z0 + Z1) / 2), top(), poly(prof, Z1 + .002), at(extrude([[wet[0] - .06, SEA], [X + 2.2, SEA], ...[...wet].reverse().map(x => [x, by(x) + .004])], Z1 - Z0 - .004, { kind: KIND.water, tone: .6, cast: false }), 0, 0, (Z0 + Z1) / 2),
    many(new T.IcosahedronGeometry(1, 0).scale(1.3, .7, 1), [[2.05, -.75, .11], [2.2, -.6, .07], [2.5, -.05, .09], [2.75, -.72, .06], [2.95, -.6, .1]].map(([x, z, r], i) => [x, by(x) + r * .2, z, i, r]), { tone: .55 }));
  // Sea cable: bare in the duct, then in split iron pipe through the surf zone.
  const P0 = [X + .78, DY + .075, DZ + .075], seg = 13, sp = .098, tilt = -.13, shell = revolve([[.022, 0], [.05, 0], [.05, .012], [.036, .02], [.036, .068], [.056, .074], [.056, .096], [.022, .096]], {}, {}, 20);
  const iron = many(shell, Array.from({ length: seg }, (_, i) => [0, i * sp, 0]), { tone: .5 }), sea = at(turn(group(at(cyl(.0188, .0188, 1.85, { tone: .15 }, 16), 0, 0, 0), at(iron, 0, .36, 0), at(cyl(.0155, .0155, .06, { tone: .8 }, 16), 0, 1.85, 0), at(cyl(.0085, .0085, .06, { tone: .95 }, 12), 0, 1.91, 0), at(cyl(.004, .004, .05, { tone: .6, accent: 1 }, 8), 0, 1.97, 0)), 0, 0, -Math.PI / 2 + tilt), ...P0);

  return assembly({ id: 'manhole', name: 'Beach manhole', dims: [7, 3.65, 1.3], parts: [
    { name: 'Cover', note: 'A lockable cover at ground level is the only part that people on the beach can see.', node: cover, at: [HX, .012, HZ], explode: [[0, 1.2, 0], [-3.5, 1.2, 0]] },
    { name: 'Ground', note: 'Soil and sand hide the room. A sign warns boats not to anchor over the cable.', node: at(group(ground), -HX, 0, -HZ), at: [HX, 0, HZ], explode: [[0, .2, 0], [-3.5, .2, 0]] },
    { name: 'Access shaft', note: 'Concrete rings with steps lead down through the soil.', node: shaft, at: [HX, TOP, HZ], explode: [[0, 1.4, 0], [0, 1.4, -2.3]] },
    { name: 'Roof slab', note: 'Carries the soil above and has an opening for the shaft.', node: at(group(roof), -HX, 0, -HZ), at: [HX, 0, HZ], explode: [[0, .35, 0], [0, .35, -2.1]] },
    { name: 'Vault', note: 'A concrete room of about 3 by 2 by 2 meters, drawn here with one side cut away.', node: vault },
    { name: 'Ladder', note: 'Lets a technician climb down to the joint.', node: at(ladder, HX - .1, BOT + W, Z0 + W + .2) },
    { name: 'Splice closure', note: 'A sealed canister in which the sea and land fibers are joined.', node: closure, at: [-.05, -1.5, -.05], explode: [[0, 0, 1.15], [0, -.75, 1.15], [-1.35, -.75, 1.15]] },
    { name: 'Armor clamp', note: 'Grips the steel wires of the sea cable, so that waves cannot pull on the joint.', node: clamp, at: [X - W - .12, DY + .075, DZ + .075], explode: [[-.3, 0, 0], [-.3, 0, 1.9], [-.3, -.4, 1.9]] },
    { name: 'Sea ducts', note: 'Four pipes toward the sea. The spare ones wait for later cables.', node: ducts, explode: [1.15, 0, 0] },
    { name: 'Sea cable', note: 'Comes ashore in split iron pipe that protects it from surf and stones.', node: sea, explode: [1.6, 0, 0] },
    { name: 'Beach', note: 'The cable lies in a trench under the sand.', node: beach, explode: [[0, .5, 0], [1.8, .5, 0]] },
    { name: 'Land cable', note: 'Leads through other ducts to the cable landing station.', node: land, explode: [-1.25, 0, 0] },
  ] });
};
