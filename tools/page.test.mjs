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
