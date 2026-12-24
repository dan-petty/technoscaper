// The status of the providers on the globe: one ring for each place, with one piece for each provider that has its home there.
// A quiet piece lies flat. A piece with a problem is lit and stands up, the higher the worse. Rings that would touch become one ring until the view is closer.
import { join } from '../core/spread.js';
const TAU = Math.PI * 2, HIGH = { maintenance: .5, minor: .8, major: 1.3, down: 1.9 };

/** home: providers with a place. label(i): the words of a provider. on(lon, lat, r): a point on the globe. */
export function lamps({ kit, eng }, home, kinds, label, on, land) {
  const { T, KIND, mesh } = kit, root = new T.Group(), ids = Object.keys(kinds), list = home.map((p, i) => ({ p, i, v: new T.Vector3(...on(p.lon, p.lat, 1)) })).sort((a, b) => ids.indexOf(a.p.kind) - ids.indexOf(b.p.kind)), up = new T.Vector3(0, 1, 0); list.forEach((x, k) => { x.k = k; });
  // Three meshes: quiet, unknown, trouble. A provider has the same number in each, and providers of one kind lie side by side.
  const sets = [{ tone: .95, accent: 2 }, { tone: .45, accent: 0 }, { kind: KIND.signal, tone: .5 }].map(d => { const m = mesh(new T.BufferGeometry(), { ...d, plain: true, cast: false, eachId: true, idSpan: list.length, label: k => label(list[k].i) }); m.frustumCulled = false; root.add(m); return m; });
  let records = [], at = 0, size = '';
  /** A piece of a ring from angle a to b, r to R wide and h high, in the frame of its place. */
  const piece = (out, k, frame, a, b, r, R, h) => {
    const n = Math.max(2, Math.ceil((b - a) / .22)), v = new T.Vector3(), w = new T.Vector3(), put = (q, y, t, nx, ny, nz) => { v.set(Math.cos(t) * q, y, Math.sin(t) * q).applyMatrix4(frame); w.set(nx, ny, nz).transformDirection(frame); out.p.push(v.x, v.y, v.z); out.n.push(w.x, w.y, w.z); out.i.push(k); };
    const quad = (A, B, C, D) => { for (const c of [A, B, C, A, C, D]) put(...c); };
    for (let j = 0; j < n; j++) { const s = a + (b - a) * j / n, t = a + (b - a) * (j + 1) / n, out_ = x => [Math.cos(x), 0, Math.sin(x)], in_ = x => [-Math.cos(x), 0, -Math.sin(x)]; quad([r, h, s, 0, 1, 0], [r, h, t, 0, 1, 0], [R, h, t, 0, 1, 0], [R, h, s, 0, 1, 0]); quad([R, 0, s, ...out_(s)], [R, h, s, ...out_(s)], [R, h, t, ...out_(t)], [R, 0, t, ...out_(t)]); quad([r, 0, s, ...in_(s)], [r, 0, t, ...in_(t)], [r, h, t, ...in_(t)], [r, h, s, ...in_(s)]); }
    if (b - a < TAU - .01) for (const [t, s] of [[a, 1], [b, -1]]) { const nn = [Math.sin(t) * s, 0, -Math.cos(t) * s]; quad([r, 0, t, ...nn], [R, 0, t, ...nn], [R, h, t, ...nn], [r, h, t, ...nn]); }
  };
  const draw = () => {
    const px = eng.scale(), grow = Math.min(1.8, Math.max(1, eng.cam.zoom) ** .3) * Math.min(1, Math.max(.6, px / 185)), wide = n => (7 + 1.5 * Math.min(8, n - 1)) * grow; at = eng.cam.zoom; size = `${eng.w} ${eng.h}`;
    const places = join(list.map(x => ({ v: x.v.clone(), list: [x] })), (a, b) => a.v.distanceTo(b.v) * px < wide(a.list.length) + wide(b.list.length) + 3, (a, b) => ({ v: a.v.clone().multiplyScalar(a.list.length).addScaledVector(b.v, b.list.length).normalize(), list: [...a.list, ...b.list].sort((x, y) => x.k - y.k) })), out = sets.map(() => ({ p: [], n: [], i: [] }));
    me.places = places.map(({ v, list: l }) => ({ v, r: wide(l.length) })); // r: css pixels
    for (const { v, list: l } of places) {
      const R = wide(l.length) / px, frame = new T.Matrix4().compose(v.clone().multiplyScalar(land), new T.Quaternion().setFromUnitVectors(up, v), new T.Vector3(R, R, R)), gap = l.length > 1 ? Math.min(.16, 1.6 / l.length) : 0, step = TAU / l.length;
      l.forEach(({ p, k }, j) => { const level = records.find(r => r.id === p.id)?.level || 'unknown', high = HIGH[level]; piece(out[high ? 2 : level === 'ok' ? 0 : 1], k, frame, j * step + gap / 2, (j + 1) * step - gap / 2, .5, 1, high || .16); });
    }
    sets.forEach((m, s) => { const g = m.geometry, o = out[s]; g.dispose(); m.visible = o.i.length > 0; for (const [name, a, n] of [['position', o.p, 3], ['normal', o.n, 3], ['aId', o.i, 1]]) g.setAttribute(name, new T.Float32BufferAttribute(a, n)); }); eng.touch();
  };
  const me = { root, places: [], kinds: ids.map(id => { const mine = list.filter(x => x.p.kind === id), o = new T.Object3D(); o.userData.stands = mine.length ? sets.map(m => ({ mesh: m, at: mine[0].k, n: mine.length })) : []; root.add(o); return { id, name: kinds[id], n: mine.length, node: o, list: mine.map(x => x.p) }; }).filter(k => k.n),
    set(rows) { records = rows; draw(); }, follow() { if (at && (Math.abs(Math.log(eng.cam.zoom / at)) > .12 || size !== `${eng.w} ${eng.h}`)) draw(); } }; return me;
}
