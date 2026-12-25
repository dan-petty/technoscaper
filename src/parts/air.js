// The lanes of the page 'Wireless protocols': a sender, a piece of the air as blocks that move past, and a receiver.
import { AIR } from '../core/air.js';
import { all } from './icons-tech.js';
const W = 6.6, D = .74, MID = -.14, TOP = .8, ROUND = 26; // half length and half depth of the piece, its middle, the height of the strongest block, seconds for one round
const TONES = [{ tone: .32 }, { tone: .62 }, { tone: .92 }, { tone: .5, accent: 1 }];
const ENDS = { nfc: ['card', 'phone'], 'wifi-7': ['router', 'computer'], 'rfid-gen2': ['reader', 'tag'], 'bluetooth-le': ['phone', 'headset'], 'wifi-1999': ['router', 'terminal'], 'zigbee-thread': ['hub', 'plug'], uwb: ['phone', 'car'], '5g-mmwave': ['mast', 'phone'], '5g-mid': ['mast', 'phone'], lte: ['mast', 'phone'], lorawan: ['gauge', 'mast'], starlink: ['satellite', 'dish'], gps: ['satellite', 'watch'] };
/** The blocks as they travel: what was sent first is farthest from the sender. */
export const ahead = blocks => blocks.map(b => ({ ...b, t: [1 - b.t[1], 1 - b.t[0]], f: [b.f[1], b.f[0]] }));
/** Blocks of one piece after a shift in time: [x, z, length, turn, block]. Only what lies inside the piece, 0 to 1; a block that passes the end comes in again at the start. */
export function* inside(blocks, shift, until = 1) {
  for (const b of blocks) { const a = (b.t[0] + shift) % 1, l = b.t[1] - b.t[0]; for (const s of a + l > 1 ? [a, a - 1] : [a]) { const p = Math.max(0, s), q = Math.min(b.noise ? until : 1, s + l); if (q - p > 1e-4) yield { b, p, q, f: [p, q].map(v => b.f[0] + (b.f[1] - b.f[0]) * (v - s) / l) }; } }
}
export function air({ kit, still }) {
  const { T, Links, box, group, at, turn, many, cyl } = kit, own = {
    reader: () => group(cyl(.24, .24, .06, { tone: .4 }), cyl(.04, .04, .9, { tone: .4 }, 12), at(turn(box(.12, .8, .8, { tone: .92 }), 0, 0, .12), .06, .62, 0)),
    tag: () => group(at(turn(box(.05, .7, 1.05, { tone: .95 }), 0, 0, .25), 0, .1, 0), at(turn(many(box(.02, .06, .3, {}), [[-.05, .3, -.28], [-.05, .3, .28], [-.05, .45, -.28], [-.05, .45, .28]], { tone: .3 }), 0, 0, .25), 0, .1, 0), at(turn(box(.05, .13, .13, { tone: .3, accent: 1 }), 0, 0, .25), -.09, .4, 0)),
  };
  const put = (id, x) => { const m = (own[id] || all[id])(kit); return at(m, x, 0, MID); }, o = new T.Object3D();
  return d => {
    const a = AIR[d.id](d); a.blocks = ahead(a.blocks); const cut = a.blocks.some(b => b.noise) ? .74 : 1, sets = TONES.map((t, who) => { const n = a.blocks.filter(b => b.who === who).length; return n ? many(box(1, 1, 1), Array.from({ length: n * 2 }, () => [0, 0, 0]), t) : null; });
    const lay = shift => { const n = [0, 0, 0, 0]; for (const { b, p, q, f } of inside(a.blocks, shift, cut)) { const x0 = (p * 2 - 1) * W, x1 = (q * 2 - 1) * W, z0 = f[0] * D, z1 = f[1] * D, l = Math.hypot(x1 - x0, z1 - z0); o.position.set((x0 + x1) / 2, 0, MID + (z0 + z1) / 2); o.rotation.y = -Math.atan2(z1 - z0, x1 - x0); o.scale.set(l, Math.max(.02, b.h * TOP), b.w * D); o.updateMatrix(); sets[b.who].setMatrixAt(n[b.who]++, o.matrix); } sets.forEach((m, i) => { if (m) { m.count = n[i]; m.instanceMatrix.needsUpdate = true; } }); };
    lay(.02); const [l, r] = ENDS[d.id], frame = [[-W, -D], [W, -D], [W, D], [-W, D], [-W, -D]].map(([x, z]) => [x, .01, MID + z]);
    return { deep: 1.95, high: 1.25, parts: [put(l, -W - 1.15), put(r, W + 1.15), ...sets.filter(Boolean), new Links([frame], 'ink', { width: .9, hidden: 0 })], tick: t => { lay((t / ROUND + .02) % 1); return true; }, piece: a };
  };
}
