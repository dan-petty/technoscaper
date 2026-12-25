import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { watches, fits, health, prometheus, recorded, base } from './health.js';
// The answers of a real Prometheus 3.17 to alerts and targets that were made up for this test.
const ALERTS = { status: 'success', data: { alerts: [
  { labels: { alertname: 'OrderErrorsHigh', job: 'orders', severity: 'critical' }, annotations: { summary: '12 % of the orders fail.' }, state: 'firing', activeAt: '2026-12-25T01:06:39.323552553Z', value: '1.2e+01' },
  { labels: { alertname: 'GatewaySlow', job: 'gateway', severity: 'warning' }, annotations: {}, state: 'pending', activeAt: '2026-12-25T01:06:39.323552553Z', value: '2.4e+00' },
  { labels: { alertname: 'Watchdog', severity: 'none' }, annotations: {}, state: 'firing', activeAt: '2026-12-25T01:06:39.323552553Z', value: '1e+00' }] } };
const UP = { status: 'success', data: { resultType: 'vector', result: [['gateway', '1'], ['orders', '1'], ['catalog', '1'], ['catalog', '0'], ['payments', '0']].map(([job, v]) => ({ metric: { __name__: 'up', instance: 'a.example.com:9090', job }, value: [1798160809.439, v] })) } };
const says = (body, status = 200) => ({ ok: status < 400, status, json: async () => body }), server = (alerts = ALERTS, up = UP) => { const asked = []; return { asked, ask: async (url, o) => { asked.push([String(url), o]); return /alerts$/.test(url) ? says(alerts) : says(up); } }; };
const one = (text, reading) => { const { list } = watches(text); return health(reading, list[0]); };

