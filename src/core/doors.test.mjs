import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { ABOUT, APART, HEADER, inner, PARTS, NET, MEDIUM, AGE, ORBIT, KIND, WORDS, INSIDE, box, go, into, machine as inside, kept, says, slug, spot3, step, unstopped } from './doors.js'; import { subject } from './tech.js'; import { catalogue, machineOf } from '../parts/index.js'; import { choose } from '../graph/choose.js';
const at = p => new URL(`../../${p}`, import.meta.url), text = p => readFileSync(at(p), 'utf8'), json = p => JSON.parse(text(p));
const tech = new Set(readdirSync(at('data/tech')).flatMap(f => json(`data/tech/${f}`).items.map(x => x.id))), machine = new Set(catalogue.map(c => c.id)), scene = new Set([...text('src/scenes/index.js').matchAll(/\{ id: '(\w+)', name/g)].map(m => m[1]));
const leads = (door, from) => { const d = go(door); assert.ok(scene.has(d.scene), `${from}: no scene ${d.scene}`); assert.ok(says(d), `${from}: no words for ${d.scene}`); if (d.scene === 'tech') assert.ok(tech.has(d.arg), `${from}: no technology ${d.arg}`); if (d.scene === 'assembly') assert.ok(machine.has(d.arg.split('-')[0]) && (!d.arg.includes('-') || Object.keys(json(`data/parts/${d.arg.split('-')[0]}.json`).parts).some(n => slug(n) === d.arg.replace(/^\w+-/, ''))), `${from}: no machine ${d.arg}`); };
test('every door leads to a page that exists', () => {
  for (const [name, list] of Object.entries({ MEDIUM, ORBIT, KIND, AGE })) for (const [k, door] of Object.entries(list)) leads(door, `${name} ${k}`);
  for (const [id, list] of Object.entries(PARTS)) for (const [k, door] of Object.entries(list)) leads(door, `${id} ${k}`);
  for (const [id, t] of Object.entries(ABOUT)) { leads(`assembly:${id}`, id); leads(`tech:${t}`, id); } for (const [t, id] of Object.entries(APART)) { leads(`tech:${t}`, t); leads(`assembly:${id}`, t); } for (const id of Object.keys(WORDS)) leads(`tech:${id}`, 'WORDS');
});
test('a door to a part of a machine finds the machine', () => {
  for (const [t, door] of Object.entries(APART)) assert.ok(machineOf(door)?.name, `${t}: ${door}`); assert.equal(machineOf('telegraph-morse-key').id, 'telegraph'); assert.equal(machineOf('none'), undefined);
  for (const f of ['src/app.js', ...readdirSync(at('src/scenes')).filter(f => /^\w+\.js$/.test(f)).map(f => `src/scenes/${f}`)]) assert.doesNotMatch(text(f), /catalogue\.find\(/, `${f}: use machineOf, because a door can name a part`);
});
test('every thing with a door exists', () => {
  for (const [id, list] of Object.entries(PARTS)) { const code = text(`src/parts/${id}.js`); for (const k of Object.keys(list)) assert.ok(code.includes(`'${k}'`), `${id} has no part ${k}`); }
  const media = text('src/core/media.js'), icons = text('src/parts/icons.js').match(/names = \{([^}]*)\}/)[1], groups = json('data/orbits.json').satGroups.map(g => g.name);
  for (const k of Object.keys(MEDIUM)) assert.match(media, new RegExp(`['\\s]${k}'?: \\{ name`)); for (const k of Object.keys(KIND)) assert.match(icons, new RegExp(`\\b${k}:`), k); assert.deepEqual(groups.filter(g => !ORBIT[g]), []);
});
test('a technology leads to a network that the globe has', () => { const nets = new Set(json('data/backbones.json').networks.map(n => n.id)); for (const [t, n] of Object.entries(NET)) { leads(`tech:${t}`, 'NET'); assert.ok(nets.has(n), n); } });
test('the 2U server belongs to the 2U servers of the rack', () => { assert.equal(PARTS.rack['2U servers'], 'assembly:server'); assert.equal(json('data/ways.json').machines.server.inside[0][1], 'Server rack: 2U servers'); });
test('a machine with a display leads to the technology of the display', () => {
  const display = new Set(readdirSync(at('data/tech')).filter(f => f.endsWith('.json')).flatMap(f => { const d = json(`data/tech/${f}`); return d.techs ?? d.items ?? []; }).filter(t => t.family === 'display').map(t => `tech:${t.id}`));
  for (const id of ['arduino', 'brickphone', 'cdplayer', 'cesiumclock', 'chiller', 'cncmill', 'datacenter', 'datahall', 'ecar', 'elevator', 'eniac', 'enigma', 'generator', 'imp', 'mainframe', 'minicomputer', 'modem', 'nic', 'phone', 'printer3d', 'rack', 'robotarm', 'router', 'system360', 'terminal', 'towerpc', 'transformer']) assert.ok(Object.values(PARTS[id] ?? {}).some(d => display.has(d)), id);
});
test('a part does not lead back to its own machine', () => { for (const [id, list] of Object.entries(PARTS)) for (const [k, door] of Object.entries(list)) assert.notEqual(door, `assembly:${id}`, k); });
test('a box in a diagram leads to the technology that its text names, or to the machine that it shows', () => {
  const to = (label, group) => { const d = box(label, choose({ label }), group); return d && [d.scene, d.arg].filter(Boolean).join(':'); };
  for (const [label, door, group] of [['Kafka', 'tech:event-log'], ['Orders DB', 'tech:relational-database'], ['MongoDB', 'tech:distributed-database'], ['Router', 'tech:router'], ['Wi-Fi', 'tech:wifi'], ['GPS satellite', 'tech:gps'], ['Mainframe', 'tech:mainframe-today'], ['HTTPS', 'tech:tls'], ['SSH', 'tech:ssh'], ['SYN message', 'tech:tcp-ip'], ['Web server', 'assembly:server'], ['Phone app', 'assembly:phone'], ['Catalog service', 'tech:client-server'],
    ['Shared key', 'tech:tls', '3 TLS - make it private'], ['Request', 'tech:world-wide-web', '4 HTTP - ask and answer'], ['VPN', undefined], ['Approved', undefined], ['Alice', undefined], ['Shopping cart', undefined], ['Webhook', undefined], ['JWT token', undefined], ['Guardrails', undefined], ['Bank', undefined], ['Payments', undefined], ['Approve?', undefined], ['', undefined]]) assert.equal(to(label, group), door, label);
});
test('a hint names the page that opens', () => { assert.equal(says(go('assembly:repeater'), 'Submarine repeater'), 'Click to take apart: Submarine repeater.'); assert.equal(says(go('tech:gps'), 'it'), 'Click to read about it.'); assert.equal(says(go('tech:gps')), 'Click to read about the technology.'); assert.equal(says(go('stack:apple')), 'Click to open the company.'); assert.equal(says(go('tech:age-5')), 'Click to see all its technologies.'); });
test('doors open scenes with and without a name', () => { assert.deepEqual(go('links'), { scene: 'links', arg: '' }); assert.deepEqual(go('section:hq-apple'), { scene: 'section', arg: 'hq-apple' }); assert.equal(go(undefined), undefined); });
test('a part of a company leads to the machine that its sign and its text name', () => {
  const doors = new Set(), index = json('data/companies/index.json').companies, at = {}; for (const c of index) for (const x of json(`data/companies/${c.id}.json`).components) { const m = inside(x); at[`${c.id}-${x.id}`] = m; if (m) doors.add(m); }
  for (const d of doors) { const [id, ...part] = d.split('-'); leads(`assembly:${id}`, d); if (part.length) assert.ok([...text(`src/parts/${id}.js`).matchAll(/(?:part\(|name: )'([^']+)'/g)].some(m => slug(m[1]) === part.join('-')), d); }
  for (const [k, v] of Object.entries(INSIDE)) assert.ok([v].flat(2).some(d => doors.has(d)), `${k} leads nowhere`);
  for (const [part, to] of Object.entries({ 'alphabet-subsea-cables': 'cable', 'meta-cable-candle': 'cable', 'amphenol-commscope': 'streetduct', 'cisco-acacia-optics': 'optic', 'micron-fast-drive': 'ssd', 'wdc-hc600': 'harddisk', 'seagate-hamr-head': 'harddisk', 'arista-switches-and-routers': 'switch', 'spacex-laser-links': 'leosat-laser-terminal', 'spacex-ground-stations': 'earthstation', 'spacex-starlink-kit': null, 'tesla-powerwall': 'battery', 'amazon-susquehanna-nuclear': 'reactor', 'linde-pipelines': null, 'paloalto-site-fuel': null, 'oracle-onsite-power': 'generator', 'amgen-own-power': 'generator', 'linde-rare-gases': null, 'adi-gmsl': null, 'kla-plasma-light': null })) assert.equal(at[part], to, part);
});
test('a part of a company without a machine leads to the technology that it is about', () => {
  const at = {}; for (const c of json('data/companies/index.json').companies) for (const x of json(`data/companies/${c.id}.json`).components) { const t = at[`${c.id}-${x.name}`] = subject(x); if (t) leads(`tech:${t}`, x.name); }
  for (const [part, to] of Object.entries({ 'amazon-Lambda functions': 'serverless', 'amazon-DynamoDB': 'distributed-database', 'amazon-Aurora': 'relational-database', 'meta-Twine': 'containers', 'nvidia-Nemotron 3 Ultra': 'large-language-model', 'ibm-Confluent data streams': 'event-log', 'microsoft-GitHub': 'git', 'broadcom-VMware Cloud Foundation': 'virtual-machine', 'spacex-Megapack batteries': 'lithium-ion-battery', 'spacex-X feed ranking': null, 'anthropic-Model Context Protocol': null, 'crowdstrike-Content delivery rings': null, 'amd-Plants of the chip makers': 'wafer-fab' })) assert.equal(at[part], to, part);
});
test('a part of a machine leads on when its note names a technology', () => {
  let n = 0; for (const { id } of catalogue) for (const [name, note] of Object.entries(json(`data/parts/${id}.json`).parts)) if (PARTS[id]?.[name] || note.tech) { const d = into(id, name, note); assert.ok(d, `${id} ${name}`); leads([d.scene, d.arg].filter(Boolean).join(':'), `${id} ${name}`); n++; }
  assert.ok(n > 80, `${n} parts lead on`); assert.deepEqual(into('harddisk', 'Disk clamp', { tech: 'winchester-disk' }), { scene: 'tech', arg: 'winchester-disk' }); assert.equal(into('rack', 'Frame', {}), undefined);
});
test('the place of a part inside its machine is not a point of the drawing', () => { const v = { isVector3: true }, label = { at: () => v }; assert.equal(spot3({ at: [0, 1, 0] }), undefined); assert.equal(spot3({ at: [0, 1, 0], item: label }), v); assert.equal(spot3({ at: v }), v); assert.equal(spot3({}), undefined); });
test('a page that the visitor opens is a step of the Back button, and nothing else is', () => {
  const at = { hash: '#b', now: '#a' }; assert.equal(step({ ...at, opened: true }), 'push'); assert.equal(step({ ...at, opened: false }), 'replace'); assert.equal(step({ ...at, opened: true, embed: true }), 'replace'); assert.equal(step({ hash: '#a', now: '#a', opened: true }), null);
  assert.deepEqual(kept([{ scene: 'world', arg: '', title: 'World', page: { scene: () => {} } }]), [{ scene: 'world', arg: '', title: 'World' }]); // the browser cannot keep a function
});
test('the help box names each key of the page', async () => {
  const { KEYS } = await import('../help.js'), line = text('src/app.js').split('\n').find(l => l.startsWith("addEventListener('keydown'")), used = new Set([...line.matchAll(/k === '([^']+)'/g)].map(m => m[1])); assert.ok(line.includes('/^arrow/')); used.add('arrow');
  assert.deepEqual(KEYS.flatMap(k => k[0]).filter(k => !/\d/.test(k)).sort(), [...used].sort()); assert.equal([...text('src/scenes/index.js').matchAll(/\{ id: '\w+', name.*/g)].filter(m => !m[0].includes('within') && !/bench|models/.test(m[0])).length, Math.max(...KEYS.flatMap(k => k[0]).filter(k => /\d/.test(k)).map(Number)));
});
test('a new page does not take the stopped boxes of the last one with it', () => { for (const [a, b] of [['', ''], ['?stopped=a', ''], ['?tour=x.2&stopped=a&stopped=b', '?tour=x.2'], ['?px=3e5', '?px=3e5']]) assert.equal(unstopped(a), b); });
test('a protocol opens its own header, and a machine comes first', async () => {
  const { readFileSync } = await import('node:fs'), items = JSON.parse(readFileSync(new URL('../../data/protocols/headers.json', import.meta.url))).items;
  for (const [t, h] of Object.entries(HEADER)) assert.equal(items.find(x => x.id === h)?.tech, t, h); // the page of the header leads back to the same technology
  assert.deepEqual(inner('dns'), { scene: 'links', arg: 'headers-dns' }); assert.deepEqual(inner('ethernet'), { scene: 'assembly', arg: 'ethertap' }); assert.equal(inner('kubernetes'), null); assert.match(says(inner('dns')), /header/);
});
