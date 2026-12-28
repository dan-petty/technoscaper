// From above an icon shows only its top. For that view it lies on its back in the middle of its place, with its front up.
import * as T from 'three';
/** Lay an object down (on), or put it back as it stood. size: the largest side that it may have on the floor. Calling it twice changes nothing. */
export function lie(o, on, size = Infinity) {
  const d = o.userData; if (!!d.stood === !!on) return; if (!on) { o.position.copy(d.stood.p); o.rotation.copy(d.stood.r); o.scale.copy(d.stood.s); d.stood = null; return; }
  d.stood = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }; const up = o.parent; o.parent = null; o.position.set(0, 0, 0); o.rotation.set(-Math.PI / 2, 0, 0); o.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = Math.min(1, size / Math.max(s.x, s.z)); o.parent = up; o.scale.multiplyScalar(k); o.position.set(d.stood.p.x - c.x * k, d.stood.p.y - b.min.y * k, d.stood.p.z - c.z * k);
}
