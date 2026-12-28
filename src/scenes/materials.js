// The raw materials of technology on terraces: what each one does, and the year when a technology began to need it. The ones with a color have a map of their source countries on the globe.
import { terraces, list } from './protocols.js';
import { library } from '../core/tech.js';
import { go } from '../core/doors.js';
import { el } from '../core/notes.js';
import { MAPS } from '../core/heat.js';
const map = d => (MAPS.some(([id]) => id === `mine-${d.id}`) ? { scene: 'world', arg: `heat-mine-${d.id}` } : null);
export async function page(app, id, first) {
  const [file, index, lib] = await Promise.all([app.data('signals/materials'), app.data('heat/index'), library(app.data).catch(() => new Map())]), all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, layer: d.kind })) };
  /** The first source countries as short bars. */
  const top = d => { const m = index.maps.find(m => m.id === `mine-${d.id}`), ul = el('ul', null, { className: 'shares' }); for (const [name, v] of m.top) { const li = el('li'), bar = el('i'); bar.style.width = `${v}%`; li.append(el('span', name), el('b', `${+v.toFixed(v < 10 ? 1 : 0)}%`), bar); ul.append(li); } return [el('p', `Where it came from in ${m.year}, as shares of the world:`, { className: 'when' }), ul]; };
  return terraces(app, all, lib, first, {
    id: 'materials', title: file.title, caption: `${file.items.length} raw materials, by what they do and the time when a technology began to need them. Time runs to the right. Those with the color have a map of their source countries.`, early: 1820, spans: [[1820, '1820 to 1899'], [1900, '1900 to 1939'], [1940, '1940 to 1959'], [1960, '1960 to 1979'], [1980, '1980 to 1999'], [2000, 'since 2000']], over: 3.2, trend: 'Materials on this page, by decade', bright: d => !!map(d), enter: map,
    body: (d, { line, door, about }) => { const m = map(d); return [line('p', d.what, d.ref), list('quirks', line('li', d.more.text, d.more.ref)), ...(m ? [...top(d), door('See where it comes from', m.scene, m.arg)] : []), ...(d.part ? [door(d.part[1], go(d.part[0]).scene, go(d.part[0]).arg)] : []), ...about(d.tech)]; },
  });
}
