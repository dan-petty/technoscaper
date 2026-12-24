import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { ABOUT, APART, PARTS, NET, MEDIUM, AGE, ORBIT, KIND, WORDS, box, go, says } from './doors.js'; import { catalogue } from '../parts/index.js'; import { choose } from '../graph/choose.js';
const at = p => new URL(`../../${p}`, import.meta.url), text = p => readFileSync(at(p), 'utf8'), json = p => JSON.parse(text(p));
const tech = new Set(readdirSync(at('data/tech')).flatMap(f => json(`data/tech/${f}`).items.map(x => x.id))), machine = new Set(catalogue.map(c => c.id)), scene = new Set([...text('src/scenes/index.js').matchAll(/\{ id: '(\w+)', name/g)].map(m => m[1]));
const leads = (door, from) => { const d = go(door); assert.ok(scene.has(d.scene), `${from}: no scene ${d.scene}`); assert.ok(says(d), `${from}: no words for ${d.scene}`); if (d.scene === 'tech') assert.ok(tech.has(d.arg), `${from}: no technology ${d.arg}`); if (d.scene === 'assembly') assert.ok(machine.has(d.arg), `${from}: no machine ${d.arg}`); };
test('every door leads to a page that exists', () => {
  for (const [name, list] of Object.entries({ MEDIUM, ORBIT, KIND, AGE })) for (const [k, door] of Object.entries(list)) leads(door, `${name} ${k}`);
  for (const [id, list] of Object.entries(PARTS)) for (const [k, door] of Object.entries(list)) leads(door, `${id} ${k}`);
  for (const [id, t] of Object.entries(ABOUT)) { leads(`assembly:${id}`, id); leads(`tech:${t}`, id); } for (const [t, id] of Object.entries(APART)) { leads(`tech:${t}`, t); leads(`assembly:${id}`, t); } for (const id of Object.keys(WORDS)) leads(`tech:${id}`, 'WORDS');
});
test('every thing with a door exists', () => {
  for (const [id, list] of Object.entries(PARTS)) { const code = text(`src/parts/${id}.js`); for (const k of Object.keys(list)) assert.ok(code.includes(`'${k}'`), `${id} has no part ${k}`); }
  const media = text('src/core/media.js'), icons = text('src/parts/icons.js').match(/names = \{([^}]*)\}/)[1], groups = json('data/world.json').satGroups.map(g => g.name);
  for (const k of Object.keys(MEDIUM)) assert.match(media, new RegExp(`['\\s]${k}'?: \\{ name`)); for (const k of Object.keys(KIND)) assert.match(icons, new RegExp(`\\b${k}:`), k); assert.deepEqual(groups.filter(g => !ORBIT[g]), []);
});
test('a technology leads to a network that the globe has', () => { const nets = new Set(json('data/backbones.json').networks.map(n => n.id)); for (const [t, n] of Object.entries(NET)) { leads(`tech:${t}`, 'NET'); assert.ok(nets.has(n), n); } });
test('a part does not lead back to its own machine', () => { for (const [id, list] of Object.entries(PARTS)) for (const [k, door] of Object.entries(list)) assert.notEqual(door, `assembly:${id}`, k); });
test('a box in a diagram leads to the technology that its text names, or to the machine that it shows', () => {
  const to = (label, group) => { const d = box(label, choose({ label }), group); return d && [d.scene, d.arg].filter(Boolean).join(':'); };
  for (const [label, door, group] of [['Kafka', 'tech:event-log'], ['Orders DB', 'tech:relational-database'], ['MongoDB', 'tech:distributed-database'], ['Router', 'tech:router'], ['Wi-Fi', 'tech:wifi'], ['GPS satellite', 'tech:gps'], ['Mainframe', 'tech:mainframe-today'], ['HTTPS', 'tech:tls'], ['SSH', 'tech:ssh'], ['SYN message', 'tech:tcp-ip'], ['Web server', 'assembly:server'], ['Phone app', 'assembly:phone'], ['Catalog service', 'tech:client-server'],
    ['Shared key', 'tech:tls', '3 TLS - make it private'], ['Request', 'tech:world-wide-web', '4 HTTP - ask and answer'], ['VPN', undefined], ['Approved', undefined], ['Alice', undefined], ['Shopping cart', undefined], ['Webhook', undefined], ['JWT token', undefined], ['Guardrails', undefined], ['Bank', undefined], ['Payments', undefined], ['Approve?', undefined], ['', undefined]]) assert.equal(to(label, group), door, label);
});
test('a hint names the page that opens', () => { assert.equal(says(go('assembly:repeater'), 'Submarine repeater'), 'Click to take apart: Submarine repeater.'); assert.equal(says(go('tech:gps'), 'it'), 'Click to read about it.'); assert.equal(says(go('tech:gps')), 'Click to read about the technology.'); assert.equal(says(go('stack:apple')), 'Click to open the company.'); assert.equal(says(go('tech:age-5')), 'Click to see all its technologies.'); });
test('doors open scenes with and without a name', () => { assert.deepEqual(go('links'), { scene: 'links', arg: '' }); assert.deepEqual(go('section:hq-apple'), { scene: 'section', arg: 'hq-apple' }); assert.equal(go(undefined), undefined); });
