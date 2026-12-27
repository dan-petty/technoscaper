import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { agent, edge, trip, tables, fill, spot, lines } from './you.js'; import { box } from '../core/doors.js';
const page = () => { const d = JSON.parse(readFileSync(new URL('../../data/diagrams/you.json', import.meta.url), 'utf8')); return { ...d, text: d.text.join('\n') }; };
const some = o => ({ ua: 'x', name: 'Firefox', version: '140', system: 'Linux', kind: 'computer', langs: ['en-US'], gpc: false, from: '', screen: '1 × 1', dense: 1, link: null, site: trip([]), lib: trip([]), font: trip([]), net: null, ...o });
test('the User-Agent text names the browser, the system and the device', () => {
  const W = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', M = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15';
  for (const [ua, touch, want] of [[W, 0, 'Chrome 143 Windows computer'], [`${W} Edg/143.0.0.0`, 0, 'Edge 143 Windows computer'], [`${W} OPR/125.0.0.0`, 0, 'Opera 125 Windows computer'], [M, 0, 'Safari 26 macOS computer'], [M, 5, 'Safari 26 iPadOS tablet'], ['Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', 0, 'Firefox 140 Linux computer'],
    ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', 5, 'Chrome 143 Android phone'], ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 5, 'Chrome 143 Android tablet'], ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1', 5, 'Chrome 143 iOS phone'], ['', 0, '   computer']]) { const a = agent(ua, touch); assert.equal([a.name, a.version, a.system, a.kind].join(' '), want, ua); }
});
test('the edge server that is nearest to the visitor gives the data center', () => { assert.equal(edge('cache-fra-etou8220116-FRA, cache-bur-kbur8200100-BUR'), 'BUR'); assert.equal(edge('something else'), ''); assert.equal(edge(null), ''); });
test('requests to one company become one line, and hidden times are not zero', () => {
  const e = (a, b, p = 'h2') => ({ requestStart: a, responseStart: b, nextHopProtocol: p, transferSize: 1000 }); assert.deepEqual(trip([e(10, 30), e(10, 20), e(10, 90)]), { n: 3, protocol: 'HTTP/2', wait: 20, kb: 3, hidden: false });
  assert.deepEqual(trip([e(0, 0, '')]), { n: 1, protocol: '', wait: null, kb: 0, hidden: true }); assert.equal(tables(some({ font: trip([e(0, 0, '')]) }))[2][1][2][1], '1 request, times hidden');
});
test('a text from outside does not get into the drawing', () => { const bad = 'x] --> evil[<b>'; const d = fill(page(), some({ ua: bad, system: bad, from: bad, link: { type: bad, speed: bad }, net: { ip: '2001:db8::1', holder: bad } })); assert.ok(!d.text.includes('evil')); assert.ok(d.tech.includes('ipv6')); assert.equal(d.doors.addr, 'tech:ipv6'); });
test('a phone is drawn as a phone, and a value that the browser hides is named as hidden', () => { const f = some({ kind: 'phone', link: { type: 'cellular' } }), d = fill(page(), f); assert.match(d.text, /device\[Your phone\]/); assert.equal(d.draw.device, 'phone'); assert.equal(d.draw.link, 'mast'); assert.equal(tables(f)[1][1][3][1], 'Not told by this browser'); });
test('a person in a diagram leads to the page about the reader', () => { for (const k of ['user', 'users']) assert.deepEqual(box('Users of the API', k), { scene: 'diagram', arg: 'you' }); });
test('the globe shows the network of the visitor and its carriers, or else says only that lines are near', () => {
  const nets = [['a', 'carrier', 100], ['b', 'carrier', 20], ['c', 'research', 5], ['d', 'carrier', 900]].map(([id, kind, d]) => ({ id, name: id.toUpperCase(), kind, d })), far = (_, n) => n.d, asn = { a: [1], b: [2], c: [3], d: [4] }, at = { lat: 1, lon: 2 };
  const near = lines(nets, asn, at, far, null); assert.deepEqual(near.list.map(n => n.id), ['b', 'a']); assert.match(near.why, /does not show that your requests use them/);
  const up = lines(nets, asn, at, far, { asn: 9, holder: 'Home Net', up: [4, 77, 1] }); assert.deepEqual(up.list.map(n => n.id), ['d', 'a']); assert.match(up.why, /Home Net connects to the networks below/);
  assert.deepEqual(lines(nets, asn, at, far, { asn: 3, holder: 'C', up: [3, 1] }).list.map(n => n.id), ['c', 'a']); assert.deepEqual(lines(nets, asn, null, far, null).list, []);
});
test('a time zone gives a rough place, and the numbers of the networks belong to networks of the map', () => {
  const d = JSON.parse(readFileSync(new URL('../../data/you.json', import.meta.url), 'utf8')), ids = new Set(JSON.parse(readFileSync(new URL('../../data/backbones.json', import.meta.url), 'utf8')).networks.map(n => n.id)); for (const [id, list] of Object.entries(d.asn)) { assert.ok(ids.has(id), id); assert.ok(list.every(Number.isInteger)); }
  assert.equal(new Set(Object.values(d.asn).flat()).size, Object.values(d.asn).flat().length); for (const [z, [lat, lon]] of Object.entries(d.zones)) assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180, z);
  assert.deepEqual(spot(d.zones, 'America/New_York', null), { lat: 40.71, lon: -74.01, from: 'from your time zone' }); assert.ok(spot(d.zones, 'Asia/Calcutta', null)); assert.equal(spot(d.zones, 'UTC', null), null); assert.equal(spot(d.zones, 'UTC', { place: { lat: 1, lon: 2 } }).from, 'from your public address');
});
