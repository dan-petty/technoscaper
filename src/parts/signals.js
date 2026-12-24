// The ends of the ways to carry a signal: what stands where a line begins or ends. The Signals scene and the technology scene use them.
import { all } from './icons-tech.js';
const H = Math.PI / 2;
/** The layers of a cable, stripped in steps from the end: [radius, tone, length]. */
const LAYERS = {
  coax: [[.05, .2, 1.9], [.17, .95, 1.45], [.21, .5, 1], [.27, .15, .6]], 'copper-pair': [[.05, .25, 1.9], [.11, .95, 1.5], [.24, .55, .9]],
  fiber: [[.03, .95, 1.9], [.08, .4, 1.5], [.15, .8, 1.1], [.26, .2, .7]], 'hollow-fiber': [[.05, .95, 1.9], [.09, .4, 1.5], [.16, .8, 1.1], [.26, .2, .7]],
};
/** A cut cable that lies along x. Its end is at x = 0 and its core points to -x. */
export function cableEnd(k, id) { const { at, group, cyl } = k; return group(...LAYERS[id].map(([r, t, l]) => { const m = cyl(r, r, l, { tone: t }, 40); m.geometry.rotateZ(-H); return at(m, -l, 0, 0); })); }
export function pole(k, x = 0) { const { at, group, cyl, box } = k; return at(group(cyl(.045, .035, 1.25, { tone: .4 }, 10), at(box(.05, .05, .6, { tone: .5 }), 0, 1.05, 0), ...[-.24, .24].map(z => at(cyl(.035, .03, .09, { tone: .95 }, 12), 0, 1.1, z))), x, 0, 0); }
const STANDS = { 'telegraph-wire': pole, 'radio-hf': 'mast', microwave: 'mast', power: 'mast', troposcatter: 'dish', 'satellite-geo': 'dish', 'satellite-meo': 'dish', 'satellite-leo': 'dish', 'laser-link': 'satellite', cellular: 'phone', wifi: 'phone' };
/** What a line of this medium comes to, about 1.2 wide, for a line that arrives along -z. */
export function sample(k, id) { const s = STANDS[id]; if (LAYERS[id]) { const c = k.group(cableEnd(k, id)); c.children[0].rotation.y = -H; c.position.set(0, .3, 1); return k.group(c); } const m = typeof s === 'string' ? all[s](k) : s ? s(k) : k.box(.6, .4, .6, { tone: .6 }); return k.group(m); }
