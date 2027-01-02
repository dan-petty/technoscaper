// Ways to carry a signal, side by side. Each lane crosses the same distance. The form of a line belongs to its medium,
// and the pulses move at the real relative speed.
import { medium, MEDIA } from '../core/media.js';
import { all } from '../parts/icons-tech.js';
import { cableEnd, pole as post } from '../parts/signals.js';
import { go, MEDIUM } from '../core/doors.js';
import { lanes } from '../core/lanes.js';
import { tag } from '../core/notes.js';
const speed = c => `${+(c * 100).toFixed(c > .99 && c < 1 ? 1 : 0)}%`, L = 8, AXIS = .32, TIP = L - .95; // AXIS and TIP: where the core of a cut cable comes out
/** The pages of this scene. The first one has no name in the address. */
const GROUPS = {
  'Signals': { '': 'Ways to carry a signal', cables: 'Network cables', wireless: 'Wireless protocols', spectrum: 'Who uses which frequency', interference: 'Noise, errors and their fixes', towers: 'Radio towers and antennas' },
  'Networks': { protocols: 'Network protocols', packets: 'Packets inside packets', headers: 'Packet headers', addresses: 'Addresses over time' },
  'Making and using technology': { roots: 'What everything is built on', materials: 'Raw materials of technology', chip: 'How a chip is made', fiber: 'How a glass fiber is made and laid', battery: 'How a battery is made', screen: 'How a screen is made', power: 'How power reaches a chip', displays: 'Displays over time', senses: 'How a phone feels the world', spread: 'How fast technologies spread', play: 'How we play: from Pong to GTA VI', games: 'Games and 3D graphics', science: 'Medicine and science tools', leaving: 'Leaving the solar system', works: 'Transport, cities and factories', protest: 'Protest online', saas: 'Software as a service', standards: 'How a standard is made', web: 'The web and its files' },
  'Tech companies': { life: 'The life of a tech company', deals: 'Famous acquisitions', money: 'Who made the money' },
  'Failures, security and privacy': { failures: 'Famous failures', security: 'Famous security events', privacy: 'Who follows you', protect: 'Protect yourself', states: 'When states use the network', scams: 'Is this a scam?' },
  'Live and games': { live: 'Operations room, live', connect: 'Game: connect it', oncall: 'Game: on call' },
}, PAGES = Object.assign({}, ...Object.values(GROUPS)), LATER = ['protocols', 'packets', 'headers', 'addresses'];
function chooser(page, open) { const s = document.createElement('select'); s.id = 'signals'; s.append(...Object.entries(GROUPS).map(([label, pages]) => { const g = Object.assign(document.createElement('optgroup'), { label }); g.append(...Object.entries(pages).map(([v, t]) => new Option(t, v, v === page, v === page))); return g; })); s.onchange = () => open({ scene: 'links', arg: s.value, swap: true }); return s; }
export default {
  async build(app) {
    const { kit, eng, refresh, still, side, arg = '', open } = app, [name, ...item] = arg.split('-'), page = PAGES[name] ? name : ''; side.append(tag('signals', 'Topic'), chooser(page, open)); if (page) return (await (['failures', 'security', 'privacy', 'states'].includes(page) ? import('./failures.js') : page === 'protect' ? import('./protect.js') : page === 'live' ? import('./desk.js') : page === 'spectrum' ? import('./spectrum.js') : page === 'interference' ? import('./interference.js') : page === 'materials' ? import('./materials.js') : page === 'displays' ? import('./displays.js') : page === 'chip' ? import('./chip.js') : page === 'fiber' ? import('./fiber.js') : page === 'battery' ? import('./battery.js') : page === 'screen' ? import('./screen.js') : page === 'power' ? import('./power.js') : page === 'roots' ? import('./roots.js') : page === 'senses' ? import('./senses.js') : page === 'spread' ? import('./spread.js') : ['life', 'deals'].includes(page) ? import('./life.js') : page === 'money' ? import('./money.js') : page === 'scams' ? import('./scams.js') : page === 'standards' ? import('./standards.js') : page === 'web' ? import('./web.js') : page === 'play' ? import('./play.js') : page === 'games' ? import('./games.js') : page === 'science' ? import('./science.js') : page === 'leaving' ? import('./leaving.js') : page === 'towers' ? import('./towers.js') : page === 'works' ? import('./works.js') : page === 'protest' ? import('./protest.js') : page === 'saas' ? import('./saas.js') : page === 'connect' ? import('./connect-it.js') : page === 'oncall' ? import('./oncall.js') : LATER.includes(page) ? import('./protocols.js') : import('./signals.js'))).page(app, page, item.join('-'));
    const { T, Links, box, at, group, turn } = kit, root = new T.Group(), rows = [];
    const put = (id, x, s = 1, y = 0) => { const m = all[id](kit); m.scale.setScalar(s); return at(m, x, y, 0); };
    const cable = id => [1, -1].map(s => at(turn(cableEnd(kit, id), 0, s > 0 ? 0 : Math.PI, 0), s * (L + .9), AXIS, 0)), // the same cable, cut open at both ends
      pole = x => post(kit, x);
    const foot = (x, y) => new Links([[[x, y, 0], [x, 0, 0]]], 'guide'); // a thin upright from a satellite to its own strip
    const core = [[-TIP, AXIS, 0], [TIP, AXIS, 0]], sag = [-L, -L / 3, L / 3, L].flatMap((x, i, a) => (i ? Array.from({ length: 13 }, (_, k) => { const t = k / 12, p = a[i - 1]; return [p + (x - p) * t, 1.2 - .5 * Math.sin(t * Math.PI), .24]; }) : [])), hop = (n, y0, y1) => Array.from({ length: 2 * n + 1 }, (_, i) => [-L + L * i / n, i % 2 ? y1 : y0, 0]);
    const ways = [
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
    ], order = ['satellite-geo', 'radio-hf', 'troposcatter', 'satellite-leo', 'microwave', 'cellular', 'power', 'telegraph-wire', 'copper-pair', 'coax', 'fiber', 'hollow-fiber']; ways.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])); // the tall ones stand at the back
    const BED = 1.7, SPACE = .3; for (const [id, era, paths, things, more = []] of ways) {
      const bed = box(2 * L + 2.4, .1, BED, { cast: false }), models = things(), g = group(at(bed, 0, -.1, 0), ...models), m = MEDIA[id], { name } = m; Object.defineProperty(bed.userData, 'tone', { get: () => (eng.style?.letters ? .2 : .85) }); /* light lines need a dark bed */ g.userData = { era, enter: go(MEDIUM[id]), part: { name, note: `${m.says}${m.c ? ` Signal speed: ${speed(m.c)} of the speed of light.` : ''}` } };
      const high = Math.max(...paths.flat().map(p => p[1] + m.width * .022 /* half of the drawn width of a wave */), ...models.filter(o => !o.isLinks).map(o => new T.Box3().setFromObject(o).max.y)); g.add(medium(paths, id, { hidden: .25 }), ...more.map(([k, p]) => medium(p, k, { hidden: .25 }))); root.add(g); rows.push({ name, m, g, high, deep: BED, enter: g.userData.enter });
    }
    const l = lanes({ kit, eng, refresh, still }, rows, { L, SPACE });
    return {
      root, title: PAGES[''], caption: 'Twelve ways to carry a signal across the same distance. The pulses move at their real relative speed.', radius: 30, view: l.view, aim: l.aim, tick: l.tick,
      callouts: () => rows.map((r, i) => ({ n: i + 1, text: r.name, sub: r.m.sub || `${speed(r.m.c)} of light speed`, inline: true, row: 'lanes', enter: r.enter, at: l.label(r) })),
    };
  },
};
