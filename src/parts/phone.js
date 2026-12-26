// Modern smartphone, in millimetres, standing upright: x is the width, y the height, the screen looks towards +z.
// The outer size and the modules follow the Fairphone 5. The charging coil is typical of other phones.
export const meta = {
  id: 'phone', name: 'Smartphone', tier: 'Interior',
  caption: 'A modern smartphone: a computer, a radio, three cameras and a battery behind one sheet of glass.',
  source: ['https://support.fairphone.com/hc/en-us/articles/18020671537041-Technical-specifications-for-the-Fairphone-5', 'https://www.ifixit.com/Device/Fairphone_5'],
  view: { target: [-.02, .077, .02], height: .425, radius: .425 },
};
export default k => {
  const { T, KIND, Links, mergeGeometries, mesh, group, at, box, cyl, washer, many, weld, tube, extrude, assembly } = k, P = Math.PI;
  const arc = (x, y, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
  const disc = (x, y, r, n = 28) => arc(x, y, r, 0, 2 * P, n).slice(0, n);
  const rr = (x0, y0, x1, y1, r = 1, n = 7) => [...arc(x1 - r, y1 - r, r, 0, P / 2, n), ...arc(x0 + r, y1 - r, r, P / 2, P, n), ...arc(x0 + r, y0 + r, r, P, 1.5 * P, n), ...arc(x1 - r, y0 + r, r, 1.5 * P, 2 * P, n)];
  /** Fewer draw calls: merge the plain meshes of one kind and accent. Each piece keeps its id and tone, so its outline stays. */
  const fuse = o => {
    const sets = new Map(), inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), old = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) old.push(m); });
    for (const m of old) { const { tone = .5, kind = 0, accent = 0 } = m.userData, key = kind * 16 + accent, s = sets.get(key) ?? sets.set(key, []).get(key), g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = g.attributes.position.count; g.deleteAttribute('uv'); for (const [k, v] of [['aId', s.length], ['aTone', tone]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(v), 1)); s.push(g); m.removeFromParent(); }
    for (const [key, gs] of sets) o.add(mesh(mergeGeometries(gs), { tone: 0, kind: key >> 4, accent: key & 15, idSpan: gs.length })); return o;
  };
  const mm = o => { const g = fuse(group(o)); g.scale.setScalar(.001); return g; }, m3 = v => v.map(q => q / 1000);
  /** Plate in the x-y plane from z = 0 to z = t. */
  const plate = (pts, t, hint, holes) => { const m = extrude(pts, t, hint, holes); m.geometry.translate(0, 0, t / 2); return m; };
  const body = o => rr(-37.9 + o, o, 37.9 - o, 161.6 - o, 10 - o), rod = (r, l, x, y, z, hint, n = 32) => { const m = cyl(r, r, l, hint, n); m.geometry.rotateX(P / 2); return at(m, x, y, z); };
  const dark = { tone: .06 }, chipT = { tone: .14 }, tin = { tone: .92 }, flex = { tone: .3 };
  const slab = (x0, y0, x1, y1, z, t, hint, r = .8) => at(plate(rr(x0, y0, x1, y1, r, 4), t, hint), 0, 0, z);
  /** Rows of small parts and solder balls. */
  const dots = (n, x0, y0, w, h, z, s = 1) => many(box(1.5 * s, .9 * s, .8), Array.from({ length: n }, (_, i) => [x0 + (i * 37 % 100) / 100 * w, y0 + (i * 61 % 100) / 100 * h, z]), { tone: .9, eachId: false });
  const plug = (x, y, z, w = 9) => group(at(plate(rr(-w / 2, -1.8, w / 2, 1.8, .5, 3), 1, { tone: .2 }), x, y, z), many(box(.4, 2.4, .3), Array.from({ length: Math.floor(w / .9) - 1 }, (_, i) => [x - w / 2 + 1.2 + i * .9, y - 1.2, z + 1.05]), { tone: .97, accent: 3, eachId: false }));

  // Cover glass: a printed border and an earpiece slot. The middle is open, so the display shows through.
  const glass = group(plate(body(.4), .7, { tone: .08 }, [rr(-34.4, 5.6, 34.4, 156, 7), rr(-5, 158.4, 5, 159.4, .5)]), new Links([[[-31, 115, .5], [-19, 136, .5]], [[-31, 125, .5], [-21, 143, .5]]], 'ghost')); // glint lines: the middle is clear

  // Display panel: icons, dock and clock on the picture, flat cable folded at the lower edge.
  const icons = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) icons.push([-22.5 + c * 15, 46 + r * 18, 1.45]);
  const display = group(plate(rr(-34.2, 5.8, 34.2, 155.8, 6.8), 1.2, { kind: KIND.screen, tone: .2 }), many(plate(rr(-4.6, -4.6, 4.6, 4.6, 2, 4), .25).geometry, icons.map(([x, y]) => [x, y, 1.2]), { tone: .92 }), many(plate(rr(-4.6, -4.6, 4.6, 4.6, 2, 4), .25).geometry, [-22.5, -7.5, 7.5, 22.5].map(x => [x, 17.5, 1.2]), { tone: .6, accent: 2 }),
    many(box(1, 1, .25), [[-15, 124, 1.32, 0, 3, 12, 1], [-7.5, 124, 1.32, 0, 7, 12, 1], [5, 124, 1.32, 0, 7, 12, 1], [14.5, 124, 1.32, 0, 7, 12, 1], [0, 119, 1.32, 0, 24, 1.6, 1]], { tone: .95 }), many(box(1, 1, .25), [[27, 149, 1.32, 0, 5, 2.4, 1], [21.4, 149, 1.32, 0, 3, 2.4, 1], [-25, 149, 1.32, 0, 9, 1.8, 1]], { tone: .95, eachId: false }), rod(2.3, .3, 0, 150.5, 1.3, dark),
    slab(-12, 0, 12, 7, -.5, .4, flex, 1));

  // Midframe: metal rim with keys and antenna slits, and a plate with cut-outs.
  const frame = group(plate(body(0), 6.6, { tone: .7 }, [body(1.7)]), at(plate(body(1.7), .9, { tone: .82 }, [rr(-12, 9, 12, 13, 1.5), rr(-28, 112, -8, 130, 2), rr(8, 118, 24, 128, 2), disc(0, 150.5, 3.4), disc(-26, 24, 2), disc(26, 24, 2)]), 0, 0, 3.4),
    at(plate(rr(-31, 30, 31, 104, 3), .5, { tone: .6 }), 0, 0, 4.3), many(rod(1.6, .5, 0, 0, 0, {}, 16).geometry, [[-32, 26], [32, 26], [-32, 109], [32, 109], [-32, 140], [32, 140], [-14, 154], [14, 154]].map(([x, y]) => [x, y, 4.3]), { tone: .5 }),
    many(box(.5, 16, 2.6), [[37.9, 96, 2.6, 0, 1, .8, 1], [37.9, 114, 2.6, 0, 1, .55, 1], [37.9, 124, 2.6, 0, 1, .55, 1]], { tone: .95 }), many(box(.4, 1.4, 6.7), [[37.8, 142, 3.3], [37.8, 18, 3.3], [-37.8, 142, 3.3], [-37.8, 18, 3.3]], { tone: .1 }), many(box(1.4, .4, 6.7), [[-24, 161.35, 3.3], [24, 161.35, 3.3]], { tone: .1 }));

  // Battery with its label and connector tail.
  const battery = group(plate(rr(-30, 0, 30, 77, 3), 4.6, { tone: .3 }), slab(-26, 5, 26, 72, 4.6, .15, { tone: .95 }, 2), many(box(1, 1, .15), [[-6, 60, 4.8, 0, 32, 5, 1], [-10, 53, 4.8, 0, 24, 2, 1], [-8, 48, 4.8, 0, 28, 2, 1], [-12, 43, 4.8, 0, 20, 2, 1], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [-20 + i * 2.4, 12, 4.8, 0, i % 3 ? .8 : 1.6, 9, 1])], { tone: .08, eachId: false }), slab(8, 12, 18, 22, 4.75, .1, { tone: .4 }, 1), slab(-4, 76, 14, 85, 1.4, .5, flex, 1), at(plug(5, 82.5, 1.9, 13), 0, 0, 0));

  // Main board: an L around the cameras. Shields with one lid open over the processor.
  const outline = [[-34, 0], [34, 0], [34, 52], [6, 52], [6, 40], [-4, 40], [-4, 20], [-34, 20]].map(([x, y]) => [x, y]);
  const board = group(plate(outline, 1, { tone: .45 }, [disc(-31, 3, 1.2), disc(31, 3, 1.2), disc(31, 49, 1.2)]),
    slab(6, 14, 24, 32, 1, 1.5, chipT), at(plate(rr(4, 12, 26, 34, 1), 2, tin, [rr(4.7, 12.7, 25.3, 33.3, .6)]), 0, 0, 1), many(box(1, 1, .1), [[15, 25, 2.55, 0, 10, 1.6, 1], [15, 22, 2.55, 0, 7, 1, 1]], { tone: .9, eachId: false }),
    slab(-22, 3, -8, 17, 1, 1.4, chipT), slab(-32, 5, -24.4, 15, 1, 1.4, tin, .6), slab(-5, 4, 3, 12, 1, 1.4, chipT), slab(9, 37, 30, 49, 1, 1.6, tin, .8), slab(27.6, 12, 32.6, 34, 1, 1.6, tin, .6), many(rod(.5, .2, 0, 0, 0, {}, 8).geometry, Array.from({ length: 8 }, (_, i) => [12 + i % 4 * 5, 40 + (i >> 2) * 6, 2.65]), dark),
    plug(12, 5, 1, 12), plug(26, 5, 1, 8), plug(0, 35, 1, 5), dots(34, -5, 13, 10, 24, 1.3), dots(16, -30, 1, 30, 2, 1.3, .8));

  // Cameras: square sensor houses, stepped barrels that look back, flat cables with plugs.
  const eye = (x, y, s, r) => group(slab(x - s / 2, y - s / 2, x + s / 2, y + s / 2, -3.4, 4.4, { tone: .22 }, 1), slab(x - s / 2 + 1.4, y - s / 2 + 1.4, x + s / 2 - 1.4, y + s / 2 - 1.4, 1, .6, { tone: .7 }, .8), rod(r, 2.2, x, y, -4.6, { tone: .5 }), rod(r * .72, 1, x, y, -5.4, dark));
  const cameras = group(eye(-17, 34, 14, 5.6), eye(-17, 15.5, 12, 4.8), eye(-1.5, 25, 10, 3.6), slab(-25, 5, -17, 9.6, .4, .3, flex, .6), slab(-29, 24, -24, 38, .6, .3, flex, .6), plug(-21, 6, .7, 7), at(plug(0, 0, 0, 6), -26.4, 27, .9), dots(8, -21, 31, 8, 6, 1.9, .8));
  // Front camera and earpiece share one bracket.
  const front = group(at(plate(rr(-14, 0, 14, 12, 2), .8, { tone: .8 }, [disc(-11, 9, 1), disc(11, 9, 1)]), 0, 0, 0), slab(-4, 2, 4, 10, .8, 2, { tone: .25 }, 1), rod(3, 1.2, 0, 6, 3.4, { tone: .6 }), rod(1.9, .5, 0, 6, 4.2, dark), slab(-12.6, 2.4, -5.6, 7.4, .8, 1.8, tin, .8), many(box(.6, 3, .2), [0, 1, 2, 3, 4].map(i => [-11.4 + i * 1.2, 3.4, 2.7]), { ...dark, eachId: false }), slab(5.4, 2.6, 9, 8, .8, 1, { tone: .4 }, .6));

  // Lower module: loudspeaker box, USB-C socket, vibration motor, microphone.
  const lower = group(plate([[-34, 0], [34, 0], [34, 12], [14, 12], [14, 17], [-34, 17]], .9, { tone: .5 }), slab(-32.6, 1.4, -10, 15.6, .9, 3.2, { tone: .2 }, 2), slab(-29, 4, -14, 13, 4.1, .3, { tone: .7 }, 3), many(box(.7, 7, .2), Array.from({ length: 8 }, (_, i) => [-27 + i * 1.6, 5, 4.5]), { ...dark, eachId: false }),
    slab(-4.6, -.8, 4.6, 7, .9, 3.2, tin, 1.4), at(box(7.4, .3, 1.6, dark), 0, -1.05, 1.7), rod(4.6, 2.6, 21, 6, .9, tin, 40), rod(1.2, .3, 21, 6, 3.5, { tone: .4 }, 20), slab(9, 2, 13, 6, .9, 1.2, chipT, .5), slab(28, 2, 32, 5, .9, 1.4, tin, .5), dots(12, 6, 8, 8, 7, 1.2, .8), plug(-2, 13.4, .9, 14));

  // Charging coil on a ferrite sheet, with the contactless antenna around it.
  const wind = (n, r0, dr) => { const p = []; for (let i = 0; i <= n * 40; i++) { const t = i / 40 * 2 * P, r = r0 + dr * i / 40; p.push([Math.cos(t) * r, Math.sin(t) * r, 0]); } return p; };
  const coil = group(plate(rr(-30, 0, 30, 66, 6), .5, { tone: .24 }), at(tube(wind(6, 10, 1.8), .62, { tone: .75, accent: 1 }, 480, 6), 0, 33, 1), many(plate(rr(-28.6, 1.4, 28.6, 64.6, 5), .25, {}, [rr(-27.6, 2.4, 27.6, 63.6, 4.2)]).geometry, [[0, 0, .5], [2.4, 4.7, .5, 0, .915, .857, 1]].map(([x, y, z, r, a = 1, b = 1]) => [x * 0, y || 0, z, 0, a, b, 1]), { tone: .85, accent: 1 }), slab(-6, 64, 6, 74, 0, .4, flex, 1), plug(0, 71.6, .4, 9));

  // Back cover, seen from the inside: camera windows, clips and ribs.
  const win = [disc(-17, 141, 6.8), disc(-17, 122.5, 6), disc(-1.5, 132, 4.8)];
  const rear = group(plate(body(.2), .9, { tone: .62 }, win), at(plate(body(.2), 2.4, { tone: .74 }, [body(1.3)]), 0, 0, .9), at(plate(rr(-28, 112, 8, 150, 8), .8, { tone: .84 }, win), 0, 0, .9), at(plate(rr(-28, 112, 8, 150, 8), 1.6, { tone: .4 }, win), 0, 0, -1.6), many(box(1.1, 6, 1.4), [24, 52, 80, 108, 136].flatMap(y => [[35.6, y, 2.4], [-35.6, y, 2.4]]), tin), many(box(56, .7, .7), [18, 24, 30].map(y => [0, y, 1.2]), { tone: .5, eachId: false }), rod(1.6, .3, 4, 118.5, 1.8, dark, 18), at(plate(rr(-31, 36, 31, 104, 6), .2, { tone: .5 }), 0, 0, .9));

  const part = (name, note, node, pos, ...explode) => ({ name, note, node: mm(node), at: m3(pos), explode: explode.map(m3) }), Z = z => z - 4.8;
  return assembly({ id: 'phone', name: 'Smartphone', dims: [.0758, .1616, .0096], parts: [
    part('Cover glass', 'Protects the display and feels your finger.', glass, [0, 0, Z(8.9)], [0, 0, 330]),
    part('Display', 'Makes the picture from tiny colored lights.', display, [0, 0, Z(7.6)], [0, 0, 215]),
    part('Front camera', 'Takes video calls and self-portraits. The earpiece is next to it.', front, [0, 144.5, Z(4.2)], [0, 0, 100], [0, 88, 100]),
    part('Midframe', 'The metal skeleton that carries all the parts.', frame, [0, 0, Z(1)], [0, 0, 100]),
    part('Battery', 'Stores the energy for about one day.', battery, [0, 29, Z(1.4)], [0, 0, -12]),
    part('Main board', 'Holds the processor, the memory and the radios.', board, [0, 106, Z(1.8)], [0, 0, -12], [0, 40, -12]),
    part('USB-C and speaker', 'The charging socket, the loudspeaker and the vibration motor.', lower, [0, 5, Z(1.6)], [0, 0, -12], [0, -40, -12]),
    part('Cameras', 'Two cameras, normal and wide, and a sensor that measures distance.', cameras, [0, 107, Z(4.4)], [0, 0, -120], [0, 40, -120]),
    part('Charging coil', 'Takes power through the back without a cable. The outer loop is for contactless payment.', coil, [0, 32, Z(.9)], [0, 0, -120]),
    part('Back cover', 'Closes the case and lets radio waves through.', rear, [0, 0, Z(0)], [0, 0, -230]),
  ] });
};
