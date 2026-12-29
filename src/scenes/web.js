// The web and its files. Three drawings: formats and languages on terraces, the browser wars as ribbons on a ruler of years, and file sharing from Napster to Spotify on terraces.
import { tools, list, frame, terraces } from './protocols.js';
import { beside, section, floor } from './life.js';
import { line as graph, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Formats and languages', wars: 'Browser wars', sharing: 'Napster and file sharing' }, HOME = { Google: 'alphabet', Microsoft: 'microsoft', Apple: 'apple' };
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('web'), library(app.data).catch(() => new Map())]), [name, ...rest] = first.split('-'), view = VIEWS[name] ? name : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `web-${pick.value}` : 'web', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  if (view === 'wars') return { title: `${file.title}: browser wars`, credits: credits(file.refs), callouts: () => [], radius: 24, ...wars(app, file, lib) };
  const said = { bright: d => !!d.use, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null), trend: 'On this page, by decade', body: (d, { line, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref, ...(d.more == null ? [] : [d.more])), list('facts', line('li', ['What it shows', d.lesson])), ...about(d.tech)] };
  if (view) return terraces(app, { ...file, ...file.sharing }, lib, rest.join('-'), { ...said, id: 'web-sharing', title: `${file.title}: file sharing`, caption: 'From Napster to Spotify: how people shared files, what the courts said, and what came after. The color marks programs and shops.', early: 1990, spans: [[1990, '1999 and 2000'], [2001, '2001 to 2005'], [2006, 'since 2006']], over: 3, trend: 'On this page, by decade', intro: 'In 1999, a student program changed what people expect to pay for music. The makers of the first networks lost in court. But their methods live on.',
    extra: ({ door }) => [door('Who knows where the file is?', 'diagram', 'how-share'), door('Formats and languages', 'links', 'web'), door('Browser wars', 'links', 'web-wars')] });
  return terraces(app, { ...file, ...file.formats }, lib, first, { ...said, id: 'web', title: file.title, caption: `${file.formats.items.length} formats and languages behind web pages and mail. Time runs to the right. The color marks the ones that are still in wide use.`, early: 1980, spans: [[1980, '1987 to 1994'], [1995, '1995 to 1999'], [2000, 'since 2000']], over: 3, intro: 'A web page is a pile of files: text, looks, pictures and programs. Each kind has a story, and patents, jokes and rivals have a part in it.',
    extra: ({ door }) => [door('Browser wars', 'links', 'web-wars'), door('Napster and file sharing', 'links', 'web-sharing'), door('How a standard is made', 'links', 'standards')] });
}

/** One ribbon for each browser: the height is its share of the visits. The ribbons break where the source of the numbers changes. In front, the events lie on the same years. */
function wars(app, file, lib) {
  const { kit, eng } = app, { T, box, at, group, extrude, cyl } = kit, war = file.wars, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), signs = [], nodes = [], phone = eng.w <= 620, FROM = 1994, TO = 2026, K = .4, W = (TO - FROM) * K, H = 2.4, D = .95, ROW = .82, X = y => (y - FROM) * K - W / 2, { line, door, about } = tools(app, lib, file);
  const top = b => b.runs.flat().reduce((a, c) => (c[1] > a[1] ? c : a)), last = b => b.runs.at(-1).at(-1), led = b => top(b)[1] > 50, deep = war.items.length * D, back = -deep / 2, front = deep / 2, wide = 2.5, rows = [];
  const right = W / 2 + wide, strip = 4 * ROW + .3; root.add(at(box(right + W / 2 + .3, .1, deep + .2, { tone: .9, cast: false }), (right - W / 2 - .3) / 2, -.1, 0), at(box(W + .6, H + .05, .05, { tone: .97, cast: false }), 0, 0, back - .1), ...[.5, 1].map(v => at(box(W + .6, .025, .02, { tone: .3, cast: false }), 0, H * v - .012, back - .06)));
  for (const y of [1999, 2008.5]) root.add(at(box(.03, .012, deep + .2, { tone: .35, cast: false }), X(y), 0, 0)); // here the source changes
  war.items.forEach((b, i) => {
    const z = back + (i + .5) * D, bright = led(b), g = group(...b.runs.map(r => at(extrude([[X(r[0][0]), 0], ...r.map(([y, v]) => [X(y), Math.max(.02, v / 100 * H)]), [X(r.at(-1)[0]), 0]], .32, { tone: bright ? .58 : .8, accent: bright ? 1 : 0 }), 0, 0, z))), now = last(b); g.userData = { era: 6, part: { n: i + 1, name: b.name, note: `Highest share: ${top(b)[1]}% in ${top(b)[0]}` } }; root.add(g); nodes.push(g);
    signs.push(floor(T, W / 2 + .3, z - .34, now[0] === TO ? `${b.name} ${Math.round(now[1])}%` : b.name, wide - .35, phone ? .56 : .44, true));
  });
  // The events: each one lies at its year, in the first row with free space.
  const w = 2.4, ends = []; war.events.forEach((e, i) => {
    const x = Math.min(X(e.year) + w / 2, W / 2 + .3 - w / 2), r = [0, 1, 2, 3].find(k => (ends[k] ?? -99) <= x - w / 2 + .01) ?? 3, z = front + .55 + (r + .5) * ROW; ends[r] = x + w / 2 + .1;
    const g = group(at(box(w, .14, ROW - .16, { tone: .95 }), x, -.1, z), at(cyl(.05, .05, .1, { tone: .4, accent: 2 }, 12), X(e.year), -.1, front + .3)); g.userData = { era: 6, part: { n: war.items.length + i + 1, name: `${e.name}, ${e.year}`, note: e.what } }; root.add(g); nodes.push(g); signs.push({ ...floor(T, 0, 0, `${e.year} ${e.name}`, w - .2, phone ? .42 : .36, true, .5), one: true, align: undefined, at: () => V(x, .05, z - .22) });
  });
  const share = v => `${v}%`; let figures;
  const li = beside(app, [...war.items.map((b, i) => ({ name: b.name, nodes: () => [nodes[i]], body: [graph({ from: b.runs[0][0][0], to: last(b)[0], lines: [{ runs: b.runs }], short: share, full: led(b) ? 100 : undefined }), list('facts', line('li', ['Maker', b.maker]), line('li', ['Highest share', `${top(b)[1]}% in ${top(b)[0]}`], ...war.refs)), line('p', b.what, b.ref), ...(HOME[b.maker] ? [door(`See the technology of ${b.maker}`, 'stack', HOME[b.maker])] : [])] })), ...war.events.map((e, i) => ({ name: `${e.year}: ${e.name}`, nodes: () => [nodes[war.items.length + i]], body: [line('p', e.what, e.ref)] }))],
    [section('Who leads the web?', el('p', war.what), figures = table('The highest share of each browser', ['Browser', 'Share', 'Year'], war.items.map(b => [b.name, share(top(b)[1]), top(b)[0]])), line('p', war.warn, ...war.refs), list('facts', ...war.counts.map(([a, z, t]) => line('li', [`${a} to ${z}`, t])))), door('Formats and languages', 'links', 'web'), door('Napster and file sharing', 'links', 'web-sharing'), ...about('web-browser')], n => figures?.pick(n != null && n <= war.items.length ? n - 1 : -1));
  figures.open = true;
  return { root, caption: 'The share of each browser since 1994. The color marks the four that led. The ribbons have gaps where the source of the numbers changes.', signs: () => signs, ...frame(kit, [new T.Box3(V(-W / 2 - .3, -.1, back), V(right, H, front + .4 + strip))], [.4, .4, .4]), ...li.ways };
}
