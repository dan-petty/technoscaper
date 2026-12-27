// External 56k modem, in millimetres. x: width, z: depth. The lights look towards +z, the sockets are at -z.
export const meta = {
  id: 'modem', name: '56k modem', tier: '1990s',
  caption: 'An external 56k modem: it sends computer data through a telephone line as sound.',
  source: ['https://www.usr.com/static/8ee3f5355c2f4b46e201e3e1d5e44996/datasheet-56k-faxmodem-5686g.pdf', 'https://support.usr.com/support/5686g/5686g-ug/features.html', 'https://www.usr.com/assets/datasheet-56k-business-modem-3453c.pdf'],
  view: { target: [-.01, .115, .01], height: .38, radius: .42 },
};
export default k => {
  const { T, KIND, mergeGeometries, mesh, group, at, turn, box, cyl, washer, revolve, many, weld, tube, extrude, assembly } = k, P = Math.PI;
  const arc = (x, z, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });
  const disc = (x, z, r, n = 18) => arc(x, z, r, 0, 2 * P, n).slice(0, n);
  const rr = (x0, z0, x1, z1, r = 1, n = 6) => [...arc(x1 - r, z1 - r, r, 0, P / 2, n), ...arc(x0 + r, z1 - r, r, P / 2, P, n), ...arc(x0 + r, z0 + r, r, P, 1.5 * P, n), ...arc(x1 - r, z0 + r, r, 1.5 * P, 2 * P, n)];
  /** Plate of height h on y = 0 from an outline in x and z. */
  const flat = (pts, h, hint, holes) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [k, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const mm = o => { const g = fuse(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  const W = 82.5, D = 47.5, shell = { tone: .84 }, dark = { tone: .06 }, tin = { tone: .92 };
  const out = (o = 0) => rr(-W + o, -D + o, W - o, D - o, 9 - o), row = i => -44 + i * 14.6;     // seven lights

  // Bottom case with screw posts, ribs, feet and a notch for the front lens.
  const wall = (h, notch) => flat(notch ? [[-60, D], ...arc(-W + 9, D - 9, 9, P / 2, P, 6), ...arc(-W + 9, -D + 9, 9, P, 1.5 * P, 6), ...arc(W - 9, -D + 9, 9, 1.5 * P, 2 * P, 6), ...arc(W - 9, D - 9, 9, 0, P / 2, 6), [60, D], [60, D - 2.4], ...arc(W - 9, D - 9, 6.6, P / 2, 0, 6), ...arc(W - 9, -D + 9, 6.6, 0, -P / 2, 6), ...arc(-W + 9, -D + 9, 6.6, 1.5 * P, P, 6), ...arc(-W + 9, D - 9, 6.6, P, P / 2, 6), [-60, D - 2.4]] : out(), h, {}, notch ? [] : [out(2.4)]);
  const posts = [[-70, -35], [70, -35], [-70, 35], [70, 35]];
  const base = group(weld(group(flat(out(), 2.2), at(wall(5), 0, 2.2, 0), at(wall(5.8, true), 0, 7.2, 0)), shell),
    weld(group(posts.map(([x, z]) => at(washer(4, 1.5, 8), x, 2.2, z)), [-40, 0, 40].map(x => at(box(1.4, 3, 84), x, 2.2, 0)), [-22, 22].map(z => at(box(150, 3, 1.4), 0, 2.2, z))), { tone: .76 }),
    many(cyl(6, 5, 2.4, {}, 24), posts.map(([x, z]) => [x, -2.4, z]), { tone: .1 }));

  // Top cover: lid with air slots, sound holes and a stepped front edge.
  const slit = Array.from({ length: 12 }, (_, i) => rr(14 + i * 5, -34, 16.6 + i * 5, -8, 1.2, 3)), sound = [disc(-46, -14, 1.3, 10), ...[4.4, 8.8].flatMap((r, q) => Array.from({ length: 6 + q * 6 }, (_, i) => { const a = i * P / (3 + q * 3); return disc(-46 + r * Math.cos(a), -14 + r * Math.sin(a), 1.3, 10); }))];
  const cover = group(weld(group(wall(5.4, true), at(wall(9.4), 0, 5.4, 0)), shell), at(flat(out(1.2), 2.2, { tone: .9 }, [...slit, ...sound]), 0, 14.8, 0), at(flat(rr(-74, 12, 74, 38, 5), .5, { tone: .8 }), 0, 17, 0),
    at(flat(rr(-66, 18, -22, 32, 7), .4, { tone: .2 }), 0, 17.5, 0), many(box(3, .3, 7), [-57, -51, -45, -39, -33].map(x => [x, 17.9, 25]), { tone: .95, eachId: false }), at(box(56, .3, 1.6, dark), 36, 17.5, 25));

  // Front lens with a window for each light and a printed name below it.
  const lens = group(extrude(rr(-59.6, -6.6, 59.6, 5.2, 2), 2.2, { tone: .13 }, Array.from({ length: 7 }, (_, i) => rr(row(i) - 3.4, -.6, row(i) + 3.4, 2.4, 1.2, 3))), many(box(6, 1.2, .3), Array.from({ length: 7 }, (_, i) => [row(i), -4, 1.2]), { tone: .95, eachId: false }), at(box(9, 6, .4, { tone: .8 }), 52, -3, 1.2));
  const lights = group(at(box(112, 8, 1.4, { tone: .5 }), 0, -5, -5.4), weld(group(Array.from({ length: 7 }, (_, i) => at(box(8, 4.6, 3), row(i), -1.4, -3.6))), { tone: .95 }), many(box(6, 2.4, 3.2), [0, 1, 4, 5, 6].map(i => [row(i), -.3, -1.6]), { kind: KIND.signal, tone: .6, accent: 2 }), many(box(6, 2.4, 3.2), [2, 3].map(i => [row(i), -.3, -1.6]), { tone: .3 }), many(box(.7, 6, .7), Array.from({ length: 14 }, (_, i) => [-45.5 + i * 7.3, -9, -5.4]), { tone: .9, eachId: false }));

  // Circuit board with the parts that stay on it.
  const legs = [], chip = (x, z, w, d, h = 2) => { for (let i = -w / 2 + 1.4; i <= w / 2 - 1; i += 2) for (const s of [1, -1]) legs.push([x + i, 1.6, z + s * (d / 2 + .8), 0, .9, .7, 1.8]); return at(box(w, h, d), x, 1.6, z); };
  const bits = Array.from({ length: 30 }, (_, i) => [-66 + (i * 31 % 134), 1.6, -30 + (i * 23 % 62)]).filter(([x, , z]) => !(x > 2 && x < 44 && z > -14 && z < 20) && !(x < -26 && z < 6) && !(x > 40 && z < 2) && !(x < 0 && z > 4 && x > -46));
  const board = group(flat(rr(-75, -41, 75, 41, 2), 1.6, { tone: .5 }, [...posts.map(([x, z]) => disc(x, z, 1.8)), disc(-20, -36, 1.2)]),
    weld(group(chip(-22, 18, 34, 13, 3), chip(-22, -8, 14, 22), chip(52, 26, 14, 10)), { tone: .12 }), many(box(1, 1, 1), legs, { tone: .9, eachId: false }), many(box(2.4, 1.2, 1.4), bits, { tone: .88, eachId: false }),
    many(cyl(4, 4, 10, {}, 24), [[-2, 1.6, -30], [8, 1.6, -30], [66, 1.6, 16], [-66, 1.6, 26]], { tone: .3 }), many(cyl(2.4, 2.4, 6, {}, 18), [[-54, 1.6, 26], [-47, 1.6, 26], [64, 1.6, 4], [16, 1.6, 27]], { tone: .3 }), many(cyl(3, 3, .3, {}, 18), [[-2, 11.6, -30], [8, 11.6, -30], [66, 11.6, 16], [-66, 11.6, 26]], tin),
    at(box(20, 11, 10, { tone: .95 }), 28, 1.6, -28), at(k.slab(11, 3.6, 4.6, 2.2, tin), 36, 1.6, 26), weld(group(at(box(12, 11, 13), 12, 1.6, -40), at(turn(cyl(3.2, 3.2, 1), -P / 2), 12, 7, -46.4)), { tone: .1 }),
    many(cyl(1.3, 1.3, 5, {}, 10).geometry.rotateZ(P / 2), [[34, 3, 14], [34, 3, 18], [-6, 3, 34], [-14, 3, 34]].map(([x, y, z]) => [x + 22, y, z]), { tone: .7 }));

  const speaker = group(revolve([[0, 0], [9, 0], [9, 3], [14.5, 5], [14.5, 8.4], [13, 8.4], [12, 7.6], [4, 5], [0, 6.4]], { crease: .8 }, { tone: .6 }, 48), at(washer(14.6, 12.2, .7, { tone: .2 }, 48), 0, 8.2, 0), many(box(1.4, 1.4, 4), [[-4, 1, 9], [4, 1, 9]], { tone: .95 }));
  const coil = group(weld(group(at(box(24, 3.4, 13), 0, 0, 0), at(box(24, 3.4, 13), 0, 14.6, 0), at(box(3.4, 18, 13), 10.3, 0, 0), at(box(3.4, 18, 13), -10.3, 0, 0)), { tone: .34 }), many(box(24.2, 18.1, .5), [[0, -.05, 3.2], [0, -.05, -3.2]], { tone: .6, eachId: false }), at(k.slab(16, 9.6, 21, 3, { tone: .7, accent: 1 }), 0, 4.2, 0), weld(group([1, -1].map(s => at(box(17.2, 11, 1.4), 0, 3.5, s * 11)), at(box(17, 3, 23), 0, 1, 0)), { tone: .92 }), many(box(.9, 5, .9), [-6, 0, 6].flatMap(x => [[x, -3, 10.6], [x, -3, -10.6]]), { ...tin, eachId: false }));
  const pins = []; for (let i = 0; i < 9; i++) for (const s of [1, -1]) pins.push([-12 + i * 3, 0, s * 14], [s * 14, 0, -12 + i * 3]);
  const cpu = group(at(box(26, 3, 26, { tone: .12 }), 0, .6, 0), many(box(1.4, 1.2, 1.4), pins, { ...tin, eachId: false }), at(cyl(1.4, 1.4, .2, { tone: .6 }), -9.6, 3.6, 9.6), many(box(1, .2, 1.4), [[0, 3.6, -3, 0, 14, 1, 1], [0, 3.6, 1, 0, 10, 1, 1]], { tone: .8, eachId: false }));

  // Sockets at the back. The openings look towards -z.
  const dee = (w, h, r = 2.4) => { const s = 1.6; return [[-w / 2, h / 2 - r], [-w / 2 + r, h / 2], [w / 2 - r, h / 2], [w / 2, h / 2 - r], [w / 2 - s, -h / 2 + r], [w / 2 - s - r, -h / 2], [-w / 2 + s + r, -h / 2], [-w / 2 + s, -h / 2 + r]]; };
  const contact = []; for (let i = 0; i < 25; i++) contact.push([(i < 13 ? -16.6 + i * 2.77 : -15.2 + (i - 13) * 2.77), i < 13 ? 1.4 : -1.4, 0]);
  const serial = group(extrude([[-26.5, -6.2], [26.5, -6.2], [26.5, 6.2], [-26.5, 6.2]], 1, tin, [disc(-23.5, 0, 1.6), disc(23.5, 0, 1.6)]), at(extrude(dee(39, 8.4), 6, { tone: .84 }, [dee(37, 6.6)]), 0, 0, -3.4), at(extrude(dee(41, 10.6), 8, { tone: .2 }), 0, 0, 4.4), many(cyl(2.6, 2.6, 5, {}, 6).geometry.rotateX(P / 2), [[-23.5, 0, -5.4], [23.5, 0, -5.4]], { tone: .8 }),
    many(tube([[0, 0, 8], [0, 0, 11], [0, -3, 12.4], [0, -8, 12.4]], .5, {}, 10, 6), contact.map(([x, y]) => [x, y, 0]), { tone: .97, eachId: false }), weld(group([-23.5, 23.5].map(x => at(box(5, 7, 10), x, -7.6, 5))), tin));
  const jacks = group([0, 17].map(x => at(group(extrude(rr(-7.4, -6.6, 7.4, 6.6, .8), 15, { tone: x ? .92 : .34 }, [[[-5, -4.6], [5, -4.6], [5, 2.6], [2.4, 2.6], [2.4, 4.8], [-2.4, 4.8], [-2.4, 2.6], [-5, 2.6]]]), at(box(12.6, 11, .8, { tone: .5 }), 0, -5.5, 5.4), many(box(.7, .4, 9), [-2.4, -.8, .8, 2.4].map(q => [q, 6.6, 1]), { tone: .97, eachId: false })), x, 0, 0)));

  // Cables that leave the back.
  const hood = group(weld(group(extrude(dee(56, 14, 3), 9), at(extrude([[-28, -7], [28, -7], [28, 7], [-28, 7]], 5), 0, 0, 5), at(extrude([[-17, -6.4], [17, -6.4], [17, 6.4], [-17, 6.4]], 12), 0, 0, -10)), { tone: .8 }), at(extrude(dee(38, 7.6), 6, tin), 0, 0, 9.6), many(cyl(2.8, 2.8, 14, {}, 14).geometry.rotateX(P / 2), [[-23.5, 0, -8], [23.5, 0, -8]], { tone: .35 }), at(turn(many(washer(5.6, 3, 1.4).geometry, [0, 1, 2, 3, 4].map(i => [0, i * 2.4, 0])), -P / 2), 0, 0, -16),
    tube([[0, 0, -14], [0, 0, -40], [2, -4, -64], [16, -9, -92]], 4.2, { tone: .72 }));
  const cord = group(at(box(9.6, 6.4, 13, { kind: KIND.glass, tone: .9 }), 0, -3.2, 0), at(box(3, 1.2, 10, { tone: .95 }), 0, 3.4, -1), many(box(.7, .8, 4), [-2.4, -.8, .8, 2.4].map(x => [x, 3, 4.6]), { tone: .97, accent: 3, eachId: false }), tube([[0, 0, -6], [0, 0, -30], [6, -4, -56], [26, -10, -80]], 1.9, { tone: .5 }));

  // Power adapter of that time: a heavy block with a transformer inside, wall pins, and a cord to the round power socket.
  const brick = group(at(k.slab(58, 40, 46, 5, { tone: .3 }), 138, 0, -28), at(k.slab(50, .6, 38, 4, { tone: .5 }), 138, 40, -28), at(box(30, .4, 16, { tone: .9 }), 138, 40.6, -28), many(box(2, 7, 15), [132, 144].map(x => [x, 16, -56]), tin),
    at(turn(group(cyl(4.6, 3, 15, { tone: .2 }, 20), at(cyl(2.7, 2.7, 7, tin, 16), 0, -6.6, 0)), -P / 2), 0, 14, -6), tube([[0, 14, -20], [0, 13, -32], [6, 5, -42], [24, 1.9, -48], [52, 1.9, -46], [80, 1.9, -34], [96, 6, -29], [111, 9, -28]], 1.8, { tone: .35 }, 80, 10));

  const part = (name, note, node, pos, ...explode) => ({ name, note, node: mm(node), at: m3(pos), explode: explode.map(m3) });
  return assembly({ id: 'modem', name: '56k modem', dims: [.165, .033, .095], parts: [
    part('Top cover', 'Plastic lid with slots for air and holes for the speaker.', cover, [0, 15.4, 0], [0, 60, 0], [-322, 60, 0]),
    part('Speaker', 'Plays the dial tone and the noise of the connection.', speaker, [-46, 8.6, -14], [0, 280, 0]),
    part('Line transformer', 'Keeps the phone line and the modem electrically apart.', coil, [54, 10.6, -14], [0, 285, 0]),
    part('Signal processor', 'Changes data into sound and sound back into data.', cpu, [22, 8.6, 3], [0, 285, 0]),
    part('Circuit board', 'Connects all the parts.', board, [0, 7, 0], [0, 190, 0]),
    part('Status lights', 'Show power, the connection and each burst of data.', lights, [0, 15.6, 45], [0, 0, 48]),
    part('Front lens', 'A dark window in front of the lights.', lens, [0, 15.6, 47], [0, 0, 95]),
    part('Serial port', 'A 25-pin socket for the cable from the computer.', serial, [-34, 17.4, -43], [0, 0, -75]),
    part('Phone jacks', 'One for the wall and one for a telephone.', jacks, [38, 15.4, -38], [0, 0, -60]),
    part('Bottom case', 'Holds the board on four posts and stands on rubber feet.', base, [0, 2.4, 0]),
    part('Serial cable', 'Carries data to and from the computer.', hood, [-34, 17.4, -59], [0, 0, -130]),
    part('Phone cord', 'Connects the modem to the telephone line.', cord, [55, 15.4, -44], [0, 0, -130]),
    part('Power adapter', 'Changes mains power to the low voltage of the modem.', brick, [12, 0, -47], [0, 0, -34], [112, 0, -34]),
  ] });
};
