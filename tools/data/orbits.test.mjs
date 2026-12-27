import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { orbits, present, reading, spread, working } from './orbits.mjs'; import { later, turned } from '../../src/core/orbit.js';

const own = JSON.parse(readFileSync(new URL('../../data/orbits.json', import.meta.url), 'utf8')), HOUR = 36e5, T0 = Date.parse(own.epoch), near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
const HEAD = 'OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY', line = (name, i, n, inc) => `${name},2000-000A,${new Date(T0).toISOString().slice(0, -1)},${n},.0001,${inc},${(i * 37) % 360},10,${(i * 53) % 360}`, csv = (name, count, n, inc) => [HEAD, ...Array.from({ length: count }, (_, i) => line(typeof name === 'string' ? name : name[i], i, n, inc))].join('\r\n');
const answers = { 'gps-ops': csv('GPS', 32, 2.0056, 55), galileo: csv('GAL', 30, 1.7, 56), geo: csv(own.satGroups[2].names, own.satGroups[2].count, 1.0027, .05), starlink: csv('STARLINK', 3000, 15.3, 53), 25544: csv('ISS', 1, 15.5, 51.6), 20580: csv('HST', 1, 15.3, 28.5) };
/** A network that has the public site and CelesTrak. It counts the questions. */
const web = (site, fail) => { const asked = []; return { asked, get: async url => { if (url.startsWith('https://site/')) { if (!site) return { ok: false, status: 404 }; if (site === 'down') throw new Error('no answer'); return { ok: true, status: 200, json: async () => site }; } asked.push(url); if (fail) return { ok: false, status: fail }; return { ok: true, status: 200, text: async () => answers[url.match(/=([^&]+)&FORMAT=csv$/)[1]] }; } }; };
const go = (net, now, said = []) => present({ own, site: 'https://site/', now, get: net.get, pause: 0, say: t => said.push(t) });

test('the turn of the Earth and the period of an orbit', () => {
  near(turned(Date.parse('2026-12-23T16:00:00Z')), 332.2084, .001); near(later([0, 0, 0, 42164], 23.9345)[2], 360, .1); near(later([51.6, 0, 0, 6795], 24)[1], -5, .3); // the plane of the ISS turns 5 degrees a day to the west
});
test('a row of CelesTrak becomes an orbit at the asked time', () => {
  const [o] = orbits([HEAD, 'ISS (ZARYA),1998-067A,2026-12-23T16:00:00.000000,15.5,.0004,51.63,82,100,52.32'].join('\n'), Date.parse('2026-12-23T16:00:00Z')); assert.equal(o.name, 'ISS (ZARYA)'); near(o.q[2], 152.32, 1e-6); near(o.q[3], 6795, 3);
  assert.throws(() => orbits('No GP data found', 0), /no column/);
});
test('satellites on their way up are left out, and a sample keeps the shares', () => {
  const s = (inc, a, n) => Array.from({ length: n }, (_, i) => ({ ecc: 0, q: [inc, i * 7 % 360, 0, a] })), list = working([...s(53, 6840, 600), ...s(43, 6860, 300), ...s(53, 6700, 3)]); assert.equal(list.length, 900); const p = spread(list, 90); assert.equal(p.length, 90); assert.equal(p.filter(o => o.q[0] === 53).length, 60);
});
test('a reading of less than a day is used again without a question', async () => { const net = web(own); assert.equal(await go(net, T0 + 23 * HOUR), own); assert.deepEqual(net.asked, []); });
test('after a day there is one question for each group, and the reading has the same form', async () => {
  const net = web(own), now = T0 + 25 * HOUR, d = await go(net, now); assert.equal(net.asked.length, 6); assert.equal(d.epoch, new Date(now).toISOString()); assert.deepEqual(Object.keys(d), Object.keys(own)); assert.deepEqual(d.satGroups.map(g => g.name), own.satGroups.map(g => g.name));
  assert.equal(d.sats.length, d.satGroups.reduce((n, g) => n + g.count, 0)); for (const [k, g] of d.satGroups.entries()) assert.ok(d.sats.slice(g.start, g.start + g.count).every(q => q[0] === k)); assert.equal(d.satGroups[3].inCatalogue, 3000);
});
test('the first answer that is not 200 ends the questions, and the next try waits six hours', async () => {
  const said = [], d = await go(web(own, 403), T0 + 25 * HOUR, said); assert.equal(d.epoch, own.epoch); assert.match(said[0], /HTTP 403 for GPS/); const net = web(own, 403); await go(net, T0 + 25 * HOUR); assert.equal(net.asked.length, 1);
  const soon = web(d); await go(soon, T0 + 30 * HOUR); assert.equal(soon.asked.length, 0); const then = web(d); await go(then, T0 + 32 * HOUR); assert.equal(then.asked.length, 6);
});
test('without the last reading of the public site, nobody asks CelesTrak; a new site may', async () => { const net = web('down'); assert.equal(await go(net, T0 + 99 * HOUR), own); assert.equal(net.asked.length, 0); const fresh = web(null); await go(fresh, T0 + 99 * HOUR); assert.equal(fresh.asked.length, 6); });
test('an answer with too few satellites is refused', () => { const sets = Object.fromEntries(own.satGroups.map(g => [g.name, []])); assert.throws(() => reading(own, sets, T0), /Only 0 satellites of GPS/); });
