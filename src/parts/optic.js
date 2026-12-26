// A pluggable optical module for 400 Gbit/s, in millimeters: the width of 18.35 and the height of 8.5 are those of the QSFP family. x: length, with the gold contacts at -x and the fiber plug at +x. The inner layout is that of a typical module with silicon photonics.
import { rect, plan } from './plan.js';
export const meta = {
  id: 'optic', name: 'Optical module', tier: '2020s',
  caption: 'A 400-gigabit module: it plugs into a network switch and turns electric signals into light and back.',
  source: ['https://www.qsfp-dd.com/wp-content/uploads/2022/07/QSFP-DD-Hardware-Rev6.3-final.pdf', 'https://en.wikipedia.org/wiki/Small_Form-factor_Pluggable', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8401463/'],
  view: { height: .17, radius: .2, target: [0, .035, 0] },
};
export default k => {
  const { KIND, group, at, box, many, slab, cyl, tube, assembly } = k, { flat, part } = plan(k), L = 78, W = 18.35;
  const lid = group(box(L - 16, 1.2, W, { tone: .78 }), many(box(44, 1.6, 1), Array.from({ length: 7 }, (_, i) => [-6, 1.2, (i - 3) * 2.4]), { tone: .85 }), [-1, 1].map(s => at(box(L - 16, 2.2, 1, { tone: .72 }), 0, -2.2, s * (W / 2 - .5))));
  const tray = group(box(L - 16, 1, W, { tone: .7 }), [-1, 1].map(s => at(box(L - 16, 3.6, 1, { tone: .66 }), 0, 1, s * (W / 2 - .5))), at(box(14, 7.6, W, { tone: .74 }), (L - 16) / 2 + 7, 0, 0), at(box(.3, 5, 10, { tone: .08 }), (L - 16) / 2 + 14, 1.4, 0), many(box(4, .4, .8), Array.from({ length: 12 }, (_, i) => [(L - 16) / 2 + 2, 7.6, (i - 5.5) * 1.35]), { tone: .95, eachId: false }));
  const board = group(flat(rect(62, 15.6, .5), 1, { tone: .35, accent: 3 }), [1, -.08].map(y => many(box(2.2, .08, .42), Array.from({ length: 19 }, (_, i) => [-29.4, y, (i - 9) * .8]), { tone: .8, accent: 2, eachId: false })), many(box(2.2, .08, .42), Array.from({ length: 19 }, (_, i) => [-26, 1, (i - 9) * .8]), { tone: .8, accent: 2, eachId: false }), many(box(1.2, .6, .7), Array.from({ length: 14 }, (_, i) => [-20 + (i % 7) * 2, 1, i < 7 ? -6.6 : 6.6]), { tone: .85, accent: 2, eachId: false }));
  const ribbon = group(Array.from({ length: 8 }, (_, i) => { const z = (i - 3.5) * .9; return tube([[0, 0, z], [5, .4, z], [12, 1.6, z], [18, 1.6, z * .7], [23, 1, z * .4]], .28, { tone: .6 + (i % 2) * .3, accent: 1 }, 24, 6); }), at(box(5, 3.4, 9, { tone: .4 }), 25, -.7, 0), at(box(1.4, 1.2, 5, { tone: .9 }), 28, .4, 0));
  const pull = group([-1, 1].map(s => at(box(24, 1, 1.6, { tone: .35, accent: 1 }), 6, 0, s * (W / 2 - 1.2))), at(slab(16, 1, W, 3, { tone: .4, accent: 1 }), 25, 0, 0), at(slab(8, .1, 9, 2, { tone: .1 }), 26, 1, 0));
  return assembly({ id: 'optic', name: 'Optical module', dims: [.078, .0085, .01835], parts: [
    part('Metal cover', 'Closes the module and carries its heat to the cooling fins of the switch.', lid, [0, 5.8, 0], [0, 84, 0]),
    part('Signal processor', 'Cleans the fast electric signals and packs eight lanes into four.', group(slab(11, 1.2, 11, .4, { tone: .5 }), at(slab(8, .5, 8, .3, { tone: .95 }), 0, 1.2, 0)), [-9, 3.4, 0], [0, 58, 0]),
    part('Lasers', 'Small chips that give a steady light. They do not blink: another part does that.', group(box(4, .8, 5, { tone: .9 }), many(box(1.6, .5, .6), [[0, .8, -1.2], [0, .8, 1.2]], { kind: KIND.signal, tone: .5 })), [3, 3.4, -3.6], [0, 58, 0]),
    part('Photonic chip', 'Guides the light in silicon and switches it billions of times in a second.', group(box(7, .7, 7.5, { tone: .3, accent: 1 }), many(box(4.6, .06, .3), Array.from({ length: 8 }, (_, i) => [0, .7, (i - 3.5) * .8]), { tone: .95, eachId: false })), [10, 3.4, -.4], [0, 40, 0]),
    part('Receiver', 'Light sensors and an amplifier turn the light that comes in into an electric signal.', group(box(4, .8, 3.4, { tone: .75 }), many(box(.7, .5, .6), Array.from({ length: 4 }, (_, i) => [1.2, .8, (i - 1.5) * .8]), { tone: .1 })), [3, 3.4, 3.8], [0, 40, 0]),
    part('Fiber ribbon', 'Eight fibers lead from the chip to the plug, four to send and four to receive.', ribbon, [13.5, 4.2, -.2], [0, 26, 0]),
    part('Circuit board', 'Its end with gold contacts goes into the switch.', board, [-2, 2.4, 0], [0, 14, 0]),
    part('Housing', 'A metal case that also keeps radio noise inside.', tray, [-8 + 8, 0, 0]),
    part('Pull tab', 'A person pulls here to release the module. Its color tells the kind of light.', pull, [27, 8.6, 0], [30, 0, 0]),
  ] });
};
