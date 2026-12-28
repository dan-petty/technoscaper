// Model kit: small helpers that return meshes with drawing hints. Units are metres, y is up, and a part
// stands on y = 0 unless the helper says otherwise.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KIND, Links } from './engine.js';
import { seams, place } from './seams.js';

export { T, KIND, Links, mergeGeometries };
/** hints: { tone 0..1, kind KIND.*, accent 0..15, cast, eachId } */
export const mesh = (g, h = {}) => { const m = new T.Mesh(g, null); Object.assign(m.userData, h); return m; };
export const group = (...c) => { const g = new T.Group(); for (const o of c.flat()) if (o) g.add(o); return g; };
export const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
/** Rotate about the axes. The object is wrapped, so an earlier turn or position is kept. */
export const turn = (o, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.add(o); g.rotation.set(x, y, z); return g; };

export const box = (w, h, d, hint) => mesh(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), hint);
/** Cylinder on y = 0. r1 bottom, r2 top. */
export const cyl = (r1, r2, h, hint, seg = 48) => mesh(new T.CylinderGeometry(r2, r1, h, seg).translate(0, h / 2, 0), hint);
export const ball = (r, hint, seg = 32) => mesh(new T.SphereGeometry(r, seg, seg / 2), hint);
export const ring = (R, r, hint, seg = 64) => mesh(new T.TorusGeometry(R, r, 12, seg).rotateX(Math.PI / 2), hint);
/** Box with rounded vertical edges. */
export const slab = (w, h, d, r, hint, seg = 6) => { const s = roundRect(w, d, r); return mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: seg }).rotateX(-Math.PI / 2), hint); };
export function roundRect(w, h, r, s = new T.Shape()) { const x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
/** Extrude a 2D outline [[x,y],...] (with optional holes) along z, centred on z = 0. */
export const extrude = (pts, depth, hint, holes = []) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); s.holes = holes.map(h => (h instanceof T.Path ? h : new T.Path(h.map(p => new T.Vector2(...p))))); return mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -depth / 2), hint); };
/** Flat washer or tube wall: outer radius R, inner radius r, height h, on y = 0. */
export const washer = (R, r, h, hint, seg = 64) => revolve([[r, 0], [R, 0], [R, h], [r, h]], {}, hint, seg);
/**
 * Solid of revolution about y from a CLOSED outline [[radius, y], ...] (counter-clockwise or not).
 * open: angle in radians that is cut out, so the inside shows; the two cut faces get KIND.cut.
 * start: angle at which the opening starts (0 = +z, PI/2 = +x). The default opening faces the isometric camera.
 * Returns one mesh, or a group of [body, cut faces] when open > 0.
 */
