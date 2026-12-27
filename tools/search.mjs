// Writes data/search.json: the names that the search box finds, with their addresses: node tools/search.mjs   (a test fails when the file is old)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { catalogue } from '../src/parts/index.js'; import { slugOf } from '../src/core/search.js'; import { MAPS } from '../src/core/heat.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), json = f => JSON.parse(fs.readFileSync(path.join(root, `${f}.json`), 'utf8')), there = f => fs.existsSync(path.join(root, `${f}.json`)), row = (arg, name, ...more) => { const m = more.flat().filter(Boolean).join(' '); return m ? [arg, name, m] : [arg, name]; };
export function lists() {
  const { hubs, kinds } = json('hubs'), kind = Object.fromEntries(kinds.map(k => [k.id, k.name])), land = new Intl.DisplayNames('en', { type: 'region' });
  return [
    { name: 'Machine', scene: 'assembly', items: catalogue.map(c => row(c.id, c.name, there(`parts/${c.id}`) ? Object.keys(json(`parts/${c.id}`).parts) : [])) },
    { name: 'Company', scene: 'stack', items: json('companies/index').companies.map(c => row(c.id, c.name, c.ticker, c.city)) },
    { name: 'Technology', scene: 'tech', items: fs.readdirSync(path.join(root, 'tech')).sort().flatMap(f => json(`tech/${f.slice(0, -5)}`).items.map(x => row(x.id, x.name, x.family))) },
    { name: 'Diagram', scene: 'diagram', items: json('diagrams/index').diagrams.map(d => row(d.id, d.name)) },
    { name: 'Place', scene: 'section', items: json('places/index').map(p => row(p.id === 'marseille' ? '' : p.id, p.name, p.country)) },
    { name: 'Sea cable', scene: 'world', items: json('world').cables.map(c => row(`cable-${slugOf(c.name)}`, c.name, String(c.year), c.landings.map(l => l[0]))) },
    { name: 'Backbone', scene: 'world', items: json('backbones').networks.map(n => row(`net-${n.id}`, n.name, n.operator)) },
    { name: 'Signal', scene: 'links', items: ['cables', 'wireless'].flatMap(p => json(`signals/${p}`).items.map(x => row(`${p}-${x.id}`, x.name, x.standard))) },
    { name: 'Map', scene: 'world', items: MAPS.map(([id, name]) => row(`heat-${id}`, name, 'heat map')) },
    { name: 'Site', scene: 'world', items: hubs.map(h => row(`site-${h.id}`, h.name, h.city, h.country && land.of(h.country), kind[h.kind])) },
  ];
}
export const text = kinds => `{"kinds":[\n${kinds.map(k => `{"name":${JSON.stringify(k.name)},"scene":${JSON.stringify(k.scene)},"items":[\n${k.items.map(i => JSON.stringify(i)).join(',\n')}\n]}`).join(',\n')}\n]}\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { const l = lists(); fs.writeFileSync(path.join(root, 'search.json'), text(l)); console.log(l.map(k => `${k.items.length} ${k.name}`).join(', ')); }
