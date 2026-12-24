// Slice through a street with a telecom manhole, in metres. y = 0 is the road surface. The front of the
// block and of the chamber is cut away at z = F, so the inside shows.
export const meta = {
  id: 'streetduct', name: 'Street manhole and ducts', tier: 'Underground',
  caption: 'A slice of street: fiber cables run through plastic ducts and are joined in a concrete manhole.',
  source: ['https://umaec.umich.edu/for.archs/details/Electrical/26054307%20-%208x4x6%20PRE-CAST%20TELECOMMUNICATIONS%20MANHOLE.pdf', 'https://www.rd.usda.gov/files/UTP_Bulletins_1753F-151.pdf', 'https://www.millsltd.com/duct-54-fittings-grey-965mm-od-uqyxsq/duct-pvc-grey-965mm-od-pack-of-115-x-6-metre-lengths-duct-54', 'https://www.commscope.com/network-type/data-centers/building-entrance-solutions/fiber-optic-splice-closures-fosc/itemw85265-000/'],
  view: { target: [0, .24, 0], height: 8.2, radius: 7.2 },
};
export default k => {
  const { T, KIND, mergeGeometries, mesh, group, at, turn, box, cyl, ball, ring, washer, revolve, many, weld, tube, bar, extrude, assembly } = k, P = Math.PI;
  const arc = (x, z, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });
  const disc = (x, z, r, n = 48) => arc(x, z, r, 0, 2 * P, n).slice(0, n), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /** Plate of height h on y = 0 from an outline in x and z. */
  const flat = (pts, h, hint, holes) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  /** Wall from an outline in x and y, between two depths. */
  const slice = (pts, z0, z1, hint, holes) => at(extrude(pts, z1 - z0, hint, holes), 0, 0, (z0 + z1) / 2);
  /** Black section face in front of a cut wall. */
  const section = (pts, z) => slice(pts, z, z + .004, { kind: KIND.cut, tone: 0 });
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [q, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(q, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const L = 1.75, B = -1, F = .46, W = 1.346, wall = .127, back = -.737, top = -.3, roof = .152, floor = -2.409, low = -2.85, hx = .62, hz = -.08; // hx, hz: the opening
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const inside = (x, y) => Math.abs(x) < W + .07 && y > floor - .07;
  /** Stones in the section faces: one list for the front face (z = F) and one for the right face (x = L). */
  const stones = (n, y0, y1, r, skip) => { const f = [], s = []; for (let i = 0; i < n * (skip ? 3 : 1); i++) { const x = -L + .07 + rnd(i) * (2 * L - .14), y = y0 + .05 + rnd(i + .37) * (y1 - y0 - .1), q = r * (.5 + rnd(i + .71)); if (!skip?.(x, y)) f.push([x, y, F, 0, q * 1.35, q, .012]); } for (let i = 0; i < n * .42; i++) { const z = B + .07 + rnd(i + .13) * (F - B - .14), y = y0 + .05 + rnd(i + .57) * (y1 - y0 - .1), q = r * (.5 + rnd(i + .91)); if (!(Math.abs(y + 1.15) < .24 && Math.abs(z + .16) < .24)) s.push([L, y, z, 0, .012, q, q * 1.35]); } return [...f, ...s]; };
  const pebble = new T.SphereGeometry(1, 9, 5);

  // Soil: a trough that holds the chamber, on a bed of compacted stone.
  const jag = Array.from({ length: 15 }, (_, i) => [L - i * L / 7, low + (i % 14 ? (rnd(i + 3) - .5) * .14 : 0)]), bed = floor - .305;
  const trough = [[-L, top], [-W, top], [-W, floor], [W, floor], [W, top], [L, top], ...jag];
  const soil = group(weld(group(slice(trough, back, F), slice([[-L, top], [L, top], ...jag], B, back)), { tone: .62 }), slice(rect(-W - .12, bed, W + .12, floor), F - .02, F + .003, { tone: .8 }),
    many(pebble, stones(48, low + .08, top, .055, (x, y) => inside(x, y) || y < floor + .02 && y > bed - .06 && Math.abs(x) < W + .18), { tone: .82 }), many(pebble, Array.from({ length: 84 }, (_, i) => { const r = Math.floor(i / 21); return [-W - .02 + (i % 21 + (r & 1) * .5 + rnd(i) * .3) * (2 * W) / 21, bed + .045 + r * .073 + rnd(i + .5) * .012, F + .004, 0, .034 + rnd(i + .2) * .026, .026 + rnd(i + .8) * .012, .01]; }), { tone: .92 }));

  // Road: asphalt on a stone course, a kerb with paving at the back and a painted line.
  const hole = disc(hx, hz, .475), bedZ = -.7;
  const road = group(at(flat(rect(-L, B, L, F), .2, { tone: .74 }, [hole]), 0, -.3, 0), at(flat(rect(-L, bedZ, L, F), .1, { tone: .2 }, [hole]), 0, -.1, 0), at(flat(rect(-L, B, L, bedZ), .2, { tone: .82 }), 0, -.1, 0),
    many(box(.86, .13, .13), [-1.312, -.437, .437, 1.312].map(x => [x, 0, bedZ + .07]), { tone: .95 }), many(box(.42, .012, .15), Array.from({ length: 8 }, (_, i) => [-1.53 + i * .4375, .1, -.92]), { tone: .9 }),
    many(box(.6, .006, .09), [[-1.2, 0, .3], [-.25, 0, .3], [1.42, 0, .3]], { tone: .98, eachId: false }), many(pebble, stones(80, -.32, -.08, .038), { tone: .94 }));

  // Frame with ribs, and the cover with studs and two lifting slots.
  const frame = group(revolve([[.343, 0], [.47, 0], [.47, .03], [.4, .045], [.4, .254], [.362, .254], [.362, .2], [.343, .2]], {}, { tone: .5 }, 72), weld(group(Array.from({ length: 10 }, (_, i) => turn(at(box(.06, .17, .02), .43, .03, 0), 0, i * P / 5, 0))), { tone: .42 }));
  const studs = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * .085, z = j * .085; if (Math.hypot(x, z) < .265 && !(j === 0 && Math.abs(i) > 1)) studs.push([x, .05, z, P / 4]); }
  const lidd = group(revolve([[0, 0], [.33, 0], [.355, .05], [0, .05]], {}, { tone: .36 }, 72), at(washer(.325, .3, .006, { tone: .55 }, 72), 0, .05, 0), many(box(.04, .008, .04), studs, { tone: .62, eachId: false }), many(box(.05, .003, .02), [[-.215, .05, 0], [.215, .05, 0]], { tone: .02 }));

  // Roof slab with the round opening, a grade ring and lifting eyes.
  const slab = group(flat(rect(-W, back, W, F), roof, { tone: .86 }, [disc(hx, hz, .343)]), section(rect(-W, 0, W, roof), F), many(new T.TorusGeometry(.045, .012, 8, 20), [[-1.1, roof + .02, -.5], [-1.1, roof + .02, .2], [1.2, roof + .02, -.55]], { tone: .3 }), at(washer(.45, .343, .02, { tone: .7 }), hx, roof, hz));

  // Chamber: walls, floor with a sump, cable racks, duct mouths and two older cables on the back wall.
  const U = [[-W, top - roof], [-W + wall, top - roof], [-W + wall, floor + wall], [W - wall, floor + wall], [W - wall, top - roof], [W, top - roof], [W, floor], [-W, floor]], iy = floor + wall, bz = back + wall;
  const ports = [[-1.08, -.09], [-1.08, -.23], [-1.22, -.09], [-1.22, -.23]], rack = x => [at(box(.05, 1.5, .03), x, iy + .16, bz + .015), ...[.35, .62, .89].map(y => at(box(.035, .03, .2), x, iy + y, bz + .13)), ...[.35, .62, .89].map(y => at(box(.035, .06, .015), x, iy + y, bz + .23))];
  const run = (y, z, sag) => [[-W + wall, -1.22, -.23], [-1.08, -1.24, -.28], [-.98, y, z], [-.3, y - sag, z], [.22, y, z], [.9, y - sag, z], [1.1, -1.2, -.3], [W - wall, -1.15, -.16]];
  const chamber = group(slice(U, bz, F, { tone: .9 }), slice(rect(-W, floor, W, top - roof), back, bz, { tone: .9 }), section(U, F), at(box(.3, .004, .3, { tone: .04 }), -.55, iy, .1), at(flat(rect(-.72, -.07, -.38, .27), .012, { tone: .6 }, [rect(-.69, -.04, -.41, .24)]), 0, iy, 0), many(box(.27, .012, .02), [0, 1, 2].map(i => [-.55, iy + .004, .035 + i * .065]), { tone: .7, eachId: false }),
    weld(group([-1.05, -.3, .22, 1.06].flatMap(rack)), { tone: .4 }), many(washer(.0625, .045, .02).geometry.rotateZ(-P / 2), ports.map(([y, z]) => [-W + wall, y, z]), { tone: .6 }), many(cyl(.045, .045, .004, {}, 24).geometry.rotateZ(-P / 2), ports.map(([y, z]) => [-W + wall + .002, y, z]), { tone: .03 }),
    tube(run(-1.62, bz + .1, .03), .026, { tone: .2 }, 90, 10), tube(run(-1.89, bz + .13, .04), .032, { tone: .3 }, 90, 10));

  const ladder = weld(group([-.2, .2].map(x => box(.05, 1.8, .025).translateX(x)), Array.from({ length: 6 }, (_, i) => bar([-.2, .16 + i * .3, 0], [.2, .16 + i * .3, 0], .014, {}, 10)), [-.2, .2].flatMap(x => [.25, 1.55].map(y => at(box(.04, .03, .1), x, y, -.05)))), { tone: .8 });

  // Dome splice closure, lying along x: base with cable seals, clamp ring and dome.
  const lay = o => turn(group(o), 0, 0, P / 2);
  const closure = group(lay([revolve([[0, 0], [.074, 0], [.075, .28], [.066, .325], [.04, .348], [0, .355]], { crease: .7 }, { tone: .3 }, 40), at(revolve([[.08, -.04], [.1, -.04], [.1025, -.02], [.1025, .02], [.1, .04], [.08, .04]], {}, { tone: .62 }, 40), 0, 0, 0), at(cyl(.07, .076, .09, { tone: .36 }, 40), 0, -.13, 0), many(washer(.0775, .07, .008).geometry, [.08, .13, .18, .23].map(y => [0, y, 0]), { tone: .4 })]),
    many(cyl(.017, .017, .06, {}, 16).geometry.rotateZ(P / 2), [[.19, .03, .03], [.19, .03, -.03], [.19, -.03, .03], [.19, -.03, -.03]], { tone: .15 }), at(box(.05, .035, .05, { tone: .85 }), 0, .1, 0), tube([[.16, -.03, .03], [.26, -.03, .03], [.32, -.05, .03], [.36, -.12, .03]], .0105, { tone: .92, accent: 2 }, 30, 8), tube([[.16, -.03, -.03], [.27, -.03, -.03], [.36, -.05, -.03], [.41, -.12, -.03]], .0105, { tone: .92, accent: 2 }, 30, 8), weld(group([-.2, .02].map(x => at(box(.03, .02, .19), x, -.12, 0))), { tone: .5 }));

  // Spare cable, coiled and tied.
  const loops = [0, 1, 2, 3, 4].map(i => { const R = .27 + (i % 3) * .014, m = ring(R, .0105, { tone: .92, accent: 2 }, 56); m.geometry.rotateX(P / 2); return at(m, (rnd(i) - .5) * .02, (rnd(i + 9) - .5) * .02, i * .017); });
  const coil = group(loops, many(box(.06, .05, .12), [0, 1, 2, 3].map(i => { const a = P / 4 + i * P / 2; return [Math.cos(a) * .283, Math.sin(a) * .283 - .025, .035]; }), { tone: .15 }), tube([[.27, 0, .08], [.29, .12, .08], [.36, .24, .06], [.42, .32, .02]], .0105, { tone: .92, accent: 2 }, 24, 8));

  // Ducts to the next manhole. One is opened step by step: duct, sub-ducts, cable, fibres.
  const pipe = (r, th, l, hint, x) => at(turn(washer(r, r - th, l, hint, 40), 0, 0, -P / 2), x, 0, 0), len = L - W + wall + .1;
  const ducts = group(ports.map(([y, z], i) => at(group(pipe(.0483, .0035, len, { tone: .74 }, 0), pipe(.056, .008, .07, { tone: .6 }, .27), i < 3 && [0, 1, 2].map(q => { const a = q * 2.094 + .5; return at(pipe(.02, .002, len + (i ? .06 : .14), { tone: [.95, .4, .7][q] }, 0), 0, Math.sin(a) * .0235, Math.cos(a) * .0235); }), i === 0 && [bar([0, .0113, .0206], [len + .3, .0113, .0206], .011, { tone: .92, accent: 2 }, 16), many(cyl(.0022, .0022, .1, {}, 6).geometry.rotateZ(-P / 2), [0, 1, 2, 3, 4, 5].map(q => [len + .29, .0113 + Math.sin(q * 1.047) * .0062, .0206 + Math.cos(q * 1.047) * .0062]), { tone: .97, accent: 1 })]), 0, y, z)));

  const part = (name, note, node, pos, ...explode) => ({ name, note, node: fuse(group(node)), at: pos, explode });
  return assembly({ id: 'streetduct', name: 'Street manhole and ducts', dims: [3.5, 2.95, 1.46], parts: [
    part('Manhole cover', 'A heavy iron lid that carries the weight of traffic.', lidd, [hx, -.05, hz], [0, 5.0, 0]),
    part('Cover frame', 'Holds the lid level with the road.', frame, [hx, -.254, hz], [0, 4.2, 0]),
    part('Road', 'Asphalt on a layer of crushed stone, with the curb and the sidewalk behind it.', road, [0, 0, 0], [0, 1.86, 0]),
    part('Roof slab', 'Concrete that is strong enough for trucks.', slab, [0, top - roof, 0], [0, .25, 0], [-3.9, .25, 0]),
    part('Chamber', 'A concrete room with steel racks that keep the cables off the floor.', chamber, [0, 0, 0]),
    part('Ladder', 'The way down for a technician.', ladder, [hx, iy, bz + .1], [0, 0, 4.64]),
    part('Splice closure', 'A sealed dome that protects the points where fibers are joined.', closure, [-.74, iy + .7, bz + .16], [0, 0, 2.9]),
    part('Slack coil', 'Spare cable, so that the closure can be lifted out for work.', coil, [.1, iy + .42, bz + .26], [0, 0, 2.8]),
    part('Ducts', 'Plastic pipes to the next manhole. Small ducts inside carry the fiber cables.', ducts, [W - wall, 0, 0], [1.95, 0, 0]),
    part('Soil', 'Earth and a bed of compacted stone that stops the manhole from sinking.', soil, [0, 0, 0]),
  ] });
};