export function revolve(outline, { open = 0, start = Math.PI / 4 - open / 2, crease = .5 } = {}, hint = {}, seg = 64) {
  const n = outline.length, pos = [], nor = [], idx = [], arc = Math.PI * 2 - open, a0 = start + open, S = Math.max(3, Math.round(seg * arc / (Math.PI * 2)));
  let area = 0; for (let i = 0; i < n; i++) { const [a, b] = outline[i], [c, d] = outline[(i + 1) % n]; area += a * d - c * b; }
  const pts = area < 0 ? [...outline].reverse() : outline, en = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = pts[i], q = pts[j]; if (p[0] <= 1e-9 && q[0] <= 1e-9) continue;
    const soft = (a, b) => (a[0] * b[0] + a[1] * b[1] > crease ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a), np = soft(en[i], en[(i + n - 1) % n]), nq = soft(en[i], en[j]), base = pos.length / 3;
    for (let s = 0; s <= S; s++) { const t = a0 + arc * s / S, sn = Math.sin(t), cs = Math.cos(t); pos.push(p[0] * sn, p[1], p[0] * cs, q[0] * sn, q[1], q[0] * cs); nor.push(np[0] * sn, np[1], np[0] * cs, nq[0] * sn, nq[1], nq[0] * cs); if (s) { const k = base + s * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const body = mesh(g, hint); if (!open) return body;
  const cap = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p)))), f = [a0, a0 + arc].map(t => cap.clone().rotateY(t - Math.PI / 2));
  return group(body, mesh(mergeGeometries(f), { ...hint, kind: KIND.cut, tone: 0 }));
}
/** Round tube along points. */
export const tube = (pts, r, hint, seg = 0, sides = 10) => { const c = new T.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : new T.Vector3(...p))), false, 'centripetal'); return mesh(new T.TubeGeometry(c, seg || pts.length * 8, r, sides), hint); };
/** Straight bar between two points. */
export const bar = (a, b, r, hint, sides = 6) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r, r, d.length(), sides); g.translate(0, d.length() / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a); return mesh(g, hint); };
export const helix = (R, pitch, turns, r, hint) => { const p = []; for (let i = 0; i <= turns * 16; i++) { const t = i / 16; p.push([Math.cos(t * 2 * Math.PI) * R, t * pitch, Math.sin(t * 2 * Math.PI) * R]); } return tube(p, r, hint, turns * 24, 8); };
/** Many copies of one geometry. where: [[x,y,z, ry?, sx?, sy?, sz?], ...]. eachId draws a border between copies. */
export function many(g, where, hint = {}) { const m = new T.InstancedMesh(g.isMesh ? g.geometry : g, null, where.length), o = new T.Object3D(); where.forEach(([x, y, z, ry = 0, sx = 1, sy = sx, sz = sx], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; Object.assign(m.userData, { eachId: true, ...hint }); return m; }
/** Merge the meshes of an object into one mesh (one id, one tone). */
export function weld(o, hint = {}) { o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), gs = []; o.traverse(m => { if (m.isMesh && !m.isLinks && !m.isInstancedMesh) { const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); gs.push(g); } }); return mesh(mergeGeometries(gs), hint); }
/** Merge the meshes of an object into one geometry that keeps the tone and the accent of each, for many small copies in more than one color. The mesh that shows it needs the tone 0 and no accent. */
export function paint(o) { o.updateMatrixWorld(true); const gs = []; o.traverse(m => { if (!m.isMesh || m.isLinks) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const { tone = .5, accent = 0 } = m.userData; gs.push(g.setAttribute('aTone', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(Math.min(1, tone) + 2 * accent), 1))); }); return mergeGeometries(gs); }
/** Square lattice mast on y = 0: legs, horizontals and diagonals. w1 bottom width, w2 top width. */
export function lattice(w1, w2, h, bays, r, hint) { const g = new T.Group(), c = (k, y) => { const w = (w1 + (w2 - w1) * y / h) / 2; return [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]][k & 3]; }; for (let i = 0; i < bays; i++) { const a = h * i / bays, b = h * (i + 1) / bays; for (let k = 0; k < 4; k++) g.add(bar(c(k, a), c(k, b), r), bar(c(k, b), c(k + 1, b), r * .6), bar(c(k + (i & 1), a), c(k + 1 - (i & 1), b), r * .6)); } return weld(g, hint); }
/** Paraboloid dish shell with its opening towards +y and the vertex at the origin. */
export const dish = (R, depth, th, hint, seg = 64) => { const o = [], N = 14; for (let i = 0; i <= N; i++) { const r = R * i / N; o.push([r, depth * (r / R) ** 2]); } for (let i = N; i >= 0; i--) { const r = R * i / N; o.push([r, depth * (r / R) ** 2 - th]); } return revolve(o, { crease: .3 }, hint, seg); };
/** Outline only: the fold lines of an object, for context that must not hide anything. */
export function ghost(o, role = 'ghost', angle = 25) { o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), paths = []; o.traverse(m => { if (!m.isMesh || m.isLinks) return; const e = new T.EdgesGeometry(m.geometry, angle).applyMatrix4(inv.clone().multiply(m.matrixWorld)), p = e.attributes.position; for (let i = 0; i < p.count; i += 2) paths.push([[p.getX(i), p.getY(i), p.getZ(i)], [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]]); }); return new Links(paths, role); }
export const circle = (R, y = 0, seg = 96, a = 0, b = Math.PI * 2) => Array.from({ length: seg + 1 }, (_, i) => { const t = a + (b - a) * i / seg; return [Math.sin(t) * R, y, Math.cos(t) * R]; });

