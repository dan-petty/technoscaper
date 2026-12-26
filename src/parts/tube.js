// A double triode in a glass bulb, in millimeters: the ECC83, 22 mm wide and 56 mm high with its pins. The two systems stand side by side along x.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'tube', name: 'Vacuum tube', tier: '1940s',
  caption: 'A double triode, the ECC83: two amplifiers in one glass bulb without air. The bulb is cut open here.',
  source: ['https://shop.ehx.com/catalog/tubes-specs/12AX7-ECC83%20Mullard.pdf', 'https://www.r-type.org/exhib/abn0007.htm'],
  view: { height: .205, radius: .26, target: [0, .1, 0] },
};
export default k => {
  const { KIND, group, at, turn, cyl, washer, revolve, many, tube, helix, bar, assembly } = k, { flat, part } = plan(k), P = Math.PI, X = 4.1, two = f => [-X, X].map(x => at(f(), x, 0, 0));
  const pins = Array.from({ length: 9 }, (_, i) => { const a = (i + 1) * P / 5; return [Math.cos(a) * 5.95, Math.sin(a) * 5.95]; });
  const holes = [-X, X].flatMap(x => [disc(x, 0, .75, 12), disc(x, 2.2, .45, 8), disc(x, -2.2, .45, 8)]);
  const mica = () => group(flat([...arc(0, 0, 9.6, -.5, .5, 8), ...arc(0, 0, 9.6, P / 2 - .35, P / 2 + .35, 6), ...arc(0, 0, 9.6, P - .5, P + .5, 8), ...arc(0, 0, 9.6, 1.5 * P - .35, 1.5 * P + .35, 6)], .5, { tone: .9 }, holes));
  const bulb = group(revolve([[10.2, 0], [11, 0], [11, 38], [10.4, 42], [8, 45.4], [3.4, 47], [1.4, 49], [0, 50], [0, 48.6], [2.8, 46], [7.4, 44.4], [9.6, 41.4], [10.2, 38]], { open: P * .95, crease: .6 }, { tone: .95 }, 72), revolve([[7.5, 44.05], [9.35, 41.2], [9.5, 41.3], [7.6, 44.2]], { open: P * .95 }, { tone: .3 }, 72));
  const base = group(at(cyl(10.2, 10.2, 2.2, { tone: .92 }), 0, 0, 0), at(cyl(2.2, 1.2, 1.6, { tone: .85 }, 20), 0, 2.2, 0), many(cyl(.5, .5, 7, {}, 12), pins.map(([x, z]) => [x, -7, z]), { tone: .55 }), pins.map(([x, z], i) => bar([x, 2.2, z], [x * (i % 2 ? .8 : .6), 6.5, z * .75], .22, { tone: .4 })));
  const heater = group(two(() => group(tube([[-.28, -1.5, 0], [-.28, 20, 0], [0, 21, 0], [.28, 20, 0], [.28, -1.5, 0]], .16, { kind: KIND.signal, tone: .5 }, 40, 6), tube([[0, -1.5, -.28], [0, 19, -.28], [0, 20, 0], [0, 19, .28], [0, -1.5, .28]], .16, { kind: KIND.signal, tone: .5 }, 40, 6))));
  const cathode = group(two(() => group(washer(.65, .5, 22, { tone: .5 }, 20), at(washer(.85, .6, 14, { tone: .98 }, 20), 0, 4, 0), at(revolve([[.65, 0], [1.1, 0], [1.1, .5], [.65, .5]], {}, { tone: .4 }, 20), 0, 1.6, 0))));
  const grid = group(two(() => group([-2.2, 2.2].map(z => at(cyl(.32, .32, 21, { tone: .6, accent: 1 }, 10), 0, 0, z)), [at(turn(helix(1, .8, 20, .1, { tone: .85, accent: 1 }), 0, 0, 0), 0, 2.4, 0)].map(o => { o.scale.set(1.35, 1, 2.15); return o; }))));
  const plate = group(two(() => { const out = rect(5.6, 8.6, 1.6), inn = rect(5, 8, 1.4); return group(flat(out, 15.5, { tone: .35 }, [inn]), [-1, 1].map(s => at(k.box(.4, 15.5, 2.6, { tone: .3 }), 0, 0, s * 5.5)), at(flat(rect(6, 9, 1.7), .8, { tone: .45 }, [inn]), 0, 7.3, 0)); }));
  const getter = group(at(revolve([[2.4, 0], [3.4, 0], [3.4, .9], [2.4, .9]], {}, { tone: .75 }, 36), 0, 5, 0), at(washer(3.05, 2.75, .12, { tone: .1 }, 36), 0, 5.85, 0), bar([-X, 0, -2.4], [-2.9, 5.2, 0], .25, { tone: .4 }));
  return assembly({ id: 'tube', name: 'Vacuum tube', dims: [.0225, .0565, .0225], parts: [
    part('Glass bulb', 'Keeps the air out, so that electrons can fly from part to part. Drawn cut open.', bulb, [0, 2.2, 0], [0, 150, 0]),
    part('Getter', 'A small metal ring that held barium. The silver spot on the glass came from it.', getter, [0, 31, 0], [0, 127, 0]),
    part('Upper spacer', 'A thin sheet of mica that holds the top of every part at its exact place.', mica(), [0, 30, 0], [0, 115, 0]),
    part('Plate', 'Two gray boxes, one for each amplifier. The electrons end their flight here.', plate, [0, 11.5, 0], [0, 107, 0]),
    part('Grid', 'A fine coil of wire around the cathode. Its small voltage controls the large current.', grid, [0, 8.6, 0], [0, 82, 0]),
    part('Cathode', 'A nickel sleeve with a white coating that gives off electrons when it is hot.', cathode, [0, 8.2, 0], [0, 53, 0]),
    part('Heater', 'A thin wire inside the sleeve that glows and heats it.', heater, [0, 9, 0], [0, 24, 0]),
    part('Lower spacer', 'The second sheet of mica closes the frame of parts from below.', mica(), [0, 7.6, 0], [0, 10, 0]),
    part('Base and pins', 'Nine wires go through the glass and end as pins that fit in a socket.', base, [0, 0, 0]),
  ] });
};
