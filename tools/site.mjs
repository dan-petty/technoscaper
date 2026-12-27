// Makes the folder of the public site: node tools/site.mjs [folder]. The default folder is dist.
// It copies the files that the page reads, it writes the text pages (tools/pages.mjs), and it takes a new reading of the status feeds and, once a day, of the orbits. When no feed answers, the stored reading stays.
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { pages, TOPS } from './pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), files = ['index.html', 'src', 'data', 'assets', 'LICENSE', 'SOURCES.md'], skip = /\.test\.mjs$|^data\/earth\/tiles\.json$/, sign = ['index.html', 'src/app.js', 'data/world.json'];

/** Copies the site into the folder. It replaces an earlier site, and it refuses each other folder that is not empty. */
export async function site(out) {
  const inside = path.relative(out, root); if (!inside.startsWith('..') && !path.isAbsolute(inside)) throw new Error(`${out} holds the repository, so it cannot be the site folder.`);
  // A path that is no folder gives an error here, before anything is removed.
  const have = new Set(await readdir(out, { recursive: true }).catch(e => { if (e.code === 'ENOENT') return []; throw e; })), top = [...have].filter(f => !f.includes(path.sep));
  if (have.size && !(top.every(f => files.includes(f) || TOPS.includes(f)) && sign.every(f => have.has(path.normalize(f))))) throw new Error(`${out} holds other files, so it cannot be the site folder.`);
  await rm(out, { recursive: true, force: true });
  for (const [f, text] of await pages()) { const to = path.join(out, f); await mkdir(path.dirname(to), { recursive: true }); await writeFile(to, text); }
  for (const f of files) await cp(path.join(root, f), path.join(out, f), { recursive: true, filter: from => !skip.test(path.relative(root, from).replaceAll(path.sep, '/')) });
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const out = path.resolve(process.argv[2] || 'dist'); await site(out);
  const { status } = spawnSync(process.execPath, [path.join(root, 'tools/data/status.mjs'), path.join(out, 'data/status.json')], { stdio: 'inherit', timeout: 120_000 });
  if (status !== 0) { await cp(path.join(root, 'data/status.json'), path.join(out, 'data/status.json')); console.log('::warning title=No new status reading::The site keeps the stored reading.'); }
  spawnSync(process.execPath, [path.join(root, 'tools/data/orbits.mjs'), path.join(out, 'data/orbits.json')], { stdio: 'inherit', timeout: 480_000 }); // it writes the file only when all went well; until then the stored one stays
  console.log(`The site is in ${out}`);
}
