// The Atlantic telegraph cable of 1865, cut back in steps. Wire sizes and counts are those of W. H. Russell's book of 1865. The whole cable is about 28 mm wide; the core and the padding fill the space that is left.
import { layers } from './cable.js';
export const meta = {
  id: 'oldcable', name: 'Atlantic telegraph cable', tier: '1860s',
  caption: 'The Atlantic cable of 1865: one copper line in natural gum and iron, laid from the steamship Great Eastern.',
  source: ['https://www.gutenberg.org/ebooks/40948'],
  view: { height: .2, radius: .28, target: [.07, 0, .05] },
};
export default k => {
  const { group, assembly } = k, { W, P, layer } = layers(k);
  return assembly({ id: 'oldcable', name: 'Atlantic telegraph cable', dims: [.25, .028, .028], parts: [
    layer('Manila yarn', 'Rope fiber soaked in tar is wound around each of the ten iron wires.', group(P(9.4, 7.7, 0, 66, { tone: .1 }), W(10.92, 3.36, 10, 260, 0, 66, { tone: .5 }, { sides: 14 }), W(14.1, .22, 60, 26, 0, 66, { tone: .15 }, { hand: 1, seg: 60, sides: 5 })), 0, 66),
    layer('Iron wires', 'Ten strong wires, 2.4 millimeters thick, carry the weight of the cable in deep water.', W(10.92, 1.2, 10, 260, 56, 100, { tone: .8 }), 56, 100),
    layer('Jute padding', 'A soft bed of fiber between the iron wires and the core.', group(P(6.9, 5.95, 90, 124, { tone: .3 }), W(6.9, .55, 38, 90, 90, 124, { tone: .75 }, { hand: 1, seg: 18 })), 90, 124),
    layer('Gutta-percha', 'Four coats of a natural gum keep the current in and the sea out.', P(5.9, 2.2, 114, 160, { tone: .3 }), 114, 160),
    layer('Chatterton compound', 'A sticky mix of gum and tar that fills the gaps between the copper wires.', P(2.15, 1.85, 150, 176, { tone: .1, accent: 1 }, 32), 150, 176),
    layer('Copper strand', 'Six copper wires turn around a seventh one and carry the signal.', W(1.23, .61, 6, 40, 166, 206, { tone: .6, accent: 2 }, { seg: 30 }), 166, 206),
    layer('Center wire', 'The seventh copper wire, as thick as the other six.', group(W(0, .61, 1, 40, 196, 240, { tone: .7, accent: 2 })), 196, 240),
  ] });
};
