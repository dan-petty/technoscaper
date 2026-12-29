// Writes SOURCES.md from the credits inside the data files: node tools/sources.mjs. The data files are the only place to edit a credit.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8')), files = d => fs.readdirSync(path.join(root, 'data', d)).filter(f => f.endsWith('.json')).map(f => `${d}/${f}`);
const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim(), link = (t, u) => (/^https?:/.test(u || '') ? `[${cell(t)}](${u})` : cell(t)), rows = new Map();
const add = (part, text, a) => { const k = `${text}|${a.licence}`, r = rows.get(k); if (r) r.parts.add(part); else rows.set(k, { ...a, parts: new Set([part]), text }); };
for (const s of Object.values(read('earth/index.json').sources)) add('The Earth: relief, day and night', [s.name, s.attribution, s.notice].filter(Boolean).map(t => t.replace(/\.$/, '')).join('. '), s);
for (const a of read('world.json').attribution) add('The Earth: coasts, satellites, cables', a.text, a);
for (const f of ['site.json', ...files('places').filter(f => !f.endsWith('/index.json'))]) for (const a of read(f).attribution) if (a.layer !== 'this file') add('Places', a.text.replace(/ data (\d{4}(, \d{4})*) \(median of \d Sentinel-2/, ' data 2023 to 2026 (median of up to 5 Sentinel-2'), a);
for (const s of read('hubs.json').sources) if (!/^No open licence/.test(s.licence || '')) add('Technology sites', s.name, s);
for (const a of read('backbones.json').attribution) add('Backbones over land', a.text, a);
for (const a of read('you.json').attribution) add('The visitor', a.text, a);
const heat = files('heat').map(read).flatMap(f => Object.values(f.refs || {})), map = read('earth/countries.json');
for (const r of heat) if (r.use === 'data') add('Heat maps of the globe', [r.name, r.notice].filter(Boolean).map(t => t.replace(/\.$/, '')).join('. '), { url: r.url, licence: r.license, licenceUrl: r.licenseUrl });
add('Heat maps of the globe', map.source, map);
const alike = files('heat').flatMap(f => Object.values(read(f).refs || {}).filter(r => r.use === 'data' && /BY-SA/.test(r.license)).map(r => ` The file \`data/${f}\` is adapted from data of the ${link(r.name.replace(/^Adapted from (the )?|[,(].*$/g, '').trim(), r.url)}. It is under the license of that data, ${link(r.license, r.licenseUrl)}.`)).join(''); // such data asks for the same license for each changed version
const spread = read('adoption.json').refs; for (const r of spread) if (r.licence) add('How a technology spread', `${r.publisher}: ${r.title}`, r);
for (const a of read('status.json').attribution) add('Provider status', a.text, a);
const table = [...rows.values()].map(r => `| ${[...r.parts].join(', ')} | ${link(r.text, r.url)} | ${r.licence ? link(r.licence, r.licenceUrl) : 'See the source'} |`), facts = read('hubs.json').sources.filter(s => /^No open licence/.test(s.licence || '')).length, tech = files('tech').reduce((n, f) => n + read(f).refs.length, 0), firms = files('companies').reduce((n, f) => n + (read(f).refs || []).length, 0), lines = read('backbones.json').refs.length, rules = files('protocols').reduce((n, f) => n + read(f).refs.length, 0), waves = files('signals').reduce((n, f) => n + read(f).refs.length, 0), parts = files('parts').reduce((n, f) => n + read(f).refs.length, 0), plans = files('diagrams').reduce((n, f) => n + (read(f).refs || []).length, 0), quoted = heat.filter(r => r.use !== 'data').length;
fs.writeFileSync(path.join(root, 'SOURCES.md'), `# Sources

\`node tools/sources.mjs\` writes this file from the credits in \`data/\`. Do not edit it by hand.

The code has the [MIT license](LICENSE). That license does not apply to this data: each data set keeps its own license.

All data sets were changed for this project: cut to the area, resampled, simplified, merged and rounded. The files \`data/site.json\` and \`data/places/*.json\` hold data of OpenStreetMap and Overture Maps. They are under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).${alike}

| Used for | Source | License |
| --- | --- | --- |
${table.join('\n')}

## Single facts

These records quote single facts, each with a link to its source. No text or table of a source is copied.

- Technology sites: ${facts} more sources, in \`data/hubs.json\`.
- Technologies: ${tech} references, in \`data/tech/\`.
- Generations of a technology: ${read('generations.json').refs.length} references, in \`data/generations.json\`.
- How a technology spread: ${spread.filter(r => !r.licence).length} more sources (${spread.filter(r => !r.licence).map(r => link(r.publisher, r.url)).join(', ')}), in \`data/adoption.json\`.
- The life of a tech company: ${read('life.json').refs.length} references, in \`data/life.json\`. Famous acquisitions: ${read('deals.json').refs.length} references, in \`data/deals.json\`. Who made the money: ${read('money.json').refs.length} references, in \`data/money.json\`. Who pays for open source: ${read('funding.json').refs.length} references, in \`data/funding.json\`. Is this a scam: ${read('scams.json').refs.length} references, in \`data/scams.json\`. Games and 3D graphics: ${read('games.json').refs.length} references, in \`data/games.json\`. Medicine and science tools: ${read('science.json').refs.length} references, in \`data/science.json\`. Transport, cities and factories: ${read('works.json').refs.length} references, in \`data/works.json\`. Protest online: ${read('protest.json').refs.length} references, in \`data/protest.json\`. Software as a service: ${read('saas.json').refs.length} references, in \`data/saas.json\`. The web and its files: ${read('web.json').refs.length} references, in \`data/web.json\`; the browser shares since 2009 are from StatCounter Global Stats, CC BY-SA 3.0. How a standard is made: ${read('standards.json').refs.length} references, in \`data/standards.json\`.
- Companies: ${firms} references, in \`data/companies/\`.
- Backbones over land: ${lines} references, in \`data/backbones.json\`. The lines join the cities that the operators name; no map picture is copied.
- Network cables, wireless protocols, the radio spectrum, fixes against noise, raw materials, open source projects and displays: ${waves} references, in \`data/signals/\`.
- Famous failures: ${read('failures.json').refs.length} references, in \`data/failures.json\`.
- Famous security events: ${read('security.json').refs.length} references, in \`data/security.json\`.
- Who follows you: ${read('privacy.json').refs.length} references, in \`data/privacy.json\`.
- When states use the network: ${read('states.json').refs.length} references, in \`data/states.json\`.
- Protect yourself: ${read('protect.json').refs.length} references, in \`data/protect.json\`.
- Incidents of the on-call game: ${read('oncall/index.json').refs.length} references, in \`data/oncall/\`. The companies and the numbers are made up.
- Protocols, packet headers and addresses: ${rules} references, in \`data/protocols/\`.
- Heat maps of the globe: ${quoted} references, in \`data/heat/\`. Each number of the maps comes from a data set in the table.
- Parts of the machines: ${parts} references, in \`data/parts/\`.
- Plugs and radio signals of the machines: ${read('connections.json').refs.length} references, in \`data/connections.json\`. The signal levels are calculated.
- Reference diagrams: ${plans} references, in \`data/diagrams/\`.
- Diagrams at real companies: drawn for this project from the [end user architectures of the CNCF](https://endusers.cncf.io/architectures/), which the companies wrote ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The words are new, and each diagram shows only a part of its source. No picture is copied.
- Diagrams on AWS: drawn for this project from the [AWS Reference Architecture Diagrams](https://docs.aws.amazon.com/reference-architecture-diagrams/) and the [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). They are changed: the words are new, and each diagram shows only a part of its source. The files \`data/diagrams/aws-*.json\` are under the same license. No picture and no AWS icon is copied.
- Icons of the diagrams: 3D models made for this project. The Kubernetes parts stand on a seven-sided plate, as in the [Kubernetes icon set](https://github.com/kubernetes/community/tree/main/icons) (Apache-2.0 or CC BY 4.0). No drawing of that set is copied.
- Dimensions of the models: in \`data/parts.json\`.
- Provider status: the public status page of each provider, named in \`src/live/\`.
`);
console.log(`SOURCES.md: ${table.length} data sources, ${facts + tech + firms + lines + waves + parts + plans + quoted} references to single facts`);
