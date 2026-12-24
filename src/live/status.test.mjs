// node --test src/live/status.test.mjs  (samples are short copies of real answers, read on 2026-12-23)
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, clean, kinds, load, noFeed, parsers, poll, providers, read, readAll, unread } from './status.js';

const page = (indicator, incidents = [], components = []) => ({ page: { name: 'X' }, status: { indicator, description: 'All Systems Operational' }, incidents, components });
const answer = (body, status = 200) => async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const by = id => providers.find(p => p.id === id), ams = by('ams-ix'), NOW = Date.parse('2026-12-23T20:00:00Z');

test('Statuspage: level, incidents and parts', () => {
  assert.deepEqual(parsers.statuspage(page('none')), { level: 'ok', text: 'All systems normal.', title: undefined });
  const bunny = parsers.statuspage(page('none', [{ name: 'Degraded Storage Performance in Frankfurt Region', impact: 'minor', status: 'identified' }]));
  assert.equal(bunny.level, 'minor', 'an open incident is not "ok", also when the page says so'); assert.equal(bunny.title, 'Degraded Storage Performance in Frankfurt Region');
  const akamai = parsers.statuspage(page('none', [{ name: 'Advisory', impact: 'none', status: 'identified' }])); assert.equal(akamai.level, 'ok'); assert.match(akamai.text, /1 open notice/);
  assert.equal(parsers.statuspage(page('none', [{ name: 'Old', impact: 'major', status: 'resolved' }])).level, 'ok');
  const cf = parsers.statuspage(page('minor', [], [{ name: 'ABQ', status: 'partial_outage' }, { name: 'AMS', status: 'operational' }, { name: 'Group', group: true, status: 'partial_outage' }])); assert.match(cf.text, /1 of 2 parts not normal/);
  assert.equal(parsers.statuspage(page('major')).level, 'major'); assert.equal(parsers.statuspage(page('critical')).level, 'down'); assert.equal(parsers.statuspage(page('maintenance')).level, 'maintenance');
  const three = [{ id: 'a', status: 'degraded_performance' }, { id: 'b', status: 'under_maintenance' }, { id: 'c', status: 'operational' }], during = status => parsers.statuspage({ ...page('minor', [], three), scheduled_maintenances: [{ status, components: [{ id: 'b' }] }] }).text;
  assert.equal(during('in_progress'), 'Minor problem. 1 of 3 parts not normal. Planned work on 1 part.', 'planned work is not counted as a fault'); assert.equal(during('scheduled'), 'Minor problem. 2 of 3 parts not normal.', 'Cloudflare: "under_maintenance" without a running maintenance is not planned work');
  assert.equal(parsers.statuspage(page('none', [], [{ status: 'partial_outage' }, { status: 'operational' }])).level, 'minor', 'a bad part is not "ok", also when the page says so'); assert.equal(parsers.statuspage(page('none', [], [{ status: 'under_maintenance' }])).level, 'ok');
  assert.throws(() => parsers.statuspage(page('purple'))); assert.throws(() => parsers.statuspage({}));
});
test('status.io, Instatus, Better Stack, Cachet, Cogent', () => {
  const io = code => ({ result: { status_overall: { status: 'Operational', status_code: code }, status: [{ name: 'API', status_code: code }] } });
  assert.deepEqual([100, 200, 300, 400, 500, 600].map(c => parsers.statusio(io(c)).level), ['ok', 'maintenance', 'minor', 'major', 'down', 'major']); assert.throws(() => parsers.statusio(io(150)));
  const zoom = (...states) => { const d = io(100); d.result.incidents = [{ name: 'Zoom issue', current_active: true, messages: states.map(status => ({ status })) }]; return parsers.statusio(d); };
  assert.deepEqual(zoom(300, 100), { level: 'ok', text: 'All systems normal. 1 open notice.', title: 'Zoom issue' }); assert.equal(zoom(300).level, 'minor', 'an open incident is not "ok"');
  assert.equal(parsers.instatus({ page: { name: 'Gcore', status: 'UP' }, activeMaintenances: [{ name: 'Tokyo', status: 'NOTSTARTEDYET' }] }).level, 'ok');
  assert.equal(parsers.instatus({ page: { status: 'HASISSUES' }, activeIncidents: [{ name: 'DNS', impact: 'MAJOROUTAGE' }] }).level, 'major'); assert.equal(parsers.instatus({ page: { status: 'UP' }, activeIncidents: [{ name: 'DNS', impact: 'PARTIALOUTAGE' }] }).level, 'minor'); assert.throws(() => parsers.instatus({ page: {} }));
  const quad9 = parsers.betterstack({ data: { attributes: { aggregate_state: 'maintenance' } }, included: [{ type: 'status_report', attributes: { title: 'Quad9 No Longer Serving French Users', aggregate_state: 'maintenance' } }] });
  assert.equal(quad9.level, 'maintenance'); assert.doesNotMatch(quad9.text, /planned work/i); assert.equal(quad9.title, 'Quad9 No Longer Serving French Users'); assert.throws(() => parsers.betterstack({ data: {} }));
  const ix = (...s) => ({ data: s.map((status, i) => ({ id: i, name: `Route Servers ${i}`, status })) });
  assert.equal(parsers.cachet(ix(1, 1, 1)).level, 'ok'); assert.equal(parsers.cachet(ix(1, 1, 1, 1, 3)).level, 'minor'); assert.equal(parsers.cachet(ix(4, 4, 1)).level, 'major'); assert.throws(() => parsers.cachet(ix())); assert.throws(() => parsers.cachet(ix(1, 9)));
  const cogent = (net, dns) => ({ data: { net_status: net, dns_status: dns, net_description: 'Fiber cut in Ohio.', dns_description: 'Normal' } });
  assert.deepEqual(parsers.cogent(cogent('Normal', 'Normal')), { level: 'ok', text: 'Network and DNS normal.', title: undefined }); assert.equal(parsers.cogent(cogent('Degraded', 'Normal')).title, 'Degraded. Fiber cut in Ohio.'); assert.equal(parsers.cogent(cogent('Outage', 'Normal')).level, 'major'); assert.throws(() => parsers.cogent({ data: {} }));
});
test('clouds: Google, Amazon, Hetzner', () => {
  const g = (end, status_impact) => ({ begin: '2026-10-20T06:00:00+00:00', ...(end && { end }), status_impact, external_desc: 'Multiple services in europe-west2.' });
  assert.equal(parsers.google([g('2026-10-20T12:08:00+00:00', 'SERVICE_OUTAGE')]).level, 'ok'); assert.equal(parsers.google([g(null, 'SERVICE_DISRUPTION')]).level, 'minor'); assert.equal(parsers.google([g(null, 'SERVICE_OUTAGE')]).level, 'major'); assert.throws(() => parsers.google([])); assert.throws(() => parsers.google({}));
  const item = (title, guid) => `<item><title><![CDATA[${title}]]></title><guid isPermaLink="false">https://status.aws.amazon.com/#${guid}</guid><description><![CDATA[x]]></description></item>`, rss = s => `<?xml version="1.0"?><rss version="2.0"><channel>${s}</channel></rss>`;
  const aws = parsers.aws(rss(item('Service disruption: Increased Error Rates', 'multipleservices-me-central-1_1789468030') + item('Service impact: Increased Error Rates', 'multipleservices-me-central-1_1772374140'))); assert.equal(aws.level, 'major'); assert.match(aws.text, /1 open event/);
  assert.equal(parsers.aws(rss(item('Service is operating normally: [RESOLVED] Errors', 'ec2-us-east-1_2') + item('Service disruption: Errors', 'ec2-us-east-1_1'))).level, 'ok'); assert.equal(parsers.aws(rss('')).level, 'ok'); assert.throws(() => parsers.aws('<html>sign in</html>'));
  const entry = (title, start, end = '') => `<entry><title>${title}</title><content type="xhtml"><p>Start: ${start}</p>${end && `<p>Ends on: ${end}</p>`}</content></entry>`, feed = s => `<feed xmlns="http://www.w3.org/2005/Atom">${s}</feed>`;
  const h = parsers.hetzner(feed(entry('Fault of vSwitch coupling', '2026-11-25T14:18:00+00:00') + entry('Helsinki', '2026-12-29T12:00:00+00:00', '2026-12-29T15:00:00+00:00') + entry('Done', '2026-12-01T12:00:00+00:00', '2026-12-01T15:00:00+00:00')), NOW); assert.equal(h.level, 'unknown'); assert.match(h.text, /^1 open notice\./);
  assert.equal(parsers.hetzner(feed(''), NOW).level, 'ok'); assert.throws(() => parsers.hetzner('', NOW));
});
test('satellites: GPS and Galileo', () => {
  const gps = (forecast = '', advisory = '') => `UNCLASSIFIED\nGPS OPERATIONAL ADVISORY        357.OA1\nB. BLOCK II : PRNS  2,  3,  5,  6,  7,  8,  9, 10, 12, 15, 16, 17, 19, 22\n   PLANE    : SLOT D1, E1\n   BLOCK II : PRNS 24, 25, 26, 27, 29, 30, 31, 32\nC. BLOCK III: PRNS  1,  4, 11, 13, 14, 18, 20, 21, 23, 28\n   PLANE    : SLOT D2\n2. CURRENT ADVISORIES AND FORECASTS :\nA. FORECASTS:           FOR SEVEN DAYS AFTER EVENT CONCLUDES.\nNANU          MSG DATE/TIME\n${forecast}\nB. ADVISORIES:\nNANU          MSG DATE/TIME\n${advisory}\nC. GENERAL:\n2014038       240852Z APR 2014         GENERAL      /-/\n`;
  assert.deepEqual(parsers.gps(gps()), { level: 'ok', text: '32 satellites in service. No outage notice.' }); assert.match(parsers.gps(gps('2026105       251657Z NOV 2026   06    FCSTDV   337/1600-338/0400')).text, /1 forecast notice/); assert.equal(parsers.gps(gps('', '2026104       220940Z NOV 2026   21    UNUSUFN  326/0937-/')).level, 'minor'); assert.throws(() => parsers.gps('<html></html>'));
  const row = (n, s, t = '') => `<tr class="x"><td>GSAT0${n}</td><td>E01</td><td>PHM</td><td> ${s} </td><td></td><td>${t}</td><td></td></tr>`, table = extra => `<table>${Array.from({ length: 22 }, (_, i) => row(200 + i, 'USABLE')).join('')}${extra}</table>`;
  assert.equal(parsers.galileo(table(row(100, 'NOT USABLE', 'GENERAL'))).level, 'ok'); assert.deepEqual(parsers.galileo(table(row(109, 'NOT USABLE', 'UNP_UNUFN'))), { level: 'minor', text: '22 of 23 satellites usable. Out of service by notice: GSAT0109.' }); assert.throws(() => parsers.galileo('<table></table>'));
});
test('world signals: space weather, cable alarms, countries', () => {
  const now = (r, s, g) => ({ 0: { R: { Scale: r }, S: { Scale: s }, G: { Scale: g } } }); assert.equal(parsers.scales(now('0', '0', '0')).level, 'ok'); assert.equal(parsers.scales(now('0', '0', '1')).level, 'minor'); assert.equal(parsers.scales(now('3', '0', '1')).level, 'major'); assert.throws(() => parsers.scales(now(null, '0', '0')));
  assert.equal(parsers.scales(now('0', '0', '1')).text, 'Geomagnetic storm: minor (G1). Radio blackout: none (R0). Radiation storm: none (S0). The scales go from 0 to 5.', 'the raised scale comes first, and 0 is called none'); assert.equal(parsers.scales(now('0', '0', '0')).text, 'Radio blackout: none (R0). Radiation storm: none (S0). Geomagnetic storm: none (G0). The scales go from 0 to 5.'); assert.match(parsers.scales(now('5', '4', '1')).text, /^Radio blackout: extreme \(R5\)\. Radiation storm: severe \(S4\)\. Geomagnetic storm: minor \(G1\)\./);
  const kp = Kp => parsers.kp([{ time_tag: '2026-12-23T15:00:00', Kp }]); assert.deepEqual([4.33, 4.67, 6.67].map(k => kp(k).level), ['ok', 'minor', 'major']); assert.match(kp(4.33).text, /Kp 4\.3 of 9, below a storm, in the three hours from 2026-12-23 15:00 UTC\./); assert.throws(() => kp('4')); assert.throws(() => parsers.kp([]));
  assert.equal(parsers.cables({ data: [] }).level, 'unknown', 'no alarm does not prove that the cables work'); assert.equal(parsers.cables({ data: [{ cable_name: 'ARCOS', check: 'refuted', confirmed: false }] }).level, 'unknown'); assert.equal(parsers.cables({ data: [{ cable_name: 'FLAG', check: 'witnessed', confirmed: true }] }).level, 'minor'); assert.throws(() => parsers.cables({ error: 'x' }));
  const c = (level, ongoing = true) => ({ cc: 'TD', level, ongoing }); assert.equal(parsers.countries({ data: [c('minor')] }).level, 'minor'); assert.equal(parsers.countries({ data: [c('outage'), c('minor')] }).level, 'major'); assert.equal(parsers.countries({ data: [c('outage', false)] }).level, 'unknown');
});
test('a failed or broken feed is "unknown", never "ok"', async () => {
  const bad = { 'no network': async () => { throw new TypeError('Failed to fetch'); }, 'error 503': answer(page('none'), 503), 'HTML': answer('<!doctype html><title>Sign in</title>'), 'cut JSON': answer('{"status":{"indicator":"no'), 'null': answer('null'), 'other form': answer({ ok: true }), 'empty': answer('') };
  for (const [name, get] of Object.entries(bad)) for (const p of providers.filter(p => p.terms !== 'restricted')) { const r = await read(p, { get }); assert.equal(r.level, 'unknown', `${p.id}: ${name}`); assert.equal(r.live, true); assert.ok(r.text); }
  const slow = await read(ams, { wait: .02, get: (u, { signal }) => new Promise((_, no) => { const t = setTimeout(no, 5000); signal.onabort = () => { clearTimeout(t); no(signal.reason); }; }) }); assert.equal(slow.level, 'unknown');
});
test('text from outside is plain and short', async () => {
  const r = await read(ams, { get: answer(page('major', [{ name: '<img src=x onerror=alert(1)>Fiber &lt;b&gt;cut&lt;/b&gt;\u202e &amp; <script>alert(2)</script>' + 'x'.repeat(400), impact: 'major', status: 'investigating' }])) });
  assert.equal(r.level, 'major'); assert.doesNotMatch(r.text, /[<>\u202e\n]/); assert.match(r.text, /Fiber cut & alert\(2\)/); assert.equal(r.text.length, 200);
  assert.equal(clean('a\u0000b\n\tc &#60;i&#62;d&#x3c;/i&#x3e; &bogus; &#99999999;'), 'a b c d &bogus; &#99999999;'); assert.ok(clean('\u{1F600}'.repeat(300)).length <= 200); assert.equal(clean(null), '');
  const t0 = process.cpuUsage(); clean('<'.repeat(1e6)); assert.ok(process.cpuUsage(t0).user < 5e5); // processor time, in microseconds: a busy computer does not change it
});
test('a record has a fixed form, and the link comes from our list', async () => {
  const r = await read(ams, { get: answer({ ...page('none'), page: { url: 'javascript:alert(1)' } }) });
  assert.deepEqual(Object.keys(r), ['id', 'name', 'kind', 'level', 'text', 'url', 'at', 'live']); assert.equal(r.url, 'https://status.ams-ix.net/'); assert.ok(Math.abs(Date.parse(r.at) - Date.now()) < 5000);
});
test('the snapshot stores no words of a provider without an open licence', async () => {
  const get = answer(page('major', [{ name: 'Their own words', impact: 'major', status: 'investigating' }])); assert.doesNotMatch((await read(ams, { get, live: false })).text, /own words/); assert.match((await read(ams, { get })).text, /own words/);
  let asked = 0; const r = await read(by('aws'), { get: async () => { asked++; } }); assert.equal(asked, 0); assert.equal(r.level, 'unknown'); assert.equal(r.live, false);
});
test('the lists are complete', () => {
  const all = [...providers, ...noFeed]; assert.equal(new Set(all.map(p => p.id)).size, all.length);
  for (const p of all) { assert.ok(kinds[p.kind], p.id); assert.match(p.url, /^https:\/\//); assert.ok(p.lat === null ? p.lon === null : Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180, p.id); }
  for (const p of providers) { assert.ok(parsers[p.format], p.id); assert.match(p.feed, /^https:\/\//); assert.ok(['open', 'public', 'restricted'].includes(p.terms)); } for (const p of noFeed) assert.ok(p.why);
});
test('load gives the snapshot first, then live records; poll does not ask twice in five minutes', async t => {
  const real = globalThis.fetch, at = '2026-12-23T19:00:00.000Z'; let asked = 0, up = false; t.after(() => { globalThis.fetch = real; });
  const stored = { records: [{ id: 'ams-ix', level: 'ok', text: 'All systems normal.', at }, { id: 'gps', level: 'ok', text: '32 satellites in service.', at }, { id: 'npm', level: 'great', text: '<b>x</b>', at }, { id: 'nobody', level: 'ok', text: '', at }] };
  globalThis.fetch = async url => { if (String(url).endsWith('status.json')) return Response.json(stored); asked++; if (!up) throw new TypeError('blocked'); if (String(url).includes('ams-ix')) return Response.json(page('major')); throw new TypeError('down'); };
  up = true; const stop = new AbortController(), live = Promise.withResolvers(), first = await load('data/', { signal: stop.signal, onUpdate: live.resolve }), get = (l, id) => l.find(r => r.id === id);
  assert.equal(first.length, providers.length); assert.deepEqual([get(first, 'ams-ix').live, get(first, 'ams-ix').at, get(first, 'ams-ix').level], [false, at, 'ok']); assert.equal(get(first, 'npm').level, 'unknown'); assert.equal(get(first, 'npm').text, 'x'); assert.equal(get(first, 'github').level, 'unknown');
  const next = await live.promise; assert.deepEqual([get(next, 'ams-ix').level, get(next, 'ams-ix').live], ['major', true]); assert.equal(get(next, 'github').level, 'unknown'); assert.equal(get(next, 'github').live, true); assert.deepEqual([get(next, 'gps').level, get(next, 'gps').live], ['ok', false]);
  const n = asked; await poll(); await poll({ signal: stop.signal, onUpdate() {} }); assert.equal(asked, n); assert.equal(n, providers.filter(p => p.cors && p.terms !== 'restricted').length); stop.abort();
});
test('a page that may not fetch keeps the snapshot; a hidden page does not ask', async t => {
  const real = globalThis.fetch, at = '2026-12-23T19:00:00.000Z'; t.after(() => { globalThis.fetch = real; delete globalThis.document; }); let asked = 0;
  globalThis.fetch = async url => { if (String(url).endsWith('status.json')) return Response.json({ records: [{ id: 'ams-ix', level: 'ok', text: 'All systems normal.', at }] }); asked++; throw new TypeError('blocked by policy'); };
  const fresh = await import('./status.js?fresh'), doc = globalThis.document = Object.assign(new EventTarget(), { visibilityState: 'hidden' }); let told = 0;
  const first = await fresh.load('data/', { onUpdate: () => told++ }); await new Promise(r => setTimeout(r, 30)); assert.equal(asked, 0); assert.equal(first.find(r => r.id === 'ams-ix').level, 'ok');
  doc.visibilityState = 'visible'; doc.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 60)); assert.ok(asked > 20); assert.equal(told, 0);
});
test('one slow feed does not hold back the others', async t => {
  const real = globalThis.fetch, stop = new AbortController(), late = Promise.withResolvers(), seen = Promise.withResolvers(); t.after(() => { globalThis.fetch = real; stop.abort(); });
  globalThis.fetch = async url => { if (String(url).endsWith('status.json')) return Response.json({ records: [] }); if (String(url).includes('ams-ix')) { await late.promise; return Response.json(page('none')); } if (String(url).includes('noaa-scales')) return Response.json({ 0: { R: { Scale: '0' }, S: { Scale: '0' }, G: { Scale: '1' } } }); throw new TypeError('down'); };
  const fresh = await import('./status.js?slow'), wait = setTimeout(() => { seen.resolve(null); late.resolve(); }, 3000), get = (l, id) => l.find(r => r.id === id);
  await fresh.load('data/', { signal: stop.signal, onUpdate: l => { if (get(l, 'space-weather').live) seen.resolve(l); } });
  const l = await seen.promise; clearTimeout(wait); assert.ok(l, 'the readings come before the slow feed answers'); assert.deepEqual([get(l, 'space-weather').level, get(l, 'ams-ix').live], ['minor', false]); late.resolve();
});
test('the stored snapshot has a record for each provider', async () => {
  const { readFile } = await import('node:fs/promises'), d = JSON.parse(await readFile(new URL('../../data/status.json', import.meta.url), 'utf8')); assert.deepEqual(d.records.map(r => r.id), providers.map(p => p.id));
  for (const r of d.records) { assert.ok([...LEVELS, 'unknown'].includes(r.level)); assert.equal(r.live, false); assert.ok(r.text && r.text.length <= 200 && !/[<>]/.test(r.text)); assert.ok(!isNaN(Date.parse(r.at))); }
});
test('readAll keeps the order', async () => assert.deepEqual((await readAll(providers, { get: async () => { throw new Error(); } })).map(r => r.id), providers.map(p => p.id)));
test('a record without a reading says so', async () => { const at = id => providers.find(p => p.id === id); assert.equal(unread(await read(at('aws'))), 'never'); assert.equal(unread(await read(at('npm'), { get: async () => { throw new Error('off'); } })), 'failed'); assert.equal(unread({ level: 'ok', text: 'All systems normal.' }), null); });