/**
 * An assembly that can be taken apart.
 * parts: [{ name, note, node, at:[x,y,z], explode:[x,y,z] | [[x,y,z],...] , n }]
 * on: the name of the part that this one sits on. It moves with that part, and explode is its offset from it.
 * explode is the final offset. A list of offsets is a path with elbows: the dashed line follows it. seams.js finds the ends of the lines.
 * bend: a function of t that shapes a part again, for a cord that reaches its plug when the machine is closed.
 * The result is a Group with .parts, .explode(t) for t in 0..1, and .size (metres, from dims).
 */
export function assembly({ id, name, parts, dims }) {
  const g = new T.Group(); g.name = name; Object.assign(g.userData, { model: id }); const line = new Links([], 'assembly');
  parts.forEach((p, i) => { p.n ??= i + 1; p.at ??= [0, 0, 0]; p.path = !p.explode ? [] : Array.isArray(p.explode[0]) ? p.explode : [p.explode]; p.holder = new T.Group(); p.holder.add(p.node); p.node.userData.part = p; p.holder.userData.part = p; g.add(p.holder); });
  for (const p of parts) if (p.on) p.base = parts.find(q => q.name === p.on);
  g.add(line); g.parts = parts; g.dims = dims; g.model = id;
  let lines; // the joints are found when the model opens for the first time
  g.explode = t => {
    g.amount = t; for (const p of parts) p.bend?.(t); for (const p of parts) p.holder.position.fromArray(place(p, t)).add(new T.Vector3(...p.at));
    if (t > 1e-3) lines ??= seams(parts); g.lines = t > 1e-3 ? lines(t) : []; g.joint = lines?.joint; line.set(g.lines); return g;
  };
  return g.explode(0);
}
/**
 * Pack the meshes of an object into one mesh for each kind and accent, so a detailed part costs few draw calls.
 * Each piece and each copy keeps its own id and tone (attributes aId and aTone), so the drawing does not change.
 * With `o.one`, all pieces share the id of the first mesh (the engine numbers the meshes in order): lines between
 * them come from depth only, so small icons stay clean.
 * The object must not have a parent yet.
 */
