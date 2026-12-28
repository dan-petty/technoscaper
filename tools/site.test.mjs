import test from 'node:test'; import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, writeFile, mkdir, rm, stat } from 'node:fs/promises'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { site } from './site.mjs'; import { TOPS } from './pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), list = async dir => (await readdir(dir, { recursive: true, withFileTypes: true })).filter(f => f.isFile()).map(f => path.relative(dir, path.join(f.parentPath, f.name)).replaceAll(path.sep, '/'));

test('the site folder holds the page, its modules and its data, and nothing else', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'site-')), out = path.join(dir, 'dist');
  try {
    await site(out); await writeFile(path.join(out, 'src/old.js'), 'from an earlier run'); await site(out);
    const have = await list(out), names = new Set(have);
    for (const f of ['index.html', 'src/app.js', 'src/app.css', 'data/world.json', 'data/orbits.json', 'data/status.json', 'assets/preview.jpg', 'machine/cray/index.html', 'LICENSE', 'SOURCES.md']) assert.ok(names.has(f), `${f} is missing`);
    assert.deepEqual([...new Set(have.map(f => f.split('/')[0]))].sort(), ['LICENSE', 'SOURCES.md', 'assets', 'data', 'index.html', 'src', ...TOPS].sort());
    assert.deepEqual(have.filter(f => /\.test\.|\/\.|^\.|\/old\.js$/.test(f)), []);
    // The picture of a shared link is on the site: its address is in the head of the page.
    const page = await readFile(path.join(out, 'index.html'), 'utf8'), [, home] = page.match(/rel="canonical" href="([^"]+)"/), [, image] = page.match(/property="og:image" content="([^"]+)"/);
    assert.ok(image.startsWith(home) && names.has(image.slice(home.length)), `${image} is not on the site`);
    // Each module that a module of the page names is there too.
    for (const f of have.filter(f => /\.m?js$/.test(f))) for (const [, to] of (await readFile(path.join(out, f), 'utf8')).matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"$]+\.m?js)['"]/g)) assert.ok(names.has(path.posix.join(path.posix.dirname(f), to)), `${f} needs ${to}`);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('a folder that holds the repository or other files is refused and stays as it is', async () => {
  for (const bad of [root, path.dirname(path.resolve(root))]) await assert.rejects(site(bad), /holds the repository/);
  assert.ok((await stat(path.join(root, 'index.html'))).isFile());
  const dir = await mkdtemp(path.join(os.tmpdir(), 'site-'));
  try {
    const note = path.join(dir, 'notes.txt'); await writeFile(note, 'mine'); await assert.rejects(site(dir), /holds other files/);
    await assert.rejects(site(note), { code: 'ENOTDIR' }); assert.equal(await readFile(note, 'utf8'), 'mine');
    const other = path.join(dir, 'other'); await mkdir(path.join(other, 'src'), { recursive: true }); await writeFile(path.join(other, 'src/main.c'), 'mine'); await writeFile(path.join(other, 'LICENSE'), 'mine');
    await assert.rejects(site(other), /holds other files/); assert.deepEqual((await list(other)).sort(), ['LICENSE', 'src/main.c']);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
