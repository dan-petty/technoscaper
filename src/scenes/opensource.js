// Open source projects on terraces: the things you see at the top, and what they stand on below. A block is as high as the number of others here that stand on it. The chosen one lights up with the ones that it stands on and the ones that it carries.
import { terraces, list } from './protocols.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
export async function page(app, id, first) {
  const [file, lib] = await Promise.all([app.data('signals/opensource'), library(app.data).catch(() => new Map())]), all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, layer: d.kind })) }, carried = d => all.items.filter(x => x.on?.includes(d.id));
  const into = d => (d.part ? go(d.part[0]) : d.tech ? { scene: 'tech', arg: d.tech } : null);
  return terraces(app, all, lib, first, {
    id: 'opensource', title: file.title, caption: `${file.items.length} projects whose source code everybody can read, change and share. The more others stand on one, the higher it is. Choose one, and its neighbors light up.`, early: 1980, spans: [[1980, '1980s'], [1990, '1990s'], [2000, '2000 to 2009'], [2010, 'since 2010']], over: 3.2, intro: 'Each step is a job. Time runs to the right.', trend: 'Projects on this page, by decade', tile: 2.3, bright: () => false, high: d => carried(d).length * .13, near: d => [...all.items.filter(x => d.on?.includes(x.id)), ...carried(d)], enter: into,
    body: (d, { line, door, about }) => [line('p', d.what, d.ref), list('facts', line('li', ['Used in', d.used.text], d.used.ref), line('li', ['Started by', d.by]), line('li', ['License', d.license])), list('quirks', line('li', d.more.text, d.more.ref)), ...(d.on || []).map(x => door(`Stands on: ${file.items.find(y => y.id === x).name}`, 'links', `opensource-${x}`)), ...carried(d).map(x => door(`Carries: ${x.name}`, 'links', `opensource-${x.id}`)), ...(d.part ? [door(d.part[1], go(d.part[0]).scene, go(d.part[0]).arg)] : []), ...about(d.tech)],
  });
}
