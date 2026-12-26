// A desktop processor in its socket, in millimeters. The package has the size of Intel's LGA 1700, 45 x 37.5. The sizes of the chip and the lid are typical and not those of one product.
import { rect, plan } from './plan.js';
export const meta = {
  id: 'processor', name: 'Processor package', tier: '2020s',
  caption: 'A desktop processor: a chip as large as a fingernail under a metal lid, on a board with more than a thousand contacts.',
  source: ['https://en.wikipedia.org/wiki/LGA_1700', 'https://hardwaretheory.net/explore/cpu-socket', 'https://en.wikipedia.org/wiki/Flip_chip'],
  view: { height: .13, radius: .15, target: [0, .035, 0] },
};
export default k => {
  const { group, at, box, many, cyl, assembly } = k, { flat, part } = plan(k), W = 45, D = 37.5, die = [21, 11], keep = (x, z) => !(Math.abs(x) < 7.5 && Math.abs(z) < 5.5);
  const grid = (g, w, d) => { const o = []; for (let x = -w / 2 + g; x < w / 2 - g / 2; x += g) for (let z = -d / 2 + g; z < d / 2 - g / 2; z += g) if (keep(x, z)) o.push([x, 0, z]); return o; };
  const lid = group(at(flat(rect(38, 30, 2), 2.2, { tone: .88 }), 0, 1, 0), flat(rect(41, 33.5, 2), 1, { tone: .82 }, [rect(33, 25, 1.5)]), many(box(16, .06, .8), [[-6, 3.2, -6], [-8, 3.2, -3.5], [-4, 3.2, -1]], { tone: .3, eachId: false }), at(flat(rect(5, 5, .2), .06, { tone: .4 }), 12, 3.2, 8));
  const cores = [...Array.from({ length: 8 }, (_, i) => [(i % 4 - 1.5) * 4 - 1.6, 0, i < 4 ? -3 : 3])];
  const chip = group(box(die[0], .8, die[1], { tone: .3, accent: 1 }), many(box(3.4, .06, 3.6), cores.map(([x, , z]) => [x, .8, z]), { tone: .75, accent: 1 }), at(box(3, .06, 9.6, { tone: .5, accent: 2 }), 8.6, .8, 0));
  const board = group(flat([...rect(W, D, 1)], 1.1, { tone: .35, accent: 3 }), at(flat([[-W / 2 + 1, -D / 2 + 1], [-W / 2 + 3, -D / 2 + 1], [-W / 2 + 1, -D / 2 + 3]], .05, { tone: .8, accent: 2 }), 0, 1.1, 0));
  const pads = grid(1.05, W - 3, D - 3), caps = [...Array.from({ length: 10 }, (_, i) => [-14 + i * 3.1, 0, 9.4]), ...Array.from({ length: 10 }, (_, i) => [-14 + i * 3.1, 0, -9.4])];
  const socket = group(flat(rect(56, 50, 2), 1.6, { tone: .15 }), at(flat(rect(56, 50, 2), 2.4, { tone: .22 }, [rect(W + .8, D + .8, 1)]), 0, 1.6, 0), many(box(.42, .9, .42), pads.map(([x, , z]) => [x, 1.6, z, .5]), { tone: .75, accent: 2, eachId: false }));
  return assembly({ id: 'processor', name: 'Processor package', dims: [.045, .0044, .0375], parts: [
    part('Heat spreader', 'A nickel-plated copper lid that protects the chip and spreads its heat.', lid, [0, 1.9, 0], [0, 90, 0]),
    part('Thermal layer', 'A thin layer of soft metal between the chip and the lid.', flat(rect(die[0], die[1], .4), .3, { tone: .95 }), [0, 2.55, 0], [0, 59, 0]),
    part('Silicon chip', 'The processor itself, with billions of transistors on its lower side.', chip, [0, 1.7, 0], [0, 45, 0]),
    part('Solder bumps', 'Tiny balls of solder carry power and signals between the chip and the board.', many(cyl(.26, .26, .4, {}, 8), grid(1, die[0], die[1]).concat(Array.from({ length: 70 }, (_, i) => [(i % 14 - 6.5) * 1, 0, (Math.floor(i / 14) - 2) * 1])), { tone: .85, accent: 2, eachId: false }), [0, 1.2, 0], [0, 33, 0]),
    part('Capacitors', 'Small stores of charge close to the chip.', many(box(1.6, .7, .9), caps, { tone: .85, accent: 2 }), [0, 1.1, 0], [0, 22, 0]),
    part('Package board', 'Spreads the fine contacts of the chip out to the wide grid of the socket.', board, [0, 0, 0], [0, 10, 0]),
    part('Contact pads', 'Flat gold fields on the underside. The springs of the socket press on them.', many(box(.7, .1, .7), pads, { tone: .8, accent: 2, eachId: false }), [0, -.1, 0]),
    part('Socket', 'One spring for each contact, and a frame that keeps the processor in its place.', socket, [0, -2.7, 0], [0, -20, 0]),
  ] });
};
