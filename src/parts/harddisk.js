// 3.5 inch hard disk drive of the 1990s, built in millimetres. x: length (connectors at +x), z: width.
export const meta = {
  id: 'harddisk', name: 'Hard disk drive', tier: '1990s',
  caption: 'A 3.5-inch hard disk drive: it keeps data as magnetic marks on spinning platters.',
  source: ['https://www.bitsavers.org/pdf/seagate/scsi/medalist/32661-001D_Medalist_Pro_Product_Manual_Volume_1_199902.pdf', 'https://members.snia.org/document/dl/25862', 'https://xdevs.com/doc/Seagate/SFF-8301.PDF', 'https://en.wikipedia.org/wiki/Hard_disk_drive'],
  view: { target: [-.022, .1865, .022], height: .415, radius: .43 },
};
export default k => {
  const { T, Links, mergeGeometries, mesh, group, at, turn, box, cyl, slab, washer, revolve, many, weld, extrude, assembly } = k, P = Math.PI;
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [k, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const mm = o => { const g = fuse(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  const arc = (x, z, r, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });
  const disc = (x, z, r, n = 20) => arc(x, z, r, 0, 2 * P, n).slice(0, n);
  const rr = (x0, z0, x1, z1, r) => [...arc(x1 - r, z1 - r, r, 0, P / 2, 5), ...arc(x0 + r, z1 - r, r, P / 2, P, 5), ...arc(x0 + r, z0 + r, r, P, 1.5 * P, 5), ...arc(x1 - r, z0 + r, r, 1.5 * P, 2 * P, 5)];
  /** Plate of height h on y = 0 from an outline in x and z. */
  const flat = (pts, h, hint, holes) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  const sector = (r0, r1, a) => [...arc(0, 0, r1, -a, a, 16), ...arc(0, 0, r0, a, -a, 8)];

  const cx = -22.7, pv = [26, -24], swing = -.16;                 // spindle axis, arm pivot, arm angle
  const cavity = (o = 0) => { const R = 48 + o, w = 45.5 + o, r = 7 + o, x = 62 + o, t = Math.asin(w / R); return [...arc(x - r, w - r, r, 0, P / 2, 6), ...arc(cx, 0, R, t, 2 * P - t, 56), ...arc(x - r, r - w, r, -P / 2, 0, 6)]; };
  const holes = [[-68, 44.6], [-68, -44.6], [14, 47.9], [14, -47.9], [68.5, 45], [68.5, -45]], outer = o => rr(-73.5, -50, o, 50, 3), [sx, sz] = holes[1];

  // Base casting: floor, wall that follows the platters, mounting pads and bosses.
  const pads = [45, 3.5, -56.6].flatMap(x => [1, -1].map(s => at(box(13, 11, .8), x, 6, s * 50.4)));
  const base = group(
    weld(group(at(flat(outer(63), 4), 0, 4, 0), at(flat(outer(63), 4.4, {}, [cavity()]), 0, 8, 0), at(flat(outer(73.5), 9.3, {}, [cavity()]), 0, 12.2, 0)), { tone: .66 }), weld(group(pads), { tone: .7 }),
    at(flat(cavity(1.5), .25, { tone: .15 }, [cavity(.5)]), 0, 21.5, 0),
    weld(group(at(washer(21, 14, 1.4), cx, 8, 0), at(cyl(6, 6, 1.6), pv[0], 8, pv[1]), at(box(9, 9, 16), 53, 8, 34), at(box(26, 5, 5), 22, 8, 40), at(cyl(3.4, 3.4, 12), 57, 8, 14), at(cyl(3.4, 3.4, 12), 36, 8, 24)), { tone: .71 }),
    at(box(11, 8, 13, { tone: .95 }), 38, 8, 37),
    weld(group(...[45, 3.5, -56.6].map(x => at(turn(cyl(2, 2, .3), P / 2), x, 11, 50.75)), ...holes.map(([x, z]) => at(cyl(1.5, 1.5, .2), x, 21.45, z))), { tone: .02 }));

  // Spindle motor, cut open: shaft, bearings, stator coils, hub.
  const cut = { open: P * .5 }, motor = group(
    revolve([[0, 0], [20, 0], [20, 1.6], [13.6, 1.6], [13.6, 2.8], [6, 2.8], [6, 1.6], [0, 1.6]], {}, { tone: .7 }),
    revolve([[4.2, 9.6], [9.8, 9.6], [9.8, 3.4], [12.4, 3.4], [12.4, 13], [4.2, 13]], cut, { tone: .9 }), revolve([[12.4, 3.4], [15.4, 3.4], [15.4, 4.4], [12.4, 4.4]], cut, { tone: .9 }),
    at(cyl(2.4, 2.4, 12.4, { tone: .95 }), 0, 1, 0), at(washer(4.1, 2.6, 2.6, { tone: .3 }), 0, 9.9, 0), at(washer(4.1, 2.6, 2.6, { tone: .3 }), 0, 3, 0),
    many(cyl(1.25, 1.25, 4.6, {}, 10), Array.from({ length: 9 }, (_, i) => [Math.cos(i * P / 4.5) * 7.2, 3.6, Math.sin(i * P / 4.5) * 7.2]), { tone: .45, accent: 1 }),
    many(cyl(.8, .8, .2, {}, 10), [0, 1, 2].map(i => { const a = -.6 - i * 2.09; return [Math.cos(a) * 16.8, 1.6, Math.sin(a) * 16.8]; }), { tone: .02 }));

  const platter = () => group(washer(47.5, 12.6, 1.27, { tone: .92 }, 96), at(washer(19.5, 12.8, .06, { tone: .74 }, 72), 0, 1.27, 0), at(washer(46.9, 46.3, .06, { tone: .74 }, 96), 0, 1.27, 0));
  const spacer = washer(15.4, 12.6, 2.5, { tone: .5 });
  const six = Array.from({ length: 6 }, (_, i) => [Math.cos(i * P / 3 + .3), Math.sin(i * P / 3 + .3)]);
  const clamp = group(revolve([[5, .4], [12, 0], [15.6, 0], [15.6, 1], [12.4, 1.6], [5, 1.6]], {}, { tone: .6 }), many(cyl(1.7, 1.7, .9, {}, 14), six.map(([a, b]) => [a * 8.8, 1.6, b * 8.8]), { tone: .9 }), many(cyl(.8, .8, .2, {}, 6), six.map(([a, b]) => [a * 8.8, 2.5, b * 8.8]), { tone: .02 }));

  // Head stack: pivot at the origin, arms along -x, voice coil along +x.
  const levels = [.6, 4.1, 7.9, 11.4], arm = [[-38, -2.4], [-38, 2.4], [-13, 6.6], [-6, 8.6], [5, 8.6], [8, 5], [8, -5], [5, -8.6], [-6, -8.6], [-13, -6.6]];
  const slot = [...arc(-27, 0, 1.5, P / 2, 1.5 * P, 8), ...arc(-15, 0, 3, -P / 2, P / 2, 8)];
  const heads = turn(group(
    weld(group(levels.map(y => at(flat(arm, 1.1, {}, [slot]), 0, y, 0)), at(flat(arm.slice(3), 11), 0, 1, 0), at(flat([[7, -5.5], [7, 5.5], [15, 10], [15, -10]], 3), 0, 4.6, 0)), { tone: .7 }),
    weld(group(levels.map((y, i) => at(flat([[-34, -2], [-34, 2], [-50, .8], [-50, -.8]], .35), 0, y + (i & 1 ? 1.1 : .3), 0))), { tone: .95 }),
    many(box(2.4, 1, 1.9), levels.map((y, i) => [-49.4, y + (i & 1 ? 1.4 : -.7), 0]), { tone: .05 }),
    at(flat([[13, -8], [13, 8], [30, 15], [33, 12], [34, 0], [33, -12], [30, -15]], 3.4, { tone: .4, accent: 1 }, [[[18, -5], [18, 5], [27, 8.6], [28, 0], [27, -8.6]]]), 0, 4.4, 0),
    at(cyl(5.6, 5.6, 14, { tone: .92 }), 0, -.4, 0), at(washer(4.4, 1.8, .5, { tone: .4 }), 0, 13.6, 0),
    at(flat([[2, 8.8], [6, 13], [12, 15.4], [20, 17.4], [20, 17.9], [11.7, 16], [5.5, 13.5], [1.4, 9]], 7, { tone: .25, accent: 2 }), 0, 2.4, 0)), 0, swing, 0);

  // Voice coil motor: a steel plate with a two-pole magnet above and below the coil.
  const poles = h => [flat(sector(17, 32, .46).map(([x, z]) => [x * Math.cos(.24) - z * Math.sin(.24), x * Math.sin(.24) + z * Math.cos(.24)]).filter(([, z]) => z > .2), h, { tone: .12 }), flat(sector(17, 32, .46).map(([x, z]) => [x * Math.cos(.24) + z * Math.sin(.24), -x * Math.sin(.24) + z * Math.cos(.24)]).filter(([, z]) => z < -.2), h, { tone: .28 })];
  const yoke = h => flat(sector(13, 36, .62), h, { tone: .7 }, [disc(33.2, 0, 1.4), disc(15.5 * Math.cos(.5), 15.5 * Math.sin(.5), 1.3), disc(15.5 * Math.cos(.5), -15.5 * Math.sin(.5), 1.3)]);
  const magTop = turn(group(at(yoke(2), 0, 2.4, 0), poles(2.4)), 0, swing, 0), magLow = turn(group(yoke(2), poles(2.4).map(o => at(o, 0, 2, 0))), 0, swing, 0);

  // Circuit board with the 40-pin data socket, jumpers and the 4-pin power socket.
  const pins = [], legs = []; for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) if (i !== 9 || j) pins.push([68, 4.8 + j * 2.54, 42 - i * 2.54]);
  const chip = (x, z, w, d) => { for (let i = -w / 2 + 1.5; i <= w / 2 - 1.4; i += 1.6) for (const s of [1, -1]) legs.push([x + i, 1.6, z + s * (d / 2 + .7), 0, .8, .5, 1.6]); for (let i = -d / 2 + 1.5; i <= d / 2 - 1.4; i += 1.6) for (const s of [1, -1]) legs.push([x + s * (w / 2 + .7), 1.6, z + i, 0, 1.6, .5, .8]); return at(box(w, 1.8, d), x, 1.6, z); };
  const shell = (z0, z1, h) => [box(9, .9, z1 - z0), at(box(9, .9, z1 - z0), 0, h - .9, 0), at(box(9, h, .9), 0, 0, (z1 - z0) / 2 - .45), at(box(9, h, .9), 0, 0, .45 - (z1 - z0) / 2), at(box(1, h, z1 - z0), -4, 0, 0)].map(o => at(group(o), 69, 1.6, (z0 + z1) / 2));
  const board = group(
    flat([[-30, -47], [72, -47], [72, 47], [-52, 47], [-52, 12], [-44, 4], [-44, -8], [-30, -22]], 1.6, { tone: .45 }, [disc(cx + 4, -34, 0.1), disc(-46, 41, 1.8), disc(60, -20, 1.8), disc(-24, -41, 1.8)]),
    weld(group(chip(8, 10, 26, 26), chip(38, 24, 14, 20), chip(-28, 26, 16, 16), chip(30, -22, 20, 14)), { tone: .1 }), many(box(1, 1, 1), legs, { tone: .9, eachId: false }),
    weld(group(shell(-9, 45, 8.6)), { tone: .3 }), weld(group(shell(-46, -24, 10)), { tone: .95 }), many(box(6, .7, .7), pins, { tone: .95, eachId: false }),
    many(cyl(1.1, 1.1, 7, {}, 12).geometry.rotateZ(P / 2), [-28.5, -33, -37.5, -42].map(z => [72, 6.4, z]), { tone: .9 }),
    many(box(5, .7, .7), [0, 1, 2, 3, 4].flatMap(i => [[69, 4, -12 - i * 2.2], [69, 6.4, -12 - i * 2.2]]), { tone: .95, eachId: false }),
    many(cyl(2.2, 2.2, 3, {}, 16), [[-10, 1.6, 38], [-3, 1.6, 38], [52, 1.6, -8]], { tone: .8 }), at(slab(4.5, 2, 11, 2, { tone: .95 }), -14, 1.6, -36),
    many(box(2, .9, 1.2), Array.from({ length: 26 }, (_, i) => [-8 + (i * 17 % 60), 1.6, i % 2 ? -8 - (i % 5) * 7 : 30 + (i % 4) * 4.4]), { tone: .85, eachId: false }));

  // Cover: pressed sheet with a raised field over the platters, label and breather hole.
  const lid = group(
    flat(outer(73.5), 1.2, { tone: .64 }, holes.map(([x, z]) => disc(x, z, 1.5))), at(flat(cavity(-1.6), 2.6, { tone: .7 }), 0, 1.2, 0),
    at(washer(17.5, 16, .5, { tone: .6 }), cx, 3.8, 0), at(cyl(4, 4, .4, { tone: .6 }), pv[0], 3.8, pv[1]), at(cyl(1.2, 1.2, .3, { tone: .02 }), -52, 3.8, -22),
    at(flat([...arc(cx, 0, 21, -.95, .95, 14), [-8, 38], [54, 38], [54, -14], [36, -14], [36, -34], [-8, -34]], .3, { tone: 1 }), 0, 3.8, 0),
    at(cyl(2, 2, .15, { tone: .05 }), 46, 4.1, 30),
    many(box(1, .12, 1), [...[0, 1, 2, 3, 4].map(i => [20, 4.1, 4 + i * 4.4, 0, 26 - (i % 3) * 5, 1, 1.1]), [18, 4.1, -5, 0, 26, 1, 4], ...Array.from({ length: 13 }, (_, i) => [2 + i * 2.4, 4.1, 32, 0, i % 3 ? .7 : 1.5, 1, 6])], { tone: .05, eachId: false }));
  const head = weld(group(at(cyl(2.9, 2.5, 1.7, {}, 20), 0, 1.2, 0), at(cyl(1.3, 1.3, 7, {}, 12), 0, -5.8, 0)));
  const screws = group(many(head, holes.map(([x, z]) => [x, 0, z]), { tone: .7 }), many(cyl(1.3, 1.3, .2, {}, 6), holes.map(([x, z]) => [x, 2.9, z]), { tone: .02 }),
    new Links(holes.map(([x, z]) => [[x, -6, z], [x, -24, z]]), 'assembly')); // short lines to the holes

  const part = (name, note, node, pos, ...explode) => ({ name, note, node: mm(node), at: m3(pos), explode: explode.map(m3) });
  const shift = (o, x, y, z) => at(group(o), x, y, z);             // moves the point the dashed line starts from
  return assembly({ id: 'harddisk', name: 'Hard disk drive', dims: [.147, .0261, .1016], parts: [
    part('Cover screws', 'Six screws press the cover onto its seal.', shift(screws, -sx, 0, -sz), [sx, 21.5, sz], [0, 50, 0], [-216, 50, 0], [-216, 218, 0]),
    part('Cover', 'Seals the clean air inside, because dust would scratch the platters.', shift(lid, -sx, 0, -sz), [sx, 21.5, sz], [0, 50, 0], [-216, 50, 0], [-216, 183, 0]),
    part('Disk clamp', 'Holds the platters tight on the motor hub.', clamp, [cx, 19.1, 0], [0, 390, 0]),
    part('Top platter', 'A polished disk with a magnetic coat that stores the data.', platter(), [cx, 17.8, 0], [0, 334, 0]),
    part('Middle platter', 'Both sides of each platter hold data.', group(platter(), at(spacer, 0, 1.27, 0)), [cx, 14, 0], [0, 253, 0]),
    part('Bottom platter', 'All platters turn together on one hub.', group(platter(), at(spacer.clone(), 0, 1.27, 0)), [cx, 10.2, 0], [0, 172, 0]),
    part('Spindle motor', 'Turns the platters at a constant speed, thousands of times a minute.', motor, [cx, 8, 0], [0, 98, 0]),
    part('Magnet plate', 'The upper magnet of the motor that swings the arm.', magTop, [pv[0], 16.1, pv[1]], [0, 175, 0], [0, 175, -150]),
    part('Head stack', 'Swings the read and write heads across the platters.', heads, [pv[0], 8, pv[1]], [0, 95, 0], [0, 95, -170]),
    part('Lower magnet', 'The magnet under the coil: current in the coil moves the arm.', magLow, [pv[0], 8, pv[1]], [0, 30, 0], [0, 30, -150]),
    part('Base casting', 'An aluminum tub that keeps the motor and the arm in line.', base, [0, 0, 0]),
    part('Circuit board', 'Controls the motor and the arm, and passes data to the computer.', board, [0, 1.2, 0], [0, -25, 0], [-245, -25, 0]),
  ] });
};
