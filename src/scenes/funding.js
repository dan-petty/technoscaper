// Who pays for open source, the other pages of the OSS scene: projects on terraces by who pays, and rows of a hundred coins for work, money and people.
import { tools, list, terraces } from './protocols.js';
import { beside, section } from './life.js';
import { coins } from './money.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'The projects', funding: 'Who pays for them', 'funding-work': 'Money or work?' };
/** The choice of the page, at the top of the text. arg: the page or a thing on it. */
export function views({ side, open }, arg) { const now = arg in VIEWS ? arg : 'funding', pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'oss', arg: pick.value, swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === now, v === now))); side.append(tag('floor', 'Show'), pick); }
export async function page(app, first) {
  const [file, projects] = await Promise.all([app.data('funding'), app.data('signals/opensource')]), named = id => projects.items.find(p => p.id === id)?.name; if (first === 'work') return work(app, file);
  return terraces(app, file, await library(app.data).catch(() => new Map()), first, {
    id: 'funding', title: file.title, caption: `${file.items.length} ways to pay for code that is free. Each step is one kind of payer. Time runs to the right. The color marks a million dollars or more.`, early: 1990, spans: [[1990, '1999 to 2014'], [2015, '2015 to 2019'], [2020, '2020 to 2023'], [2024, 'since 2024']], over: 3.4, trend: 'On this page, by decade', intro: 'Anybody can use open source for free. But somebody must repair and improve it, and that takes time and money.',
    bright: d => !!d.large, enter: d => (d.oss ? { scene: 'oss', arg: d.oss } : null), near: d => file.items.filter(x => x !== d && x.oss && x.oss === d.oss),
    body: (d, { line, door }) => [list('facts', line('li', ['Who pays', d.who]), line('li', ['How much', d.sum]), line('li', ['Year', d.since])), line('p', d.what), line('p', d.after, ...d.refs), ...(d.oss ? [door(`See the project: ${named(d.oss)}`, 'oss', d.oss)] : [])],
    extra: ({ door }) => [door('Is it money or work?', 'oss', 'funding-work')],
  });
}
function work(app, file) {
  const S = file.share, { line, door } = tools(app, new Map(), file), { nodes, ...drawn } = coins(app, S.rows);
  const li = beside(app, S.rows.map((r, i) => ({ name: r.name, nodes: () => [nodes[i]], body: [line('p', r.what, r.ref)] })), [section(S.title, ...S.texts.map(t => line('p', ...t)), line('p', S.warn)), door('See who pays, project by project', 'oss', 'funding')]);
  return { title: `${file.title}: money or work?`, credits: credits(file.refs), callouts: () => [], radius: 24, ...drawn, ...li.ways, caption: 'Above, each coin is one of 100 dollars that organizations give to open source. Below, each coin is one of 100 people who keep the projects alive.' };
}