export function pack(o) {
  o.updateMatrixWorld(true); const { one } = o, sets = new Map(), old = [], M = new T.Matrix4(), N = new T.Matrix3();
  o.traverse(m => { // first count: the numbers go straight into arrays of the right size
    if (!m.isMesh || m.isLinks) return; const { kind = 0, accent = 0, tone = .5, cast = true, eachId } = m.userData, key = `${kind},${accent},${cast}`, s = sets.get(key) || sets.set(key, { hint: { kind, accent, cast, tone: 0 }, ids: 0, n: 0, list: [], back: -sets.size }).get(key);
    const g = m.geometry, copies = m.isInstancedMesh ? m.count : 1, n = g.index ? g.index.count : g.attributes.position.count, first = s.ids; if (m.isInstancedMesh && eachId && !one && copies) s.ids += copies - 1;
    s.list.push({ m, g, copies, n, tone, id: k => (one ? s.back : m.isInstancedMesh && eachId ? first + k : first) }); s.n += n * copies; if (!one || !s.ids) s.ids++; old.push(m);
  });
  const packed = [...sets.values()].map(s => {
    const P = new Float32Array(s.n * 3), Q = new Float32Array(s.n * 3), tones = new Float32Array(s.n), ids = new Float32Array(s.n); let at = 0;
    for (const { m, g, copies, n, tone, id } of s.list) {
      const { position: p, normal: q } = g.attributes, ix = g.index?.array, A = p.array, B = q.array; if (p.isInterleavedBufferAttribute || q.isInterleavedBufferAttribute || p.itemSize !== 3) throw new Error('pack: plain positions only');
      for (let k = 0; k < copies; k++) {
        if (m.isInstancedMesh) { m.getMatrixAt(k, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld); const e = M.elements, f = N.getNormalMatrix(M).elements; tones.fill(tone, at, at + n); ids.fill(id(k), at, at + n);
        for (let i = 0; i < n; i++, at++) {
          const v = 3 * (ix ? ix[i] : i), w = 3 * at, x = A[v], y = A[v + 1], z = A[v + 2], a = B[v], b = B[v + 1], c = B[v + 2]; P[w] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          const r = f[0] * a + f[3] * b + f[6] * c, t = f[1] * a + f[4] * b + f[7] * c, u = f[2] * a + f[5] * b + f[8] * c, l = Math.sqrt(r * r + t * t + u * u) || 1; Q[w] = r / l; Q[w + 1] = t / l; Q[w + 2] = u / l;
        }
      }
    }
    const g = new T.BufferGeometry(); for (const [name, a, size] of [['position', P, 3], ['normal', Q, 3], ['aTone', tones, 1], ['aId', ids, 1]]) g.setAttribute(name, new T.BufferAttribute(a, size)); return mesh(g, { ...s.hint, idSpan: s.ids });
  });
  for (const m of old) m.removeFromParent();
  return group(o, packed);
}
/** Middle of an object in world space: the point a callout aims at. */
export function centre(o) { if (o.mesh?.isInstancedMesh) { const m = new T.Matrix4(); o.mesh.getMatrixAt(o.at, m); return new T.Vector3().setFromMatrixPosition(m.premultiply(o.mesh.matrixWorld)); } const b = new T.Box3().setFromObject(o); return b.isEmpty() ? o.getWorldPosition(new T.Vector3()) : b.getCenter(new T.Vector3()); }
/** The view that shows all boxes (Box3 in world space) from an azimuth and polar angle: { target, height, aspect }. pad: free space around them, [sides, top, bottom] in units. */
export function framing(boxes, az, pol, [side, over, under] = [0, 0, 0]) {
  const r = [Math.cos(az), 0, -Math.sin(az)], u = [-Math.sin(az) * Math.cos(pol), Math.sin(pol), -Math.cos(az) * Math.cos(pol)], X = [1e9, -1e9], Y = [1e9, -1e9], dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z;
  for (const { min: a, max: b } of boxes) for (const x of [a.x, b.x]) for (const y of [a.y, b.y]) for (const z of [a.z, b.z]) for (const [s, v] of [[X, dot(r, x, y, z)], [Y, dot(u, x, y, z)]]) { s[0] = Math.min(s[0], v); s[1] = Math.max(s[1], v); }
  X[0] -= side; X[1] += side; Y[0] -= under; Y[1] += over; const cx = (X[0] + X[1]) / 2, cy = (Y[0] + Y[1]) / 2, height = Y[1] - Y[0]; return { target: r.map((v, i) => v * cx + u[i] * cy), height, aspect: (X[1] - X[0]) / height };
}

// From above an icon shows only its top. For that view it lies on its back in the middle of its place, with its front up.
/** Lay an object down (on), or put it back as it stood. size: the largest side that it may have on the floor. az: where the viewer stands; the foot of the icon points there. */
export function lie(o, on, size = Infinity, az = 0) {
  const d = o.userData; if (d.stood) { o.position.copy(d.stood.p); o.rotation.copy(d.stood.r); o.scale.copy(d.stood.s); d.stood = null; } if (!on) return;
  d.stood = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }; const up = o.parent; o.parent = null; o.position.set(0, 0, 0); o.rotation.set(-Math.PI / 2, 0, az); o.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = Math.min(1, size / Math.max(s.x, s.z)); o.parent = up; o.scale.multiplyScalar(k); o.position.set(d.stood.p.x - c.x * k, d.stood.p.y - b.min.y * k, d.stood.p.z - c.z * k);
}
