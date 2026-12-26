// Beige mini-tower PC of the middle 1990s with monitor, keyboard and mouse, in millimetres.
// Everything faces +x. The case opens towards +z, and the user sits at +x, so "right" is -z.
export const meta = {
  id: 'towerpc', name: 'Tower PC', tier: '1990s',
  caption: 'A beige mini-tower PC with a tube monitor, a keyboard and a ball mouse.',
  source: ['https://www.ardent-tool.com/media/PS2_MOST/ACROREAD/TSSFACT/TFSPC/NEC/2012019.PDF', 'https://www.sony.es/electronics/support/res/manuals/3800/38008184M.pdf', 'https://deskthority.net/wiki/IBM_Enhanced_keyboard'],
  view: { target: [.13, .25, -.13], height: 1.33, radius: 1.5 },
};
export default k => {
  const { T, KIND, mergeGeometries, mesh, group, at, turn, box, cyl, washer, slab, many, weld, tube, extrude, assembly } = k, P = Math.PI;
  const arc = (x, y, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
  const disc = (x, y, r, n = 24) => arc(x, y, r, 0, 2 * P, n).slice(0, n);
  const rr = (x0, y0, x1, y1, r = 1, n = 5) => [...arc(x1 - r, y1 - r, r, 0, P / 2, n), ...arc(x0 + r, y1 - r, r, P / 2, P, n), ...arc(x0 + r, y0 + r, r, P, 1.5 * P, n), ...arc(x1 - r, y0 + r, r, 1.5 * P, 2 * P, n)];
  /** Plate that faces x, from an outline in [z, y]. It starts at x = 0 and goes to x = -h. */
  const front = (pts, h, hint, holes = []) => { const f = q => q.map(([z, y]) => [-z, y]), m = extrude(f(pts), h, hint, holes.map(f)); m.geometry.rotateY(P / 2).translate(-h / 2, 0, 0); return m; };
  /** Skin through closed rings of points, smooth along and around. */
  const loft = (rings, hint, cap) => { const n = rings[0].length, idx = []; for (let i = 1; i < rings.length; i++) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); } if (cap) for (let j = 1; j < n - 1; j++) { const o = (rings.length - 1) * n; idx.push(o, o + j + 1, o + j); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rings.flat(2), 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, hint); };
  /** The same skin, but flat in each segment, for folded plastic. */
  const hard = (rings, hint, cap) => { const m = loft(rings, hint, cap); m.geometry = m.geometry.toNonIndexed(); m.geometry.computeVertexNormals(); return m; };
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [k, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const mm = o => { const g = fuse(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  const beige = { tone: .84 }, steel = { tone: .66 }, dark = { tone: .06 }, black = { tone: .16 };

  // Steel chassis: floor, rear panel with openings, board tray, drive cage and front frame.
  const slots = Array.from({ length: 6 }, (_, i) => rr(-8, 34 + i * 20.3, 88, 46 + i * 20.3, 1));
  const chassis = group(
    weld(group(box(394, 2, 212), at(box(394, 12, 2), 0, 0, 105), at(box(394, 12, 2), 0, 354, -105), at(box(394, 2, 12), 0, 364, 99), at(box(394, 2, 212), 0, 0, 0),
      at(front(rr(-106, 0, 106, 366, 2), 1.6, {}, [rr(-70, 276, 80, 360, 2), ...slots, rr(-86, 168, -56, 264, 2), ...[0, 1, 2, 3].map(i => disc(20 + i * 15, 210, 5, 12))]), -195.4, 0, 0),
      at(front(rr(-106, 0, 106, 366, 2), 1.6, {}, [rr(-76, 316, 76, 358, 1), rr(-76, 272, 76, 312, 1), rr(-76, 228, 76, 268, 1), rr(-52, 192, 52, 220, 1), rr(-52, 157, 52, 186, 1), rr(-80, 20, 80, 120, 4)]), 197, 0, 0)), steel),
    at(extrude([[-197, 2], [197, 2], [197, 366], [-197, 366]], 1.6, { tone: .56 }, [rr(-150, 60, -110, 90, 8), rr(60, 40, 150, 170, 10), rr(-150, 200, -70, 230, 8)]), 0, 0, -105),
    weld(group([78, -78].map(z => at(extrude([[0, 188], [195, 188], [195, 362], [20, 362], [20, 226], [0, 226]], 1.4, {}, [0, 1, 2].flatMap(i => [rr(40, 240 + i * 44, 104, 246 + i * 44, 2), rr(124, 240 + i * 44, 180, 246 + i * 44, 2)]).concat([rr(60, 202, 150, 208, 2)])), 0, 0, z)), at(box(195, 1.4, 156), 97, 226, 0), at(box(195, 1.4, 156), 97, 188, 0),
      ...[52.6, -52.6].map(z => at(extrude([[40, 154], [195, 154], [195, 188], [40, 188]], 1.2, {}, [rr(66, 164, 100, 169, 2), rr(134, 164, 168, 169, 2)]), 0, 0, z))), { tone: .78 }),
    at(box(34, 104, 88, { tone: .5 }), 168, 40, 20));

  // One-piece hood: top and both sides, folded at the rear edge.
  const hood = group(weld(group(at(box(384, 1.6, 216), -5, 366.4, 0), at(box(384, 366, 1.6), -5, 1, 107.2), at(box(384, 366, 1.6), -5, 1, -107.2), at(box(10, 366, 14), -192, 1, 100), at(box(10, 366, 14), -192, 1, -100)), beige),
    many(box(52, 4.5, .6), Array.from({ length: 5 }, (_, i) => [-120, 58 + i * 15, 108.2]), { ...dark, eachId: false }), at(box(350, .5, 3, { tone: .7 }), -8, 368, 100), at(box(350, 3, .5, { tone: .7 }), -8, 346, 108.1));

  // Front panel.
  const bays = [rr(-73, 317, 73, 358, 2), rr(-51, 193, 51, 219, 2)];
  const panel = group(
    weld(group(front(rr(-108, 0, 108, 368, 9), 22, {}, bays), at(front(rr(-60, 24, 60, 96, 8), 2), 1.5, 0, 0)), beige),
    [273, 229].map(y => at(box(3, 38, 142, { tone: .88 }), .6, y, 0)), at(box(1.5, 2, 60, dark), 2, 278, 0), at(box(1.5, 2, 60, dark), 2, 234, 0),
    many(box(2, 5, 104), Array.from({ length: 4 }, (_, i) => [2.4, 34 + i * 15, 0]), { ...dark, eachId: false }),
    at(turn(cyl(10, 9, 5, { tone: .7 }, 28), 0, 0, -P / 2), 0, 154, -66), at(turn(cyl(4.5, 4, 4, { tone: .7 }, 20), 0, 0, -P / 2), 0, 154, -40),
    at(box(3, 4, 9, { kind: KIND.signal, tone: .6, accent: 2 }), 0, 168, 60), at(box(3, 4, 9, { kind: KIND.signal, tone: .6, accent: 1 }), 0, 156, 60), at(box(1.6, 16, 48, { tone: .3 }), .4, 126, 58));

  // Drives. The front face of each one is at x = 0.
  const cd = group(at(box(196, 40, 146, { tone: .72 }), -100, 0, 0), at(box(150, .8, 118, { tone: .82 }), -104, 40, 0), at(front(rr(-72, .5, 72, 39.5, 1.5), 8, beige), 6, 0, 0),
    at(front(rr(-64, 17, 64, 33, 1), 1.4, { tone: .88 }), 7.2, 0, 0), at(box(2, 1.2, 126, dark), 6.6, 15.4, 0), at(turn(cyl(2.4, 2.4, 2, dark, 14), 0, 0, -P / 2), 5.4, 8, 60), at(turn(cyl(4, 4, 3, { tone: .4 }, 18), 0, 0, -P / 2), 5.4, 8, 44), at(box(3, 5, 13, { tone: .6 }), 6.5, 5.5, -56), at(box(3, 2.4, 6, { kind: KIND.signal, tone: .6, accent: 2 }), 6, 7, -36));
  const floppy = group(at(box(140, 25, 101, { tone: .7 }), -72, 0, 0), at(box(60, .8, 70, { tone: .86 }), -96, 25, 0), at(washer(15, 5, .8, { tone: .5 }), -40, 25, 0), at(front(rr(-50.5, .5, 50.5, 25, 1), 6, beige), 5, 0, 0),
    at(box(2, 5, 92, dark), 4.6, 14.5, 0), at(box(3, 5, 26, beige), 4.6, 14.5, 0), at(box(4, 5, 12, { tone: .6 }), 5, 4, -38), at(box(3, 2.4, 6, { kind: KIND.signal, tone: .6, accent: 1 }), 4.6, 5, 36));

  // Hard disk, 3.5-inch: metal base, cover with a raised middle, circuit board below, and the sockets at the rear.
  const hdd = group(at(box(146, 18, 101.6, { tone: .5 }), -73, 4, 0), at(extrude(rr(-50, -70, 50, 70, 8), 2.4, { tone: .9 }).rotateX(-P / 2).rotateZ(P / 2), -73, 23.2, 0), at(cyl(36, 36, 1, { tone: .8 }, 40), -56, 24.4, 0), at(washer(11, 6, 1, { tone: .4 }), -56, 25.4, 0), at(box(34, .6, 60, { tone: .98 }), -118, 24.4, 0),
    many(cyl(2.6, 2.6, 1, {}, 12), [[-8, 44], [-8, -44], [-73, 46], [-73, -46], [-138, 44], [-138, -44]].map(([x, z]) => [x, 24.4, z]), { ...dark, eachId: false }), at(box(136, 1.6, 96, { tone: .45 }), -73, 1.6, 0), weld(group(at(box(26, 1.6, 26), -60, 0, 14), at(box(16, 1.6, 20), -100, 0, -20)), { tone: .1 }),
    at(box(8, 8, 55, black), -143, 3, 18), at(box(8, 9, 21, { tone: .95 }), -143, 3, -36), many(cyl(2.2, 2.2, .8).geometry.rotateX(P / 2), [-30, -73, -116].flatMap(x => [50.9, -50.9].map(z => [x, 10, z])), { ...dark, eachId: false }));

  // Power supply with vents, cable loom and drive plugs.
  const loom = [0, 1, 2].map(i => tube([[70, 30, 30 - i * 26], [98, 30, 32 - i * 26], [120 + i * 8, 4 - i * 4, 36 - i * 24], [122 + i * 10, -36 - i * 6, 40 - i * 24]], 4, {}, 20, 8));
  const psu = group(box(140, 86, 150, { tone: .74 }), many(box(52, 5, .8), Array.from({ length: 5 }, (_, i) => [-26, 14 + i * 13, 75.2]), { ...dark, eachId: false }), many(box(6, .8, 90), Array.from({ length: 6 }, (_, i) => [-50 + i * 16, 86, 0]), { ...dark, eachId: false }),
    at(box(48, 52, .6, { tone: .97 }), 40, 18, 75.2), weld(group(loom), { tone: .35 }), at(box(1.2, 16, 74, dark), 70, 22, 4), many(box(11, 14, 22), [0, 1, 2].map(i => [122 + i * 10, -49 - i * 6, 40 - i * 24]), { tone: .95 }));

  // Mainboard, faces +z. Lower left: slots. Upper part: processor, memory, chips.
  const on = (w, h, d, x, y, hint) => at(box(w, h, d, hint), x, y, d / 2 + .8), pin = [];
  for (let i = 0; i < 40; i++) pin.push([-108 + (i * 37 % 216), -114 + (i * 71 % 226), 1.4]);
  const mainboard = group(
    extrude(rr(-122, -122, 122, 122, 3), 1.6, { tone: .45 }, [disc(-114, 114, 2), disc(114, 114, 2), disc(114, -114, 2), disc(-114, -114, 2)]),
    many(box(85, 9, 11), [0, 1, 2].map(i => [-64, -32 - i * 20.3, 6.3]), { tone: .97 }), many(box(140, 9, 11), [0, 1].map(i => [-40, -93 - i * 20.3 + 0, 6.3]), black),
    on(52, 52, 5, -28, 50, { tone: .9 }), many(box(1.4, 46, 20), Array.from({ length: 14 }, (_, i) => [-49 + i * 3.4, 53, 16]), { tone: .8, eachId: false }), at(turn(washer(20, 7, 8, black), P / 2), -28, 76, 26), at(turn(cyl(7, 7, 7, { tone: .9 }, 20), P / 2), -28, 76, 27),
    many(box(128, 6, 8), [0, 1, 2, 3].map(i => [54, 22 + i * 13, 5]), { tone: .9 }), many(box(118, 1.4, 26), [0, 1, 2, 3].map(i => [54, 24.4 + i * 13, 15]), { tone: .45, accent: 2 }), many(box(10, .9, 18), [0, 1, 2, 3].flatMap(i => [0, 1, 2, 3, 4, 5, 6, 7].map(j => [5 + j * 14, 26 + i * 13, 16])), { ...dark, eachId: false }),
    weld(group(on(32, 32, 3, 74, -30), on(32, 32, 3, 24, -8), on(16, 30, 4, 92, -100), on(20, 12, 3, 60, -70), on(28, 18, 4, -80, -8)), { tone: .1 }), many(box(52, 9, 9), [[76, 86, 5], [76, 102, 5]], { tone: .7 }), on(46, 9, 9, 14, 106, { tone: .2 }),
    at(turn(cyl(10, 10, 4, { tone: .95 }, 28), P / 2), 56, -96, .8), many(cyl(4, 4, 12, {}, 14).geometry.rotateX(P / 2), [[-66, 108], [-54, 108], [-80, 38], [-80, 50], [-70, 24], [100, -56], [100, -66]].map(([x, y]) => [x, y, .8]), { tone: .55 }),
    many(box(3, 5, 2), pin, { tone: .9, eachId: false }), weld(group(on(16, 40, 14, -116, 24), on(18, 18, 16, -116, 78), on(18, 18, 16, -116, 98)), { tone: .8 }));

  // Two expansion cards, component side up. The bracket is at the rear.
  const card = (l, d, chips, bite) => { const legs = []; for (const [x, z, w, e] of chips) for (let i = -w / 2 + 2; i <= w / 2 - 1; i += 3) for (const s of [1, -1]) legs.push([x + i, 1.6, z + s * (e / 2 + 1), 0, 1.4, .8, 3]);
    const pcb = extrude([[0, 0], [l, 0], [l, d], [bite[1], d], [bite[1], d + 9], [bite[0], d + 9], [bite[0], d], [0, d]], 1.6, { tone: .45 }); pcb.geometry.rotateX(-P / 2).translate(0, .8, d / 2);
    return group(pcb, weld(group(chips.map(([x, z, w, e]) => at(box(w, 3, e), x, 1.6, z))), { tone: .1 }), many(box(1, 1, 1), legs, { tone: .9, eachId: false }), at(box(1.4, 18, d + 24, { tone: .85 }), -1, -9, 6), at(box(12, 1.4, 18, { tone: .85 }), -6, -1, d / 2 + 10),
      many(box(2.2, .4, 7), Array.from({ length: Math.floor((bite[1] - bite[0]) / 4) }, (_, i) => [bite[0] + 3 + i * 4, 1.6, -d / 2 - 4.6]), { tone: .97, accent: 3, eachId: false }), many(cyl(3, 3, 8, {}, 14), [0, 1, 2, 3].map(i => [18 + i * 10, 1.6, d / 2 - 10]), { tone: .75 })); };
  const cards = group(at(card(168, 92, [[56, 6, 32, 32], [104, 18, 26, 12], [104, -4, 26, 12], [142, 18, 26, 12], [142, -4, 26, 12], [40, -26, 20, 10]], [24, 108]), 0, 40, 0), card(214, 100, [[60, 0, 28, 28], [108, 12, 34, 14], [160, 20, 24, 24], [150, -16, 40, 14], [98, -20, 30, 12]], [24, 162]),
    at(slab(16, 12, 31, 2, { tone: .3 }), -10, 38, 6));

  // Monitor: front frame, tapered rear shell with vents, tilt stand. The opening shows the picture tube.
  const rect = (x, w, h, y, r = 14) => rr(-w / 2, y - h / 2, w / 2, y + h / 2, r, 4).map(([z, q]) => [x, q, z]);
  const vents = (x0, n, dx, w, y0, dy) => Array.from({ length: n }, (_, i) => [x0 - i * dx, y0 - i * dy, 0, 0, 5, 1, w - i * 6]);
  const monitor = group(
    weld(group(front(rr(-184, 56, 184, 373, 12), 44, {}, [rr(-150, 100, 150, 342, 16)]), at(front(rr(-160, 90, 160, 352, 20), 4, {}, [rr(-150, 100, 150, 342, 16)]), 3, 0, 0)), beige),
    hard([rect(-44, 356, 306, 214, 8), rect(-150, 350, 298, 214, 8), rect(-330, 262, 214, 196, 8), rect(-381, 250, 204, 194, 8)], { tone: .78 }, true),
    many(box(1, 1, 1), vents(-64, 6, 15, 260, 366.6, .57), { ...dark, eachId: false }),
    many(box(6, 76, 1), Array.from({ length: 6 }, (_, i) => [-64 - i * 15, 230, 177.2 - i * .4]), { ...dark, eachId: false }),
    at(cyl(104, 74, 34, { tone: .7 }), -150, 24, 0), at(cyl(128, 118, 24, beige, 64), -150, 0, 0),
    many(box(3, 6, 13), [0, 1, 2, 3, 4].map(i => [1.4, 70, 60 - i * 20]), { tone: .55 }), at(box(5, 12, 22, { tone: .7 }), 1, 66, -132), at(box(3, 4, 6, { kind: KIND.signal, tone: .6, accent: 2 }), 1, 70, -110), at(box(2, 9, 40, { tone: .3 }), .4, 69, 140));

  // Picture tube: curved face, glass funnel, coils and neck.
  const face = new T.PlaneGeometry(1, 1, 24, 18).rotateY(P / 2), fp = face.attributes.position; for (let i = 0; i < fp.count; i++) { const u = fp.getZ(i) * 2, v = fp.getY(i) * 2; fp.setXYZ(i, 12 * (1 - (u * u + v * v) / 2), v * 122, u * 151); } face.computeVertexNormals();
  const ringAt = (x, w, h, m, r) => rr(-1, -1, 1, 1, .2, 5).map(([a, b]) => { const l = Math.hypot(a, b); return [x, (b * h / 2) * (1 - m) + b / l * r * m, (a * w / 2) * (1 - m) + a / l * r * m]; });
  const crt = group(mesh(face, { kind: KIND.screen, tone: .2 }), loft([ringAt(1, 302, 244, 0, 0), ringAt(-34, 304, 246, 0, 0)], { tone: .9 }), at(front(rr(-154, -124, 154, 124, 12), 9, { tone: .5 }, [rr(-150, -120, 150, 120, 12)]), -20, 0, 0), loft([ringAt(-34, 296, 238, 0, 0), ringAt(-90, 270, 220, .35, 110), ringAt(-150, 200, 160, .85, 62), ringAt(-176, 80, 80, 1, 34), ringAt(-196, 30, 30, 1, 17), ringAt(-300, 30, 30, 1, 14)], { tone: .34 }, true),
    at(turn(cyl(62, 34, 34, { tone: .45, accent: 1 }, 40), 0, 0, P / 2), -156, 0, 0), at(turn(washer(40, 18, 7, { tone: .9 }), 0, 0, P / 2), -190, 0, 0), at(turn(many(washer(22, 15, 4).geometry, [0, 1, 2].map(i => [0, i * 7, 0]), { tone: .7 }), 0, 0, P / 2), -214, 0, 0), at(front(rr(-32, -30, 32, 30, 4), 2, { tone: .45 }), -290, 0, 0));

  // Keyboard: 101 keys in the usual three blocks. Rows go from the back (-x) to the front.
  const keys = [], U = 19.05, put = (row, from, widths) => { let u = from; for (const w of widths) { if (w > 0) keys.push([-78 + row * U + (row ? 6 : 0), 0, 219 - (u + w / 2) * U, 0, 15.5, 9, w * U - 3.4]); u += Math.abs(w); } }, ones = n => Array(n).fill(1);
  put(0, 0, [1, -1, ...ones(4), -.5, ...ones(4), -.5, ...ones(4), -.4, ...ones(3)]); put(1, 0, [...ones(13), 2, -.4, 1, 1, 1, -.4, ...ones(4)]); put(2, 0, [1.5, ...ones(12), 1.5, -.4, 1, 1, 1, -.4, ...ones(3)]); put(3, 0, [1.75, ...ones(11), 2.25, -3.8, ...ones(3)]); put(4, 0, [2.25, ...ones(10), 2.75, -1.4, 1, -1.4, ...ones(3)]); put(5, 0, [1.5, -1, 1.5, 7, 1.5, -1, 1.5, -.4, 1, 1, 1, -.4, 2, 1]);
  const slope = -.1, body = extrude([[-105, 0], [105, 0], [105, 13], [60, 17], [-72, 31], [-105, 40]], 492, beige), cap = hard([0, 1].map(t => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * (.5 - t * .1) - t * .03, t, z * (.5 - t * .07)])), {}, true);
  const keyboard = group(body, at(turn(group(at(box(126, 2, 466, { tone: .4 }), 0, 0, 0), many(cap, keys.filter(q => q[6] < 16).map(q => [q[0] + 30, 2, ...q.slice(2)]), { tone: .88 }), many(cap, keys.filter(q => q[6] > 16).map(q => [q[0] + 30, 2, ...q.slice(2)]), { tone: .7 })), 0, 0, slope), 6, 23, 0));

  // Ball mouse: sections along x, palm at +x, two buttons and the cable at -x.
  const half = x => 32 * (1 - ((x - 4) / 62) ** 4) ** .5, high = x => 12 + 23 * Math.max(0, 1 - ((x - 12) / 70) ** 2) ** .8;
  const skin = (x0, x1, a, b, hint) => { const N = 14, M = 14, r = []; for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, w = half(x), h = high(x), s = []; for (let j = 0; j <= M; j++) { const t = a + (b - a) * j / M; s.push([x, Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** .6 * h, Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** .7 * w]); } s.push([x, 0, s.at(-1)[2]], [x, 0, s[0][2]]); r.push(s); } return loft(r, hint, true); };
  const mouse = group(skin(-12, 57, 0, P, beige), skin(-55, -13, 0, P / 2 - .03, { tone: .88 }), skin(-55, -13, P / 2 + .03, P, { tone: .88 }));
  const ball = group(k.ball(11, { tone: .3 }, 28), at(washer(17, 11.4, 2.6, { tone: .8 }), 0, -9, 0));

  // Cords. Closed, each one runs behind the case to its socket; apart, it lies in a short curve beside its own part. Points of `shut` are in the frame of the desk.
  const cord = (r, pos, open, shut) => {
    const C = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), false, 'centripetal').getSpacedPoints(48), a = C(shut.map(q => q.map((v, i) => v - pos[i]))), b = C(open), line = mesh(new T.BufferGeometry(), { tone: .75 }), plug = mesh(new T.CylinderGeometry(r * 2.4, r * 1.7, r * 9, 16), { tone: .3 }), up = new T.Vector3(0, 1, 0);
    return { list: [line, plug], bend(t) { const k = Math.min(1, t / .15), p = a.map((v, i) => v.clone().lerp(b[i], k)); line.geometry.dispose(); line.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p), 96, r, 10); plug.position.copy(p.at(-1)); plug.quaternion.setFromUnitVectors(up, p.at(-1).clone().sub(p.at(-2)).normalize()); } };
  };
  const wired = (p, { list, bend }) => { p.node.add(...list); return { ...p, bend }; }, SCREEN = [150, 0, -190], KEYS = [320, 0, -190], MOUSE = [330, 0, -490];
  const part = (name, note, node, pos, ...explode) => ({ name, note, node: mm(node), at: m3(pos), explode: explode.map(m3) }), X = -30, Z = 150;
  return assembly({ id: 'towerpc', name: 'Tower PC', dims: [.418, .368, .216], parts: [
    part('Case cover', 'One folded sheet of steel that slides off to the back.', hood, [X, 0, Z], [-765, 0, 0]),
    part('Power supply', 'Changes mains power to the low voltages that the parts need.', psu, [X - 124, 278, Z + 5], [0, 400, 0]),
    part('CD-ROM drive', 'Reads discs that hold about 650 megabytes.', cd, [X + 203, 318, Z], [230, 0, 0], [230, 350, 0]),
    part('Floppy drive', 'Reads 3.5-inch disks that hold 1.44 megabytes.', floppy, [X + 204, 193.5, Z], [385, 0, 0]),
    part('Hard disk', 'Keeps the system, the programs and the files.', hdd, [X + 188, 159, Z], [230, 0, 0], [230, -330, 0]),
    part('Front panel', 'Beige plastic with the power button and the drive openings.', panel, [X + 209, 0, Z], [620, 0, 0]),
    part('Mainboard', 'Connects the processor, the memory, the drives and the cards.', mainboard, [X - 66, 150, Z - 100], [0, 0, 610]),
    part('Expansion cards', 'Add functions, such as graphics and sound.', cards, [X - 190, 62, Z - 34], [0, 0, 760]),
    part('Chassis', 'The steel frame that holds everything and blocks radio noise.', chassis, [X, 0, Z]),
    wired(part('Monitor case', 'Holds the picture tube on a stand that tilts and turns.', monitor, SCREEN, [0, 0, -600]), cord(4, SCREEN, [[-376, 120, 0], [-420, 108, 0], [-452, 50, 12], [-446, 6, 50], [-400, 5, 110]], [[-226, 120, -190], [-285, 108, -190], [-326, 50, -140], [-330, 14, -20], [-326, 40, 100], [-298, 96, 152], [-244, 108, 160]])),
    part('Picture tube', 'Shoots electrons at the glass, and the coating there glows.', crt, [143, 221, -190], [0, 0, -600], [655, 0, -600]),
    wired(part('Keyboard', 'Each key press sends a code to the computer.', keyboard, KEYS, [525, 0, 0], [525, 0, -325]), cord(3, KEYS, [[-104, 14, 60], [-130, 12, 64], [-170, 4, 40], [-190, 4, -40]], [[216, 14, -130], [188, 9, -92], [168, 4, -40], [148, 4, 12], [90, 4, 20], [-150, 4, 20], [-262, 6, 26], [-302, 40, 44], [-298, 190, 66], [-272, 244, 70], [-240, 248, 70]])),
    wired(part('Mouse', 'Two rollers inside feel how the ball turns.', mouse, MOUSE, [525, 0, 0], [525, 0, -375]), cord(2.4, MOUSE, [[-52, 8, 0], [-76, 9, 0], [-120, 3, 14], [-170, 3, 60]], [[278, 8, -490], [252, 9, -488], [206, 4, -440], [186, 4, -370], [178, 4, -200], [170, 4, -80], [154, 4, 2], [90, 4, 30], [-150, 4, 30], [-268, 6, 36], [-314, 40, 54], [-306, 170, 74], [-274, 224, 72], [-240, 228, 70]])),
    part('Mouse ball', 'A heavy rubber ball that rolls on the mouse pad.', ball, [334, 11.6, -490], [635, 0, 0], [635, 0, -395]),
  ] });
};
