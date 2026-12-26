// An LTO tape cartridge, in millimeters: 102 x 105.4 x 21.5, with the reel, the leader pin and the brake of standard ECMA-319. The door is on the +x side, near the front.
import { disc, rect, plan } from './plan.js';
export const meta = {
  id: 'tape', name: 'LTO tape cartridge', tier: '2000s',
  caption: 'An LTO tape cartridge: one reel of tape for backups and archives, with a chip that a robot can read by radio.',
  source: ['https://ecma-international.org/wp-content/uploads/ECMA-319_1st_edition_june_2001.pdf', 'https://en.wikipedia.org/wiki/Linear_Tape-Open'],
  view: { height: .3, radius: .34, target: [0, .08, 0] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, revolve, many, helix, tube, assembly } = k, { flat, part } = plan(k), P = Math.PI, W = 105.4, D = 102, door = [W / 2, 30];
  const wall = h => flat(rect(W, D, 4), h, { tone: .4 }, [rect(W - 4, D - 4, 3)]), gap = o => o;
  const top = group(at(flat(rect(W, D, 4), 1.6, { tone: .42 }), 0, 8, 0), wall(8), at(flat(rect(74, 60, 2, -6, 0), .3, { tone: .55 }), 0, 9.6, 0), at(flat(rect(78, 14, 1, -6, 40), .25, { tone: .97 }), 0, 9.6, 0), many(box(1, .1, 8), Array.from({ length: 22 }, (_, i) => [-38 + i * 2.9 + (i % 3) * .5, 9.85, 40, 0, i % 4 ? .7 : 1.5, 1, 1]), { tone: .05, eachId: false }), many(box(30, .6, 1.4), [0, 1, 2, 3].map(i => [-6, 9.9, -38 - i * 3]), { tone: .25, eachId: false }));
  const bottom = group(flat(rect(W, D, 4), 1.6, { tone: .42 }, [disc(0, 0, 18, 48)]), at(wall(8.4), 0, 1.6, 0), many(cyl(2, 2, 7, {}, 14), [[-46, 1.6, -44], [46, 1.6, -44], [-46, 1.6, 44], [38, 1.6, 45]], { tone: .55 }));
  const TAPE = 43; // the outer radius of the wound tape: a full reel of the first generation is 295 mm around
  const pack = group(washer(TAPE, 22, 12.6, { tone: .12 }, 96), many(washer(1, .994, .05, {}, 96).geometry, [26, 30, 34, 38, 41].map(r => [0, 12.6, 0, 0, r, 1, r]), { tone: .4, eachId: false }));
  const flange = (h, hint, holes = []) => flat(disc(0, 0, 48.4, 96), h, hint, holes);
  const reel = group(flange(1.4, { tone: .9 }, [disc(0, 0, 15, 40)]), at(washer(22, 20, 13, { tone: .95 }, 64), 0, 1.4, 0), at(washer(15, 4.5, 1, { tone: .55 }, 48), 0, -.6, 0), many(box(2.6, 1.4, 1), Array.from({ length: 60 }, (_, i) => { const a = i * P / 30; return [Math.cos(a) * 18.6, -1.4, Math.sin(a) * 18.6, -a]; }), { tone: .7, eachId: false }));
  const pin = group(cyl(1.6, 1.6, 2.4, { tone: .95 }, 18), at(cyl(.8, .8, 14.6, { tone: .9 }, 14), 0, 2.4, 0), at(cyl(1.6, 1.6, 2.4, { tone: .95 }, 18), 0, 17, 0), at(box(.35, 12.65, 9, { tone: .12 }), 0, 3.4, -5));
  const brake = group(washer(17, 13, 1.6, { tone: .8, accent: 1 }, 48), at(cyl(13, 13, .9, { tone: .75, accent: 1 }, 48), 0, 0, 0), many(box(3, 2.2, 1), Array.from({ length: 18 }, (_, i) => { const a = i * P / 9; return [Math.cos(a) * 15.4, -2, Math.sin(a) * 15.4, -a]; }), { tone: .6, accent: 1, eachId: false }), at(helix(6.5, 1.5, 5, .45, { tone: .5 }), 0, 1.6, 0));
  const chip = turn(group(flat(rect(18, 13, 1), .5, { tone: .4, accent: 3 }), at(flat(rect(15, 10, 1), .1, { tone: .85, accent: 2 }, [rect(12.4, 7.4, .8)]), 0, .5, 0), at(box(4, .9, 4, { tone: .1 }), 0, .5, 0)), P / 4, 0, 0);
  const gate = group(box(1.4, 14.5, 18, { tone: .7 }), at(box(1, 1.6, 26, { tone: .6 }), 0, 14.5, 4)), lock = group(box(9, 6, 3.4, { tone: .9, accent: 1 }), at(box(2.4, 2.4, 1, { tone: .3 }), 0, 1.8, 1.7));
  return assembly({ id: 'tape', name: 'LTO tape cartridge', dims: [W / 1000, .0215, .102], parts: [
    part('Upper shell', 'Hard plastic with a flat field for the bar code that the robot reads.', top, [0, 10, 0], [0, 175, 0]),
    part('Reel brake', 'A toothed ring on a spring that locks the reel while the cartridge is out of the drive.', brake, [0, 5.5, 0], [0, 140, 0], [88, 0, 0]),
    part('Upper flange', 'The top edge of the reel. It keeps the tape in line.', flange(1.2, { tone: .88 }, [disc(0, 0, 20, 48)]), [0, 16.4, 0], [0, 125, 0]),
    part('Tape', 'A plastic ribbon half an inch wide with a magnetic coat, up to about a kilometer long.', pack, [0, 3.7, 0], [0, 104, 0]),
    part('Reel', 'The tape is wound on this hub. The drive turns it by a ring of teeth on its underside.', reel, [0, 2.3, 0], [0, 68, 0]),
    part('Leader pin', 'A small bar at the end of the tape. The drive takes it and pulls the tape out.', pin, [door[0] - 5, 1.6, 36], [0, 42, 0]),
    part('Memory chip', 'A radio chip with the history of the tape. A reader gets it without opening the cartridge.', chip, [-41, 8, -41], [0, 46, 0], [0, 0, 88]),
    part('Write-protect switch', 'A slide on the back. It tells the drive not to write.', lock, [-30, 2, 47.5], [0, 22, 0]),
    part('Door', 'A sliding door on a spring. It opens only in the drive.', gate, [door[0] - .8, 2.6, door[1]], [34, 0, 0]),
    part('Lower shell', 'Has a round window in its middle, where the drive reaches the reel.', bottom, [0, 0, 0]),
  ] });
};
