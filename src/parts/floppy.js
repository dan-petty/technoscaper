// A 3.5 inch floppy disk, in millimeters: 90 x 94 x 3.3. The edge that goes into the drive looks to +z.
import { disc, rect, arc, plan } from './plan.js';
export const meta = {
  id: 'floppy', name: 'Floppy disk', tier: '1990s',
  caption: 'A 3.5-inch floppy disk for 1.44 megabytes: a soft magnetic disk between two hard shells.',
  source: ['https://www.madehow.com/Volume-1/Floppy-Disk.html', 'https://en.wikipedia.org/wiki/Floppy_disk'],
  view: { height: .22, radius: .26, target: [0, .05, 0] },
};
export default k => {
  const { group, at, turn, box, cyl, many, washer, tube, assembly } = k, { flat, part } = plan(k), P = Math.PI, W = 90, D = 94, Z = 6 /* the middle of the disk */, slot = rect(10, 24, 1, 2, 34);
  const outline = [[-W / 2, -D / 2 + 1], [-W / 2 + 1, -D / 2], [W / 2 - 1, -D / 2], [W / 2, -D / 2 + 1], [W / 2, D / 2 - 5], [W / 2 - 5, D / 2], [-W / 2 + 1, D / 2], [-W / 2, D / 2 - 1]], tab = [40, -41], hd = [-40, -41];
  const shell = (top) => group(flat(outline, 1, { tone: .3 }, [slot, rect(3.6, 4.6, .4, ...tab), rect(3.6, 4.6, .4, ...hd), ...(top ? [] : [disc(0, Z, 14)])]), at(flat(outline, .65, { tone: .3 }, [outline.map(([x, z]) => [x * .966, z * .966])]), 0, top ? -.65 : 1, 0));
  const lid = group(shell(true), at(flat(rect(70, 52, 1, 0, -16), .15, { tone: .98 }), 0, 1, 0), at(flat(rect(70, 9, .5, 0, 5.5), .1, { tone: .6, accent: 1 }), 0, 1.15, 0), many(box(56, .1, .5), [-10, -17, -24, -31].map(z => [0, 1.15, z]), { tone: .5, eachId: false }), many(box(5, .2, 1.2), [0, 1, 2].map(i => [-38, 1, 28 + i * 3]), { tone: .1, eachId: false }));
  const liner = () => flat([...arc(0, Z - 0, 40, .5 * P + .28, 2.5 * P - .28, 60), [9, 20], [-7, 20]], .25, { tone: .9 }, [disc(0, Z, 15)]);
  const sheet = group(flat(disc(0, 0, 42.9, 96), .12, { tone: .18 }, [disc(0, 0, 12.4, 40)]), at(washer(38.5, 38.2, .05, { tone: .5 }, 96), 0, .12, 0), at(washer(24, 23.7, .05, { tone: .5 }, 96), 0, .12, 0));
  const hub = group(flat(disc(0, 0, 14.4, 48), .3, { tone: .95 }, [rect(4, 4, .3), rect(4, 8, 1, 10, 0)]), at(washer(11.4, 9.8, .5, { tone: .85 }, 48), 0, .3, 0));
  const shutter = group([[0, .25], [3.1, .25]].map(([y, h]) => at(flat(rect(29, 31, .5), h, { tone: .93 }, [rect(9.6, 23, 1, -5.6, -1.5)]), 0, y, 0)), at(box(29, 3.35, .3, { tone: .85 }), 0, 0, 15.6));
  const spring = tube([[-9, 0, 3], [-3, 0, 1], ...Array.from({ length: 13 }, (_, i) => [-2.6 * Math.cos(i * P / 6) + 0, .2 * (i / 12), 2.6 * Math.sin(i * P / 6)]), [3, 0, 1], [9, 0, 3]], .22, { tone: .6 }, 90, 6);
  return assembly({ id: 'floppy', name: 'Floppy disk', dims: [.09, .0033, .094], parts: [
    part('Shutter', 'A sliding metal cover that opens only inside the drive.', shutter, [-6, -.05, 31.5], [0, 0, 44]),
    part('Upper shell', 'Hard plastic with room for a label.', lid, [0, 2.3, 0], [0, 102, 0]),
    part('Shutter spring', 'Pushes the shutter shut again when the disk comes out.', spring, [27, 1.6, 38], [0, 88, 0]),
    part('Upper liner', 'A soft fabric that touches the turning disk.', liner(), [0, 2, 0], [0, 80, 0]),
    part('Magnetic disk', 'A thin plastic film with a magnetic coat on both sides. It holds the data in 80 rings on each side.', sheet, [0, 1.75, Z], [0, 59, 0]),
    part('Metal hub', 'The drive holds the disk here and turns it.', hub, [0, 1.25, Z], [0, 41, 0], [74, 0, 0]),
    part('Lower liner', 'The second sheet of fabric, for the other side of the disk.', liner(), [0, 1.05, 0], [0, 24, 0]),
    part('Write-protect tab', 'A small slide. When the hole is open, the drive does not write.', group(box(4.6, 1.4, 6.2, { tone: .9 }), at(box(3.4, .4, 1.2, { tone: .3 }), 0, 1.4, 0)), [tab[0], 1, tab[1] + 4], [0, 12, 0], [20, 0, 0]),
    part('Lower shell', 'Has a round opening for the hub and a slot for the heads.', shell(false), [0, 0, 0]),
  ] });
};
