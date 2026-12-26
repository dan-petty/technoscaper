// An M.2 drive of the size 2280, in millimeters: 22 wide, 80 long, a board 0.8 thick. x: length, with the gold contacts at +x. The heat sink and the inner layout are of a typical desktop drive.
import { disc, rect, plan } from './plan.js';
export const meta = {
  id: 'ssd', name: 'NVMe solid-state drive', tier: '2010s',
  caption: 'An NVMe drive of the size M.2 2280: storage without moving parts on a board as large as a stick of chewing gum.',
  source: ['https://en.wikipedia.org/wiki/M.2', 'https://hardwaretheory.net/explore/m2-ssd'],
  view: { height: .13, radius: .15, target: [0, .03, 0] },
};
export default k => {
  const { group, at, box, cyl, many, slab, assembly } = k, { flat, part } = plan(k), L = 80, W = 22, H = .8;
  const edge = [[-L / 2, -W / 2], [L / 2 - 4, -W / 2], [L / 2 - 4, -9.9], [L / 2, -9.9], [L / 2, 5.3], [L / 2 - 3.5, 5.3], [L / 2 - 3.5, 6.5], [L / 2, 6.5], [L / 2, 9.9], [L / 2 - 4, 9.9], [L / 2 - 4, W / 2], [-L / 2, W / 2], [-L / 2, 1.75], ...disc(-L / 2, 0, 1.75, 24).filter(([x]) => x > -L / 2 + .01).sort((a, b) => b[1] - a[1]), [-L / 2, -1.75]];
  const fingers = Array.from({ length: 38 }, (_, i) => -9.4 + i * .5).filter(z => z < 5 || z > 6.8);
  const board = group(flat(edge, H, { tone: .3, accent: 3 }), many(box(3, .06, .32), fingers.map(z => [L / 2 - 1.7, H, z]), { tone: .8, accent: 2, eachId: false }), many(box(9, .04, .16), Array.from({ length: 9 }, (_, i) => [30, H, -6 + i * 1.1]), { tone: .55, accent: 3, eachId: false }));
  const chip = (w, d, h, t = .12) => group(slab(w, h, d, .4, { tone: t }), at(cyl(.5, .5, .04, { tone: .5 }, 14), -w / 2 + 1.4, h, -d / 2 + 1.4), many(box(w * .5, .03, .5), [0, 1, 2].map(i => [0, h, (i - 1) * 1.5, 0, i === 1 ? .7 : 1, 1, 1]), { tone: .75, eachId: false }));
  const sink = group(box(76, 1.2, 21, { tone: .75 }), many(box(76, 5, .9), Array.from({ length: 8 }, (_, i) => [0, 1.2, (i - 3.5) * 2.8]), { tone: .8 }));
  const power = group(many(box(3.4, 1.4, 3.4), [[0, 0, -5], [0, 0, 0]], { tone: .35 }), many(cyl(1, 1, .1, {}, 16), [[0, 1.4, -5], [0, 1.4, 0]], { tone: .7 }), box(0.01, .01, .01, { tone: .3 }), at(box(3, .9, 3, { tone: .1 }), 0, 0, 5), many(box(1.6, .8, .8), [[-3.2, 0, -7], [-3.2, 0, -4], [-3.2, 0, -1], [-3.2, 0, 2], [-3.2, 0, 5], [-3.2, 0, 8]], { tone: .85, accent: 2 }));
  const socket = group(box(7, 1.6, 26, { tone: .15 }), at(box(3.4, 3, 26, { tone: .15 }), 1.8, 1.6, 0), at(box(3.6, .6, 26, { tone: .2 }), -1.7, 1.6, 0)), screw = group(cyl(.95, .95, 3.4, { tone: .6 }, 14), at(cyl(2.5, 2.5, .9, { tone: .9 }, 24), 0, 3.4, 0), at(box(3, .06, .6, { tone: .1 }), 0, 4.3, 0), at(box(.6, .06, 3, { tone: .1 }), 0, 4.3, 0));
  return assembly({ id: 'ssd', name: 'NVMe solid-state drive', dims: [.08, .0038, .022], parts: [
    part('Heat sink', 'Aluminum fins carry the heat of the chips into the air.', sink, [1, 4.4, 0], [0, 66, 0]),
    part('Thermal pad', 'A soft sheet that fills the gap between the chips and the metal.', flat(rect(70, 20, 1), .8, { tone: .7, accent: 2 }), [1, 3.4, 0], [0, 54, 0]),
    part('Flash memory', 'Two packages keep the data as electric charge, also without power.', group([-24, -7].map(x => at(chip(14, 18, 1.4), x, 0, 0))), [0, H, 0], [0, 36, 0]),
    part('Controller', 'A small computer that decides where each piece of data goes.', chip(12, 12, 1.2, .5), [10, H, -3.5], [0, 36, 0]),
    part('Working memory', 'A fast memory chip in which the controller keeps its map of the data.', chip(10, 6, 1), [10, H, 7], [0, 20, 0]),
    part('Power supply', 'Coils and capacitors turn the 3.3 volts of the slot into the lower voltages of the chips.', power, [23, H, 0], [0, 22, 0]),
    part('Screw', 'Holds the far end down.', screw, [-L / 2, -2.4, 0], [0, 26, 0]),
    part('Circuit board', 'Joins all chips. Gold contacts and one notch at its end fit the slot.', board, [0, 0, 0]),
    part('Slot', 'The socket on the main board of the computer.', socket, [L / 2 - .6, -1.9, 0], [22, 0, 0]),
  ] });
};
