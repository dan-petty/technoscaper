// Which way the model of a box looks. A direction is [x, z], for example [1, 0]. view is the corner of the viewer: [1, 1] is the front right.
// Most models have their front at +z. These are different:
const ARROW = ['gateway', 'balancer']; // an arrow along +x that shows from all sides: it follows its cable, also away from the viewer
const AHEAD = [...ARROW, 'switch', 'branch', 'truck', 'car', 'cart', 'cable', 'laser', 'generator']; // the front is at +x
const ACROSS = ['queue']; // it lies along its cable, with the open side to the viewer
const CORNER = ['users', 'pods', 'pod', 'kubelet', 'scheduler', 'container', 'bank', 'datahall', 'drive', 'chip', 'satellite', 'rocket', 'tank']; // they show two sides at once, or they look the same from all sides
/**
 * The turn of a model around y, in quarter turns. out: the direction of its cable. ways: where it can look, the best one first: it takes the first one that the viewer sees from the front.
 */
export function turn(kind, out, ways, [u, v]) {
  const [x, z] = ARROW.includes(kind) || ACROSS.includes(kind) ? out : ways.find(([x, z]) => x * u + z * v > 0) || [0, v], quarter = (a, b) => Math.round(Math.atan2(a, b) / Math.PI * 2);
  return AHEAD.includes(kind) ? quarter(x, z) - 1 : ACROSS.includes(kind) ? (x ? quarter(0, v) : quarter(u, 0)) : CORNER.includes(kind) ? Math.round(Math.atan2(u, v) / Math.PI * 2 - .5) : quarter(x, z);
}
/** Does the +x end of a model look against its cable after q quarter turns? A queue is mirrored then, so that the first one in the row stands at the exit. */
export const against = (q, [x, z]) => [x, -z, -x, z][(q % 4 + 4) % 4] < 0;
