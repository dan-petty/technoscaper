import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), json = f => JSON.parse(read(f)), page = read('index.html');

test('the description of the page and the README give the present number of companies and technologies', () => {
  const companies = json('data/companies/index.json').companies.length, technologies = readdirSync(new URL('../data/tech', import.meta.url)).filter(f => f.endsWith('.json')).reduce((n, f) => n + Object.keys(json(`data/tech/${f}`).items).length, 0);
  const text = page.match(/<meta name="claude:search" content="([^"]*)"/)[1], table = read('README.md');
  assert.equal(+text.match(/(\d+) companies/)[1], companies); assert.equal(+text.match(/(\d+) technologies/)[1], technologies);
  assert.equal(+table.match(/The technology of (\d+) companies/)[1], companies); assert.equal(+table.match(/\| (\d+) technologies\./)[1], technologies);
});

test('the page loads its stylesheet once more when the first load fails', () => {
  const { onerror, href } = page.match(/<link rel="stylesheet" (?<href>href="src\/app\.css")(?: onerror="(?<onerror>[^"]*)")?>/).groups;
  assert.ok(href); assert.ok(onerror, 'no onerror'); const link = { href: 'src/app.css' }; link.onerror = Function(onerror);
  link.onerror(); assert.equal(link.href, 'src/app.css?again'); assert.equal(link.onerror, null);
});

test('a zoom gesture does not zoom the window while the page loads, nor over the drawing', () => {
  const code = page.match(/<script>(\/\* A zoom gesture.*?)<\/script>/s)[1]; assert.ok(page.indexOf(code) < page.search(/<link rel="(stylesheet|preconnect|modulepreload)"/), 'it waits for another file');
  const turn = ({ data = { ready: '1' }, scale = 1, over = 'text', ctrlKey = true, deltaY = -5 }) => { let on, held = false, ended = false; const window = { visualViewport: { scale } }; Function('addEventListener', 'window', 'document', code)((_, f, o) => { assert.deepEqual(o, { passive: false, capture: true }); on = f; }, window, { documentElement: { dataset: data } }); on({ ctrlKey, deltaY, target: { closest: () => over === 'drawing' }, preventDefault() { held = true; }, stopImmediatePropagation() { ended = true; } }); return { held, ended }; };
  const held = { held: true, ended: false }, free = { held: false, ended: false };
  assert.deepEqual(turn({ data: {} }), held); assert.deepEqual(turn({ over: 'drawing' }), held); assert.deepEqual(turn({}), free); assert.deepEqual(turn({ data: { failed: '1' } }), free); assert.deepEqual(turn({ data: {}, ctrlKey: false }), free);
  assert.deepEqual(turn({ over: 'drawing', scale: 1.5, deltaY: 5 }), { held: false, ended: true }); assert.deepEqual(turn({ over: 'drawing', scale: 1.5 }), held);
});
