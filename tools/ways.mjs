// Writes data/ways.json: where each technology and each machine appears in the rest of the site: node tools/ways.mjs
// The doors lead from a thing to its technology. This file is the way back, with the names, so that a page can show its links without loading the other files.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { PARTS, SITE, KIND, slug, machine } from '../src/core/doors.js'; import { mentions } from '../src/core/tech.js'; import { catalogue } from '../src/parts/index.js'; import { homes, title } from '../src/core/adopt.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), json = f => JSON.parse(fs.readFileSync(path.join(root, `${f}.json`), 'utf8')), there = f => fs.existsSync(path.join(root, `${f}.json`));
const MOST = { inside: 16, diagrams: 5, signals: 4, oss: 4, failures: 4, security: 4, privacy: 4, states: 4, companies: 5, places: 4 }; // so many of each kind, the best ones first
const REAL = ['datahall', 'rack', 'server', 'cable', 'satellite']; // models that stand for the thing itself, and not for an idea
/** Returns { tech: { id: { inside, diagrams, signals, companies } }, machines: { id: { inside, diagrams, companies, places } } }; each entry is [door, name]. */
export function ways() {
  const out = { tech: {}, machines: {} }, put = (to, kind, door, name) => { const [scene, id] = [to.slice(0, to.indexOf(':')), to.slice(to.indexOf(':') + 1).split('-')[0]], side = scene === 'tech' ? out.tech : scene === 'assembly' ? out.machines : null; if (!side) return; const list = ((side[scene === 'tech' ? to.slice(5) : id] ??= {})[kind] ??= []); const same = kind === 'inside' ? e => e[0].split('-')[0] === door.split('-')[0] /* one entry for each machine */ : e => e[0] === door; if (!list.some(same)) list.push([door, name]); };
  for (const { id, name } of catalogue) { const notes = there(`parts/${id}`) ? json(`parts/${id}`).parts : {}; for (const [part, door] of [...Object.entries(PARTS[id] || {}), ...Object.entries(notes).filter(([, p]) => p.tech).map(([n, p]) => [n, `tech:${p.tech}`])]) put(door, 'inside', `assembly:${id}-${slug(part)}`, `${name}: ${part}`); }
  // The pages about how something works come first, then the others in the order of the menu. A technology that a diagram names first is its subject.
  const { diagrams } = json('diagrams/index'), rank = d => (d.group === 'protocols' ? 0 : 100), found = [];
  diagrams.forEach((d, n) => { const page = json(`diagrams/${d.id}`); (page.tech || []).forEach((t, i) => found.push([rank(d) + i * 10 + n / 100, `tech:${t}`, d])); for (const k of new Set(Object.values(page.draw || {}))) if (KIND[k]?.startsWith('assembly:')) found.push([rank(d) + n / 100, KIND[k], d]); });
  for (const [, to, d] of found.sort((a, b) => a[0] - b[0])) put(to, 'diagrams', `diagram:${d.id}`, d.name);
  for (const page of ['cables', 'wireless']) for (const x of json(`signals/${page}`).items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:${page}-${x.id}`, x.name);
  for (const x of json('signals/spectrum').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:spectrum-${x.id}`, `${x.short} on the radio spectrum`);
  for (const x of json('signals/interference').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:interference-${x.id}`, `${x.name}, against noise`);
  for (const x of json('signals/materials').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0].split('-')[0]]) if (to) put(to, 'signals', `links:materials-${x.id}`, `${x.name}, a raw material`);
  for (const x of json('signals/opensource').items) for (const to of new Set([x.tech && `tech:${x.tech}`, x.part && x.part[0].split('-')[0]])) if (to) put(to, 'oss', `oss:${x.id}`, x.name);
  { const F = json('signals/displays'), said = new Set(); for (const x of F.items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to && !said.has(to)) { said.add(to); put(to, 'signals', `links:displays-${x.id}`, `${x.name}, point by point`); } }
  for (const x of json('signals/chip').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to) put(to, 'signals', `links:chip-${x.id}`, `${x.name}: how a chip is made`);
  for (const x of json('signals/fiber').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to) put(to, 'signals', `links:fiber-${x.id}`, `${x.name}: how a glass fiber is made and laid`);
  for (const x of json('signals/battery').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to) put(to, 'signals', `links:battery-${x.id}`, `${x.name}: how a battery is made`);
  const built = json('signals/roots'); for (const v of built.devices) {
    const page = v.id ? `links:roots-${v.id}` : 'links:roots'; put(`tech:${v.tech}`, 'signals', page, `What the ${v.short} is built on`);
    for (const d of built.items) if (d.view === v.id) for (const s of d.steps) put(`tech:${s.tech}`, 'signals', `${v.id ? page : 'links:roots'}-${d.id}`, `Inside the ${v.short}: ${d.name.toLowerCase()}`);
  }
  for (const x of json('signals/senses').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:senses-${x.id}`, `${x.full}: how a phone feels the world`);
  put('tech:smartphone', 'signals', 'links:senses', 'How a phone feels the world');
  for (const x of json('signals/power').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to) put(to, 'signals', `links:power-${x.id}`, `${x.name}: how power reaches a chip`);
  for (const x of json('signals/screen').items) for (const to of [x.tech && `tech:${x.tech}`, x.part && x.part[0]]) if (to) put(to, 'signals', `links:screen-${x.id}`, `${x.name}: how a screen is made`);
  for (const x of json('deals').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:deals-${x.id}`, `${x.name} and ${x.buyer}, an acquisition`);
  for (const x of json('money').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:money-${x.id}`, `${x.name}: who made the money`);
  for (const x of json('scams').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:scams-${x.id}`, `${x.name}: is this a scam?`);
  for (const [k, list] of [['web', json('web').formats.items], ['web-sharing', json('web').sharing.items]]) for (const x of list) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:${k}-${x.id}`, `${x.name}: the web and its files`);
  put('tech:web-browser', 'signals', 'links:web-wars', 'The browser wars');
  for (const x of json('games').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:games-${x.id}`, `${x.name}: games and 3D graphics`);
  for (const x of json('signals/play').items) for (const [to] of x.doors) if (to.startsWith('tech:')) put(to, 'signals', `links:play-${x.id}`, `${x.full}: how we play`);
  for (const x of json('signals/towers').items) if (x.door) put(x.door, 'signals', `links:towers-${x.view ? `${x.view}-` : ''}${x.id}`, `${x.name}: ${x.view === 'waves' ? 'antenna and wave' : 'antennas to scale'}`);
  for (const x of json('signals/leaving').items) for (const to of new Set([x.door, ...(x.door === 'assembly:voyager' ? ['tech:voyager'] : [])])) put(to, 'signals', `links:leaving-${x.id}`, `${x.name}: leaving the solar system`);
  for (const x of json('science').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:science-${x.id}`, `${x.name}: medicine and science tools`);
  for (const x of json('works').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:works-${x.id}`, `${x.name}: transport, cities and factories`);
  for (const x of json('protest').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:protest-${x.id}`, `${x.name}: protest online`);
  for (const x of json('saas').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:saas-${x.id}`, `${x.name}: software as a service`);
  for (const x of json('standards').items) if (x.tech) put(`tech:${x.tech}`, 'signals', `links:standards-${x.id}`, `${x.name}: how a standard is made`);
  for (const x of homes(json('adoption'))) for (const t of x.shows) put(`tech:${t}`, 'signals', `links:spread-${x.id}`, `${title(x)}, how fast it spread`);
  for (const [page, says] of [['headers', 'bit by bit'], ['addresses'], ['protocols', 'among the protocols']]) for (const x of json(`protocols/${page}`).items) if (x.tech && !(page === 'protocols' && x.header)) put(`tech:${x.tech}`, 'signals', `links:${page}-${x.id}`, says ? `${x.name}, ${says}` : x.name);
  for (const k of ['failures', 'security', 'privacy', 'states']) for (const x of json(k).items) for (const [to] of x.doors) put(to, k, `links:${k}-${x.id}`, `${x.name}, ${x.year}`);
  // One entry for each company, and the largest companies first. A part whose name says it comes before a part that only mentions it. Energy parts have the model of a transformer or a generator as a sign for all power, so they do not count.
  const firms = []; json('companies/index').companies.forEach((c, n) => { for (const x of json(`companies/${c.id}`).components) if (x.layer !== 'energy') { const inName = mentions(x.name); for (const t of mentions(`${x.name} ${x.what}`)) firms.push([inName.includes(t) ? n : 100 + n, `tech:${t}`, c, x]); if (REAL.includes(x.icon) && machine(x)) firms.push([n, `assembly:${machine(x)}`, c, x]); } });
  const met = new Set(); for (const [, to, c, x] of firms.sort((a, b) => a[0] - b[0])) if (!met.has(to + c.id)) { met.add(to + c.id); put(to, 'companies', `stack:${c.id}-${x.id}`, `${c.name}: ${x.name}`); }
  const count = []; for (const p of json('places/index')) { const n = {}; for (const f of (p.id === 'marseille' ? json('site') : json(`places/${p.id}`)).features || []) if (SITE[f.kind]) n[SITE[f.kind]] = (n[SITE[f.kind]] || 0) + 1; for (const [to, k] of Object.entries(n)) count.push([k, to, p]); }
  for (const [, to, p] of count.sort((a, b) => b[0] - a[0])) put(to, 'places', `section:${p.id === 'marseille' ? '' : p.id}`, p.name);
  for (const side of Object.values(out)) for (const x of Object.values(side)) for (const k in x) x[k] = x[k].slice(0, MOST[k]);
  for (const k in out) out[k] = Object.fromEntries(Object.entries(out[k]).sort((a, b) => (a[0] < b[0] ? -1 : 1))); return out;
}
export const text = w => `{\n${Object.entries(w).map(([k, side]) => ` "${k}": {\n${Object.entries(side).map(([id, x]) => `  "${id}": ${JSON.stringify(x)}`).join(',\n')}\n }`).join(',\n')}\n}\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { const w = ways(); fs.writeFileSync(path.join(root, 'ways.json'), text(w)); console.log(Object.keys(w.tech).length, 'technologies,', Object.keys(w.machines).length, 'machines'); }