test('health lines are comments that name a box and its labels', () => {
  const { list, wrong } = watches('flowchart LR\n  gate --> shop\n  %% health gate {job="gateway", instance=~"a.*"}\n%%health shop{service!="old"}\n  %% a normal comment about health');
  assert.deepEqual(list, [{ id: 'gate', line: 3, match: [['job', '=', 'gateway'], ['instance', '=~', 'a.*']] }, { id: 'shop', line: 4, match: [['service', '!=', 'old']] }]); assert.deepEqual(wrong, []);
});
test('a health line that does not read says why and draws nothing', () => {
  for (const line of ['%% health gate', '%% health gate job="x"', '%% health gate {}', '%% health gate {job=x}', '%% health gate {job="x" instance="y"}', '%% health gate {job=~"("}']) { const { list, wrong } = watches(`flowchart LR\n${line}`); assert.deepEqual(list, [], line); assert.equal(wrong.length, 1, line); assert.equal(wrong[0].line, 2); assert.ok(wrong[0].why, line); }
  assert.equal(watches('%% health a {job="x"}\n%% health a {job="y"}').wrong[0].line, 2, 'a box has one line');
});
test('labels compare as in Prometheus: a label that is not there is empty, and a pattern covers all of the value', () => {
  const m = s => watches(`%% health a {${s}}`).list[0].match; assert.ok(fits({ job: 'api' }, m('job="api"'))); assert.ok(!fits({ job: 'api-2' }, m('job=~"api"'))); assert.ok(fits({ job: 'api-2' }, m('job=~"api.*"'))); assert.ok(fits({}, m('job=""'))); assert.ok(fits({}, m('job!="api"'))); assert.ok(!fits({ job: 'a' }, m('job!~"a|b"'))); assert.ok(fits({ job: 'a"b' }, m('job="a\\"b"')));
});
test('the state of a box comes from its alerts and its targets', async () => {
  const r = await prometheus('http://localhost:9090', server().ask).read();
  assert.deepEqual([one('%% health a {job="orders"}', r).level, one('%% health a {job="gateway"}', r).level, one('%% health a {job="catalog"}', r).level, one('%% health a {job="payments"}', r).level], ['problem', 'ok', 'warning', 'problem'], 'critical alert, pending alert, one of two targets is down, all targets are down');
  assert.equal(one('%% health a {job="mail"}', r).level, 'unknown', 'no alert and no target: never "ok"'); assert.equal(one('%% health a {job="orders"}', null).level, 'unknown', 'no reading: never "ok"');
  const h = one('%% health a {job="orders"}', r); assert.equal(h.since, Date.parse('2026-12-25T01:06:39.323Z')); assert.equal(h.text, '12 % of the orders fail.'); assert.equal(one('%% health a {job="catalog"}', r).text, '1 of 2 targets does not answer.');
});
test('an alert without a summary shows its name, and severity none changes nothing', async () => {
  const r = await prometheus('http://localhost:9090', server({ status: 'success', data: { alerts: [{ labels: { alertname: 'DiskFull', job: 'orders' }, state: 'firing', activeAt: '2026-12-25T01:00:00Z' }, { labels: { alertname: 'Watchdog', job: 'gateway', severity: 'none' }, state: 'firing', activeAt: '2026-12-25T01:00:00Z' }] } }).ask).read();
  assert.deepEqual([one('%% health a {job="orders"}', r).level, one('%% health a {job="orders"}', r).text, one('%% health a {job="gateway"}', r).level], ['warning', 'DiskFull', 'ok']);
});
test('the server gets two questions, without cookies and without the address of the page', async () => {
  const s = server(); await prometheus('https://prom.example.com/prometheus/', s.ask).read(); assert.deepEqual(s.asked.map(a => a[0]), ['https://prom.example.com/prometheus/api/v1/alerts', 'https://prom.example.com/prometheus/api/v1/query?query=up']); for (const [, o] of s.asked) { assert.equal(o.credentials, 'omit'); assert.equal(o.referrerPolicy, 'no-referrer'); assert.ok(o.signal); }
});
test('a failure says what happened', async () => {
  const fails = ask => prometheus('http://localhost:9090', ask).read().then(() => assert.fail('it must fail'), e => e.message);
  assert.match(await fails(async () => says({}, 401)), /401/); assert.match(await fails(async () => says({ hello: 1 })), /not the API of Prometheus/); assert.match(await fails(async () => { throw new TypeError('Failed to fetch'); }), /No answer/); assert.match(await fails(async () => { throw new DOMException('x', 'TimeoutError'); }), /8 seconds/); assert.match(await fails(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('<html>'); } })), /not the API of Prometheus/);
});
test('an answer that breaks off is late, not wrong', async () => {
  const late = async () => ({ ok: true, json: async () => { throw Object.assign(new Error('timed out'), { name: 'TimeoutError' }); } }), cut = async () => ({ ok: true, json: async () => { throw new TypeError('network error'); } }), page = async () => ({ ok: true, json: async () => { throw new SyntaxError('Unexpected token <'); } });
  await assert.rejects(prometheus('http://localhost:9090', late).read(), /did not answer in \d+ seconds/); await assert.rejects(prometheus('http://localhost:9090', cut).read(), /^Error: No answer/); await assert.rejects(prometheus('http://localhost:9090', page).read(), /not the API of Prometheus/);
});
test('an address is a web address without a password in it', () => {
  assert.equal(base(' localhost:9090 '), 'http://localhost:9090'); assert.equal(base('https://prom.example.com/x/?a=1#b'), 'https://prom.example.com/x'); assert.equal(base('prom.example.com'), 'https://prom.example.com');
  for (const a of ['', 'javascript:alert(1)', 'file:///etc/passwd', 'https://me:secret@prom.example.com', 'http://']) assert.throws(() => base(a), { message: /./ }, a);
  assert.throws(() => base('http://prom.example.com', true), /https/, 'a page over https cannot read http, except from this computer'); assert.equal(base('http://localhost:9090', true), 'http://localhost:9090'); assert.equal(base('http://127.0.0.1:9090', true), 'http://127.0.0.1:9090');
});
test('the recorded hour: each box is calm at the start and at the end, and the story is in order', () => {
  const file = JSON.parse(readFileSync(new URL('../../data/health/shop.json', import.meta.url))), { list, wrong } = watches(JSON.parse(readFileSync(new URL('../../data/diagrams/live-shop.json', import.meta.url))).text.join('\n')), hour = recorded(file), at = m => list.map(w => [w.id, health(hour.at(m), w).level]);
  assert.deepEqual(wrong, []); for (const m of [0, file.minutes]) assert.ok(at(m).every(([, l]) => l === 'ok'), `minute ${m}: ${JSON.stringify(at(m))}`);
  const seen = new Set(Array.from({ length: file.minutes + 1 }, (_, m) => at(m).map(([, l]) => l)).flat()); assert.deepEqual([...seen].sort(), ['ok', 'problem', 'unknown', 'warning'], 'the hour shows every state');
  const story = file.story.map(s => s.minute); assert.deepEqual(story, [...story].sort((a, b) => a - b)); assert.ok(at(file.show).some(([, l]) => l === 'problem'), 'it opens at a minute with a problem');
  for (const a of file.alerts) { assert.ok(list.some(w => fits(a.labels, w.match)), `${a.labels.alertname}: no box has these labels`); assert.ok(a.from < a.to && a.to < file.minutes); assert.ok(a.annotations.summary.length <= 40, a.annotations.summary); } for (const t of file.targets) assert.match(t.labels.instance, /\.example\.com:\d+$/, 'made-up names only');
});
