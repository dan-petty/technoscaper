// Open source projects on terraces: the things you see at the top, and what they stand on below. A block is as high as the number of others here that stand on it. The chosen one lights up with the ones that it stands on and the ones that it carries.
import { terraces, list } from './protocols.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
import { el } from '../core/notes.js';
const strong = text => { const p = el('p'); p.append(el('b', text)); return p; };
export default {
  async build(app) {
    const page = /^funding(-|$)/.test(app.arg || ''), { views, page: funding } = await import('./funding.js'); views(app, page ? app.arg : ''); if (page) return funding(app, app.arg.slice(8));
    const [file, lib, money] = await Promise.all([app.data('signals/opensource'), library(app.data).catch(() => new Map()), app.data('funding')]), all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, layer: d.kind })) }, carried = d => all.items.filter(x => x.on?.includes(d.id));
    const into = d => (d.part ? go(d.part[0]) : d.tech ? { scene: 'tech', arg: d.tech } : null);
    const first = file.items.find(d => d.closed?.id === app.arg)?.id || app.arg; // the name of a closed version leads to the open project
    return terraces(app, all, lib, first, {
      id: '', title: file.title, caption: `${file.items.length} projects whose source code everybody can read, change and share. The more others stand on one, the higher it is. Choose one, and its neighbors light up.`, early: 1980, spans: [[1980, '1980s'], [1990, '1990s'], [2000, '2000 to 2009'], [2010, 'since 2010']], over: 3.2, extra: ({ line, door }) => { const { title, text, calls } = file.clash, box = el('details', null, { className: 'figures' }); box.append(el('summary', title), ...text.map(t => line('p', ...t)), el('h3', calls), ...file.items.filter(d => d.call).sort((a, b) => a.call.year - b.call.year).map(d => door(`${d.call.year}: ${d.call.who} ${d.call.what}`, 'oss', d.id))); return [box, door('Who pays for open source?', 'oss', 'funding')]; }, intro: 'Each step is a job. Time runs to the right.', trend: 'Projects on this page, by decade', tile: 2.3, bright: () => false, high: d => carried(d).length * .09, near: d => [...all.items.filter(x => d.on?.includes(x.id)), ...carried(d)], enter: into,
      body: (d, { line, door, about }) => [line('p', d.what, d.ref), list('facts', line('li', ['Used in', d.used.text], d.used.ref), line('li', ['Started by', d.by]), line('li', ['License', d.license]), ...(d.closed ? [line('li', [d.closed.name, d.closed.says], d.closed.ref)] : [])), list('quirks', line('li', d.more.text, d.more.ref)), ...(d.call ? [strong(`${d.call.year}: ${d.call.who} ${d.call.what}`), ...d.call.facts.map(f => line('p', ...f)), line('p', d.call.reason, d.call.ref)] : []), ...(d.on || []).map(x => door(`Stands on: ${file.items.find(y => y.id === x).name}`, 'oss', x)), ...carried(d).map(x => door(`Carries: ${x.name}`, 'oss', x.id)), ...money.items.filter(m => m.oss === d.id).map(m => door(`Who pays: ${m.name}`, 'oss', `funding-${m.id}`)), ...(d.part ? [door(d.part[1], go(d.part[0]).scene, go(d.part[0]).arg)] : []), ...about(d.tech)],
    });
  },
};
