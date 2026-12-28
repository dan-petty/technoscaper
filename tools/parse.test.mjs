// Every script of the page must parse. A name that is declared twice stops the whole page, and a test that only reads the text does not see it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../src/', import.meta.url), files = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.js'));
test('every script of the page parses', () => {
  const code = 'const { SourceTextModule } = require("node:vm"), bad = []; for (const [name, text] of JSON.parse(require("node:fs").readFileSync(0, "utf8"))) try { new SourceTextModule(text, { identifier: name }); } catch (e) { bad.push(`${name}: ${e.message}`); } console.log(JSON.stringify(bad));';
  const out = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', code], { input: JSON.stringify(files.map(f => [f, readFileSync(new URL(f, root), 'utf8')])), encoding: 'utf8' });
  assert.ok(files.includes('app.js')); assert.equal(out.status, 0, out.stderr); assert.deepEqual(JSON.parse(out.stdout), []);
});
