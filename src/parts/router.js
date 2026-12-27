// Fibre terminal and Wi-Fi router of a home, in millimetres. The router looks towards +z with its sockets at -z.
// The terminal stands on the right with its sockets towards +x.
export const meta = {
  id: 'router', name: 'Home fiber and Wi-Fi', tier: 'Interior',
  caption: 'The fiber from the street ends in the small terminal, and the router shares the connection by cable and Wi-Fi.',
  source: ['https://www.tp-link.com/us/home-networking/wifi-router/archer-ax55/', 'https://www.scribd.com/document/413845547/Nokia-7368-ISAM-ONT-G-010G-A-for-Optical-LAN-Data-Sheet-En', 'https://hi-network.com/web/pdf/huawei-echolife-hg8245h-brochure-datasheet.pdf'],
  view: { target: [.025, .173, -.025], height: .71, radius: .77 },
};
export default k => {
  const { T, KIND, mergeGeometries, mesh, group, at, turn, box, cyl, washer, slab, many, weld, tube, extrude, assembly } = k, P = Math.PI;
  const arc = (x, z, r, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });
  const disc = (x, z, r, n = 18) => arc(x, z, r, 0, 2 * P, n).slice(0, n);
  const rr = (x0, z0, x1, z1, r = 1, n = 6) => [...arc(x1 - r, z1 - r, r, 0, P / 2, n), ...arc(x0 + r, z1 - r, r, P / 2, P, n), ...arc(x0 + r, z0 + r, r, P, 1.5 * P, n), ...arc(x1 - r, z0 + r, r, 1.5 * P, 2 * P, n)];
  /** Plate of height h on y = 0 from an outline in x and z. */
  const flat = (pts, h, hint, holes) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  /** Shell through rounded rectangles [half x, half z, radius, y], flat between the rings. */
  const shell = (rows, hint) => { const rings = rows.map(([a, b, r, y]) => rr(-a, -b, a, b, r).map(([x, z]) => [x, y, z])), n = rings[0].length, pos = []; for (let i = 1; i < rings.length; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, a = rings[i - 1][j], b = rings[i - 1][q], c = rings[i][j], d = rings[i][q]; pos.push(...a, ...c, ...b, ...b, ...c, ...d); } const o = rings.at(-1); for (let j = 1; j < n - 1; j++) pos.push(...o[0], ...o[j + 1], ...o[j]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return mesh(g, hint); };
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [k, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const mm = o => { const g = fuse(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  const dark = { tone: .06 }, chipT = { tone: .13 }, tin = { tone: .92 }, pcb = { tone: .46 }, white = { tone: .95 };
  const A = 130.5, B = 67.2;                                      // half width and depth of the router

  // Router cover: folded shell with two fields of slanted air slots and a row of lights at the front edge.
  const slots = [], S = (x, z, l, s) => slots.push([x, 28.05, z, s * .6, l, 1, 3]);
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) { S(s * (35 + i * 11.5), -25, 26, s); S(s * (35 + i * 11.5), 17, 26, -s); }
  const cover = group(shell([[A, B, 12, 0], [A, B, 12, 14], [A - 12, B - 12, 9, 28]], { tone: .2 }), at(flat([[-14, -B + 12], [14, -B + 12], [22, B - 12], [-22, B - 12]], 1.2, { tone: .34 }), 0, 28, 0), many(box(1, 1, 1), slots, { ...dark, eachId: false }), at(k.ring(9, .8, white, 40), 0, 29.4, -20), at(cyl(3, 3, .5, white, 20), 0, 29.2, -20),
    many(box(7, 1.2, 2.4).geometry.rotateX(P / 4), [-3, -2, -1, 0, 1, 2, 3].map(i => [i * 13, 20.6, B - 5.2]), { kind: KIND.signal, tone: .6, accent: 2 }));

  // Four antennas: hinge, knuckle and tapered blade.
  const blade = extrude([[-9, 0], [9, 0], [10.5, 24], [8.5, 148], [6, 152], [-6, 152], [-8.5, 148], [-10.5, 24]], 7, {}), antenna = (x, a) => at(turn(group(weld(group(at(blade.clone(), 0, 12, 0), at(box(14, 14, 9), 0, 0, 0)), { tone: .22 }), at(box(1.2, 116, .6, { tone: .5 }), 0, 34, 3.6), at(turn(cyl(6, 6, 20, { tone: .4 }, 24), 0, 0, P / 2), 10, 2, 0)), 0, 0, a), x, 0, 0);
  const antennas = group(antenna(-112, .13), antenna(-40, .04), antenna(40, -.04), antenna(112, -.13));

  // Router base: tray with ribs, screw posts, slots and feet.
  const vents = [-1, 1].flatMap(s => Array.from({ length: 11 }, (_, i) => rr(s * (26 + i * 8) - 1.4, -34, s * (26 + i * 8) + 1.4, 30, 1.3, 3)));
  const tray = group(flat(rr(-A, -B, A, B, 12), 2, { tone: .24 }, vents), at(flat(rr(-A, -B, A, B, 12), 9, { tone: .24 }, [rr(-A + 2.6, -B + 2.6, A - 2.6, B - 2.6, 9.4)]), 0, 2, 0), weld(group([[-118, -52], [118, -52], [-118, 54], [118, 54], [0, 54]].map(([x, z]) => at(washer(4, 1.6, 8), x, 2, z)), [-46, 44].map(z => at(box(228, 4, 1.6), 0, 2, z))), { tone: .36 }),
    many(cyl(7, 6, 2.4, {}, 24), [[-112, -2.4, -50], [112, -2.4, -50], [-112, -2.4, 50], [112, -2.4, 50]], dark), many(box(24, 12, 5), [-112, -40, 40, 112].map(x => [x, 6, -B + .4]), { tone: .34 }));

  // Router board: shield cans, sockets, coils and the leads to the antennas.
  const jack = (w, h, d, hint) => group(box(w, h, d, hint), at(box(w - 3, .4, d - 5, { tone: .8 }), 0, h, 1)), dots = [], legs = [];
  for (let i = 0; i < 60; i++) { const x = -106 + (i * 47 % 212), z = -14 + (i * 29 % 62); if (!(Math.abs(x) < 38 && z < 34) && !(x > -100 && x < -50 && z > -12 && z < 34) && !(x > 52 && x < 100 && z > -12 && z < 34)) dots.push([x, 1.6, z]); }
  for (let i = 0; i < 12; i++) for (const x of [-27, 27]) legs.push([x + 6.4, 1.6, -9 + i * 1.6, 0, 1.6, .5, .9], [x - 6.4, 1.6, -9 + i * 1.6, 0, 1.6, .5, .9]);
  const can = (x, z, w, d) => group(at(slab(w, 3.6, d, 1.4, tin), x, 1.6, z), at(slab(w - 5, .4, d - 5, 1, { tone: .82 }), x, 5.2, z), many(cyl(1, 1, .1, {}, 8), Array.from({ length: 12 }, (_, i) => [x - w / 2 + 7 + (i % 4) * (w - 14) / 3, 5.6, z - d / 2 + 8 + (i >> 2) * (d - 16) / 2]), { ...dark, eachId: false }));
  const board = group(flat(rr(-112, -54, 112, 50, 3), 1.6, pcb, [disc(-106, 44, 1.8), disc(106, 44, 1.8), disc(0, 44, 1.8)]), can(-75, 11, 46, 42), can(76, 11, 46, 42), at(box(22, 2, 22, chipT), 0, 1.6, 4), at(flat(rr(-9, -5, 9, 13, 1), .5, { tone: .7 }), 0, 3.6, 0), many(box(12, 1.4, 20), [[-27, 1.6, 0], [27, 1.6, 0]], chipT), many(box(1, 1, 1), legs, { ...tin, eachId: false }),
    at(jack(16.5, 13.5, 21, { tone: .3 }), -78, 1.6, -45), at(jack(68, 13.5, 21, { tone: .84 }), -30, 1.6, -45), many(box(.8, 13.6, 21.2), [-47, -30, -13].map(x => [x, 1.6, -45]), { tone: .4 }), at(jack(14, 7, 18, tin), 28, 1.6, -44), at(box(10, 11, 14, chipT), 56, 1.6, -46), at(box(9, 9, 12, { tone: .3 }), 82, 1.6, -46),
    many(box(16, 3, 8), [[-78, 1.6, -26], [-47, 1.6, -26], [-26, 1.6, -26], [-6, 1.6, -26]], chipT), many(slab(9, 4.4, 9, 2).geometry, [[60, 1.6, -28], [72, 1.6, -28], [42, 1.6, 40]], { tone: .3 }), many(cyl(3.6, 3.6, 8, {}, 20), [[86, 1.6, -28], [96, 1.6, -28]], { tone: .76 }), many(box(2.4, 1, 1.3), dots, { ...tin, eachId: false }),
    [[-60, 32, -108], [-88, 32, -112], [60, 32, 108], [90, 32, 112]].map(([x, z, e], i) => tube([[x, 5, z], [x + Math.sign(x) * 8, 8, z + 5], [Math.sign(x) * (106 - (i % 2) * 8), 6, 24], [Math.sign(x) * (106 - (i % 2) * 6), 5, -30], [e, 9, -56]], .9, { tone: .1 }, 40, 6)));

  const sink = group(box(64, 2.4, 52, { tone: .6 }), many(box(1.3, 15, 52), Array.from({ length: 15 }, (_, i) => [-30.8 + i * 4.4, 2.4, 0]), { tone: .9 }), many(cyl(2.6, 2.6, 5, {}, 16), [[-26, 2.4, 29], [26, 2.4, 29], [-26, 2.4, -29], [26, 2.4, -29]], { tone: .7 }), many(box(8, 2.4, 7), [[-26, 0, 28.6], [26, 0, 28.6], [-26, 0, -28.6], [26, 0, -28.6]], { tone: .6 }));

  // Network cable: two plugs and the cable from the router to the terminal.
  const plug = group(at(box(11.7, 8, 21.5, { tone: .9 }), 0, -4, 0), at(box(6, 1.2, 14, { tone: .98 }), 0, 4.6, -2), many(box(.6, .6, 6), [0, 1, 2, 3, 4, 5, 6, 7].map(i => [-3.6 + i * 1.02, 3.7, 7.6]), { tone: .97, accent: 3, eachId: false }), at(turn(cyl(4.6, 3.4, 13, { tone: .7 }, 20), -P / 2), 0, 0, -10));
  const lead = group(plug, tube([[0, 0, -20], [0, 0, -40], [12, -2, -56], [60, -8, -62], [256, -8, -62], [322, -8, -56], [339, -4, -40], [340, 0, -22]], 2.9, { tone: .85 }, 90, 10), at(plug.clone(), 340, 0, 0));

  // Fibre terminal: sockets look towards +x.
  const a = 41, b = 52.5, round = (o = 0) => rr(-a + o, -b + o, a - o, b - o, 7 - o);
  const lid = group(shell([[a, b, 7, 0], [a, b, 7, 21], [a - 3, b - 3, 5, 24.5]], { tone: .92 }), many(box(44, .3, 1.8), Array.from({ length: 9 }, (_, i) => [-6, 24.5, -34 + i * 5]), { ...dark, eachId: false }), many(cyl(1.5, 1.5, .4, {}, 14), [0, 1, 2, 3].map(i => [28, 24.5, 14 + i * 8]), { kind: KIND.signal, tone: .6, accent: 2 }), many(box(4, .2, 1), [0, 1, 2, 3].map(i => [22, 24.5, 14 + i * 8]), { ...dark, eachId: false }), at(box(.6, 11, 11, dark), a, -5, -30), at(box(.8, 13, 15, { tone: .7 }), a, -6.5, 22), at(box(1, 9, 10.6, dark), a, -4.5, 22), at(box(.6, 6, 6, { tone: .6 }), a, -3, -6));
  const foot = group(flat(round(), 2, { tone: .84 }), at(flat(round(), 10, { tone: .84 }, [round(2.2)]), 0, 2, 0), weld(group([[-30, -42], [30, -42], [-30, 42], [30, 42]].map(([x, z]) => at(washer(3.6, 1.4, 6), x, 2, z)), [-20, 0, 20].map(z => at(box(72, 2.4, 1.4), 0, 2, z))), { tone: .74 }), many(cyl(5, 4.4, 2, {}, 20), [[-30, -2, -42], [30, -2, -42], [-30, -2, 42], [30, -2, 42]], dark));
  const card = group(flat(rr(-36, -47, 36, 47, 2), 1.6, pcb, [disc(-30, -42, 1.6), disc(-30, 42, 1.6)]), at(box(17, 2, 17, chipT), -8, 1.6, 8), at(box(10, 1.4, 14, chipT), -20, 1.6, -14), at(jack(16.5, 13.5, 21, { tone: .3 }), 0, 1.6, -38), at(box(13, 11, 9, chipT), 31, 1.6, -30), at(box(9, 7, 7, { tone: .6 }), 33, 1.6, -6), at(box(14, 3, 16, chipT), 6, 1.6, -10), many(cyl(3.4, 3.4, 9, {}, 20), [[-26, 1.6, 30], [-17, 1.6, 30], [18, 1.6, -36]], { tone: .3 }), at(slab(9, 4, 9, 2, { tone: .3 }), -22, 1.6, -34), many(box(2.2, 1, 1.2), Array.from({ length: 22 }, (_, i) => [-32 + (i * 17 % 44), 1.6, -44 + (i * 37 % 88)]).filter(([x, , z]) => !(x > -18 && x < 2 && z > -2 && z < 18) && !(x < -14 && z > -22 && z < -6) && !(z < -24 && x > -28 && x < 10)), { ...tin, eachId: false }));
  // Optical module: metal can with the lasers inside and the square SC socket.
  const optic = group(at(box(20, 6, 15, tin), -12, 0, 0), at(turn(cyl(3, 3, 9, { tone: .8 }, 20), 0, 0, -P / 2), -2, 4, 0), at(turn(cyl(2.7, 2.7, 6, { tone: .5 }, 18), 0, 0, P / 2), -21, 3, 0), group(at(box(16, 2, 13, { tone: .3 }), 14, -1, 0), at(box(16, 2, 13, { tone: .3 }), 14, 9, 0), at(box(16, 8, 2, { tone: .3 }), 14, 1, 5.5), at(box(16, 8, 2, { tone: .3 }), 14, 1, -5.5), at(box(1.5, 8, 9, { tone: .5 }), 7, 1, 0), at(turn(cyl(1.6, 1.6, 7, white, 16), 0, 0, -P / 2), 8, 5, 0)), many(box(.7, 4, .7), [-19, -14, -9, -5].flatMap(x => [[x, -3, 6], [x, -3, -6]]), { ...tin, eachId: false }));
  // SC plug. Green means a connector with an angled face.
  const fibre = group(at(box(20, 7.4, 9, { tone: .75, accent: 2 }), 0, -3.7, 0), at(box(9, 8.6, 9.8, { tone: .75, accent: 2 }), -7, -4.3, 0), at(turn(cyl(1.25, 1.25, 9, white, 16), 0, 0, P / 2), -9, 0, 0), many(box(1, 7.8, 9.4), [2, 4.4, 6.8].map(x => [x, -3.9, 0]), { tone: .6, accent: 2, eachId: false }), at(turn(cyl(3.6, 2, 24, { tone: .75, accent: 2 }, 20), 0, 0, -P / 2), 10, 0, 0), tube([[32, 0, 0], [48, 0, 0], [66, -4, -4], [84, -8, -22], [90, -10, -54]], 1.5, { tone: .97 }, 60, 8));

  // Power adapters: a small wall block with two pins for each box, and its cord to the round power socket.
  const block = (x, z) => group(at(slab(44, 28, 62, 6, { tone: .24 }), x, 0, z), at(slab(34, .5, 50, 4, { tone: .4 }), x, 28, z), many(box(2, 7, 16), [x - 6, x + 6].map(q => [q, 11, z - 39]), tin)), plugAt = (x, y, z, ...a) => at(turn(group(cyl(4, 2.6, 15, { tone: .16 }, 20), at(cyl(2.4, 2.4, 6, tin, 16), 0, -5.6, 0)), ...a), x, y, z);
  const power = group(block(26, -112), plugAt(0, 11, -4, -P / 2), tube([[0, 11, -18], [0, 10, -28], [2, 3, -42], [12, 1.6, -58], [24, 5, -74], [26, 9, -83]], 1.5, { tone: .3 }, 60, 8)), power2 = group(block(172, -112), plugAt(225, 7.6, 42, 0, 0, -P / 2), tube([[239, 7.6, 42], [246, 6, 42], [252, 1.6, 34], [252, 1.6, 0], [240, 1.6, -34], [196, 1.6, -58], [176, 5, -74], [172, 9, -83]], 1.5, { tone: .3 }, 110, 8));

  const part = (name, note, node, pos, ...explode) => ({ name, note, node: mm(node), at: m3(pos), explode: explode.map(m3) }), X = 262, Z = -12;
  return assembly({ id: 'router', name: 'Home fiber and Wi-Fi', dims: [.435, .19, .135], parts: [
    part('Router cover', 'Lets the heat out through its slots and shows the status lights.', cover, [0, 13, 0], [0, 60, 0], [-460, 60, 0]),
    part('Antennas', 'Send and receive the radio waves of the Wi-Fi network.', antennas, [0, 20, -B - 4], [0, 257, 0]),
    part('Heat sink', 'Cools the main chip.', sink, [0, 9.5, 2], [0, 300, 0]),
    part('Router board', 'The main chip in the middle, the radios under metal lids and the sockets at the back.', board, [0, 5, 0], [0, 174, 0]),
    part('Router base', 'Holds the board and lets cool air in from below.', tray, [0, 2.4, 0]),
    part('Network cable', 'Joins the terminal to the router.', lead, [-78, 14, -68], [0, 0, -305]),
    part('Terminal cover', 'Thin plastic lid with the lights of the terminal.', lid, [X, 12, Z], [0, 300, 0]),
    part('Optical module', 'Changes light from the fiber into electric signals, and back.', optic, [X + 19, 7, Z + 22], [0, 212, 0]),
    part('Terminal board', 'Turns the signals into normal network traffic.', card, [X, 5, Z], [0, 116, 0]),
    part('Terminal base', 'Stands on a shelf or hangs on the wall.', foot, [X, 2, Z]),
    part('Fiber plug', 'Brings the glass fiber to the module. The green color marks an angled end.', fibre, [X + 46, 12, Z + 22], [95, 0, 0]),
    part('Power adapters', 'One small power supply for each box changes mains power to a low voltage.', power, [82, 0, -B - 2], [0, -20, 0], [-95, -20, 0], [-95, -20, 342]),
    { ...part('Power adapters', 'One small power supply for each box changes mains power to a low voltage.', power2, [82, 0, -B - 2], [110, 0, 0], [110, 0, -60]), n: 12, call: false },
  ] });
};
