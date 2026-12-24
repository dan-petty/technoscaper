// Ways to carry a signal, side by side. Each lane crosses the same distance. The form of a line belongs to its medium,
// and the pulses move at the real relative speed.
import { medium, MEDIA } from '../core/media.js';
import { all } from '../parts/icons-tech.js';
import { cableEnd, pole as post } from '../parts/signals.js';
import { go, MEDIUM } from '../core/doors.js';
const speed = c => `${+(c * 100).toFixed(c > .99 && c < 1 ? 1 : 0)}%`, L = 8, AXIS = .32, TIP = L - .95; // AXIS and TIP: where the core of a cut cable comes out
export default {
  async build({ kit, eng, refresh, still }) {
    const { T, Links, box, at, group, turn } = kit, root = new T.Group(), rows = [];
    const put = (id, x, s = 1, y = 0) => { const m = all[id](kit); m.scale.setScalar(s); return at(m, x, y, 0); };
    const cable = id => [1, -1].map(s => at(turn(cableEnd(kit, id), 0, s > 0 ? 0 : Math.PI, 0), s * (L + .9), AXIS, 0)), // the same cable, cut open at both ends
      pole = x => post(kit, x);
    const foot = (x, y) => new Links([[[x, y, 0], [x, 0, 0]]], 'guide'); // a thin upright from a satellite to its own strip
    const core = [[-TIP, AXIS, 0], [TIP, AXIS, 0]], sag = [-L, -L / 3, L / 3, L].flatMap((x, i, a) => (i ? Array.from({ length: 13 }, (_, k) => { const t = k / 12, p = a[i - 1]; return [p + (x - p) * t, 1.2 - .5 * Math.sin(t * Math.PI), .24]; }) : [])), hop = (n, y0, y1) => Array.from({ length: 2 * n + 1 }, (_, i) => [-L + L * i / n, i % 2 ? y1 : y0, 0]);
    const lanes = [
      ['telegraph-wire', 1, [sag], () => [pole(-L), pole(-L / 3), pole(L / 3), pole(L)]],
      ['radio-hf', 2, [hop(3, .9, 2.3)], () => [put('mast', -L, 1), put('mast', L, 1)]],
      ['coax', 2, [core], () => [...cable('coax')]],
      ['microwave', 3, [[[-L, 1.5, 0], [-L / 3, 1.5, 0]], [[-L / 3, 1.5, 0], [L / 3, 1.5, 0]], [[L / 3, 1.5, 0], [L, 1.5, 0]]], () => [-L, -L / 3, L / 3, L].map(x => put('mast', x, 1.5))],
      ['troposcatter', 3, [[[-L, .7, 0], [0, 2.1, 0]], [[0, 2.1, 0], [L, .7, 0]]], () => [put('dish', -L, 1.3), put('dish', L, 1.3)]],
      ['satellite-geo', 3, [[[-L, .7, 0], [0, 7.4, 0]], [[0, 7.4, 0], [L, .7, 0]]], () => [put('dish', -L, 1.1), put('dish', L, 1.1), put('satellite', 0, 1.6, 6.9), foot(0, 6.9)]],
      ['copper-pair', 4, [core], () => [...cable('copper-pair')]],
      ['fiber', 4, [core], () => [...cable('fiber')]],
      ['cellular', 5, [[[-L, .8, 0], [-L * .55, 1.7, 0]], [[L * .55, 1.7, 0], [L, .8, 0]]], () => [put('phone', -L, 1), put('mast', -L * .55, 1.7), put('mast', L * .55, 1.7), put('phone', L, 1)], [['fiber', [[[-L * .5, .14, 0], [L * .5, .14, 0]]]]]],
      ['satellite-leo', 7, [[[-L, .6, 0], [-L * .6, 2, 0]], [[L * .6, 2, 0], [L, .6, 0]]], () => [put('dish', -L, .9), put('dish', L, .9), ...[-.6, 0, .6].flatMap(k => [put('satellite', L * k, 1.1, 1.7), foot(L * k, 1.7)])], [['laser-link', [[[-L * .6, 2.15, 0], [0, 2.15, 0]], [[0, 2.15, 0], [L * .6, 2.15, 0]]]]]],
      ['hollow-fiber', 7, [core], () => [...cable('hollow-fiber')]],
      ['power', 1, [[[-L, 1.35, 0], [L, 1.35, 0]]], () => [put('mast', -L, 1.3), put('mast', 0, 1.3), put('mast', L, 1.3)]],
    ], order = ['satellite-geo', 'radio-hf', 'troposcatter', 'satellite-leo', 'microwave', 'cellular', 'power', 'telegraph-wire', 'copper-pair', 'coax', 'fiber', 'hollow-fiber']; lanes.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])); // the tall ones stand at the back
    const BED = 1.7, SPACE = .3, STEEP = Math.tan(Math.PI / 3) * Math.SQRT1_2 /* the steepest view of all styles */, high = []; for (const [id, era, paths, things, more = []] of lanes) {
      const bed = box(2 * L + 2.4, .1, BED, { cast: false }), models = things(), g = group(at(bed, 0, -.1, 0), ...models), m = MEDIA[id], { name } = m; Object.defineProperty(bed.userData, 'tone', { get: () => (eng.style?.letters ? .2 : .85) }); /* light lines need a dark bed */ g.userData = { era, enter: go(MEDIUM[id]), part: { name, note: `${m.says}${m.c ? ` Signal speed: ${speed(m.c)} of the speed of light.` : ''}` } };
      high.push(Math.max(...paths.flat().map(p => p[1] + m.width * .022 /* half of the drawn width of a wave */), ...models.filter(o => !o.isLinks).map(o => new T.Box3().setFromObject(o).max.y))); g.add(medium(paths, id, { hidden: .25 }), ...more.map(([k, p]) => medium(p, k, { hidden: .25 }))); root.add(g); rows.push({ name, m, g, enter: g.userData.enter });
    }
    // A thing of height h covers the ground behind it as far as h, and in the steepest view as far as 1.22 h. So each lane stands clear of the lane in front of it.
    let z = 0; rows.forEach((r, i) => { r.z = z += i ? Math.max(BED + SPACE, high[i] * STEEP + BED / 2 + SPACE) : 0; }); const deep = z; for (const r of rows) r.z -= deep / 2;
    // Seen from behind, the lanes change places, so that the tall ones are at the back again.
    let side = 1, now = 1; const stand = () => { for (const r of rows) r.g.position.z = r.z * now; }; stand();
    root.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.cast = false; }); // a shadow on the next lane looks like a mark on it
    const ISO = Math.acos(1 / Math.sqrt(3)), V = (x, y, z) => new T.Vector3(x, y, z), wide = eng.w > 620, whole = az => { const back = Math.cos(az) < -1e-3 ? -1 : 1, f = kit.framing(rows.map((r, i) => new T.Box3(V(-L - 1.2, -.1, r.z * back - BED / 2), V(L + 1.2, high[i], r.z * back + BED / 2))), az, ISO, [wide ? 0 : 1.4, .6, .6]), left = wide ? 2.3 : 0; f.target[0] -= Math.cos(az) * left; f.target[2] += Math.sin(az) * left; f.aspect += 2 * left / f.height; return f; } /* room for the labels on the left */, v = whole(Math.PI / 4);
    return {
      root, title: 'Signals', caption: 'Twelve ways to carry a signal across the same distance. The pulses move at their real relative speed.', radius: 30, view: { target: v.target, height: v.height, aspect: v.aspect }, aim: az => whole(az).target,
      tick(dt) { const s = Math.cos(eng.ctl.getAzimuthalAngle()) < -1e-3 ? -1 : 1; if (s !== side) side = s; if (now === side) return; now = still || !dt ? side : Math.abs(side - now) < .02 ? side : now + (side - now) * Math.min(1, dt * 9); stand(); eng.touch(); if (now === side) refresh(); },
      callouts: () => rows.map((r, i) => ({ n: i + 1, text: r.name, sub: r.m.sub || `${speed(r.m.c)} of light speed`, inline: true, row: 'lanes', enter: r.enter, at: () => V(-side * (L + 1.1), 0, r.g.position.z) })),
    };
  },
};
