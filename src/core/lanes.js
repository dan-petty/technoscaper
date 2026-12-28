// Lanes side by side, each one across the same distance: ways to carry a signal, network cables, wireless protocols.
/** rows: [{ g: group of the lane, high: its height, deep: its size across, start and end: where the lane begins and ends, if not at the usual place, top: the height of the place for its label }], from the back to the front. L: half the length of a lane. names: the length of a name that lies on the ground at the left end of each lane. */
export function lanes({ kit, eng, refresh, still }, rows, { L, SPACE = .3, left = 2.3, front = 0, names = 0 }) {
  const { T } = kit, STEEP = Math.tan(Math.PI / 3) * Math.SQRT1_2 /* the steepest view of all styles */, ISO = Math.acos(1 / Math.sqrt(3)), V = (x, y, z) => new T.Vector3(x, y, z);
  // A thing of height h covers the ground behind it as far as h, and in the steepest view as far as 1.22 h. So each lane stands clear of the lane in front of it.
  let z = 0; rows.forEach((r, i) => { r.z = z += i ? Math.max((r.deep + rows[i - 1].deep) / 2 + SPACE, r.high * STEEP + r.deep / 2 + SPACE) : 0; }); const deep = z; for (const r of rows) r.z -= deep / 2;
  // Seen from behind, the lanes change places, so that the tall ones are at the back again.
  let side = 1, now = 1; const stand = () => { for (const r of rows) r.g.position.z = r.z * now; }; stand();
  for (const r of rows) r.g.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.cast = false; }); // a shadow on the next lane looks like a mark on it
  const wide = eng.w > 620 && eng.h > 260, whole = az => { const back = Math.cos(az) < -1e-3 ? -1 : 1, f = kit.framing([...rows.map(r => new T.Box3(V((r.start ?? -L - 1.2) - (back > 0 ? names : 0), -.1, r.z * back - r.deep / 2), V((r.end ?? L + 1.2) + (back < 0 ? names : 0), r.high, r.z * back + r.deep / 2))), ...(front ? [new T.Box3(V(-L, -.1, deep / 2 * back - (back < 0 ? front : 0)), V(L, 0, deep / 2 * back + (back < 0 ? 0 : front)))] : [])], az, ISO, [wide ? 0 : 1.4, names && wide && back < 0 && Math.sin(az) > 0 ? 6 : .6 /* from this side the drawing reaches the top left corner, where the page has its text */, .6]), l = wide ? left : 0; f.target[0] -= Math.cos(az) * l; f.target[2] += Math.sin(az) * l; f.aspect += 2 * l / f.height; return f; }; // room for the labels on the left
  const v = whole(Math.PI / 4); return {
    view: { target: v.target, height: v.height, aspect: v.aspect }, aim: az => whole(az).target, size: whole, deep, get side() { return side; },
    label: r => () => V(side > 0 ? r.start ?? -L - 1.1 : (r.end ?? L + 1.2) - .1, r.top ?? 0, r.g.position.z), // at the end of the lane that is on the left
    tick(dt) { const s = Math.cos(eng.ctl.getAzimuthalAngle()) < -1e-3 ? -1 : 1; if (s !== side) side = s; if (now === side) return; now = still || !dt ? side : Math.abs(side - now) < .02 ? side : now + (side - now) * Math.min(1, dt * 9); stand(); eng.touch(); if (now === side) refresh(); },
  };
}
