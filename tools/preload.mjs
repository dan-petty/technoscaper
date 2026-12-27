// Writes the list of files that index.html asks for at once, so that the browser does not find them one after the other.
// usage: node tools/preload.mjs   (src/core/preload.test.mjs fails when the list is old)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), page = path.join(root, 'index.html'), map = JSON.parse(fs.readFileSync(page, 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
const web = name => map[name] || Object.entries(map).filter(([k]) => k.endsWith('/') && name.startsWith(k)).map(([k, v]) => v + name.slice(k.length))[0] || (/^https:/.test(name) ? name : null);
/** All files that a module needs before it can run, itself included. three.module.js loads one more file of its own package. */
export function needs(start) {
  const seen = new Set(), walk = f => {
    if (seen.has(f)) return; seen.add(f); if (/^https:/.test(f)) { if (f.endsWith('/three.module.js')) walk(f.replace('module', 'core')); return; }
    for (const [, name] of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/^(?:import\s+(?:[^'"]*?\sfrom\s+)?|export\s+(?:\*|\{[^}]*\})\s+from\s+)['"]([^'"\n]+)['"]/gm)) { const to = web(name) || path.posix.join(path.posix.dirname(f), name); walk(to); }
  }; for (const f of [start].flat()) walk(f); return [...seen];
}
/** The styles are loaded by name, and the globe is the first scene. */
export const first = () => needs(['src/app.js', ...fs.readdirSync(path.join(root, 'src/styles')).filter(f => f !== 'index.js').map(f => `src/styles/${f}`)]), globe = () => { const have = new Set(first()); return needs('src/scenes/world.js').filter(f => !have.has(f)); };
export const block = () => `<!-- preload: made by tools/preload.mjs -->\n${first().map(f => `<link rel="modulepreload" href="${f}">`).join('\n')}\n<script>/* the first page is the globe: ask for its files too */
if (/^(#world.*)?$/.test(location.hash) && !/[?&](scene=(?!world)|tour=)/.test(location.search)) {
  for (const href of ${JSON.stringify(globe())}) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }));
  window.early = {}; /* geo.ask takes the answers from here: Safari would load a file twice for <link rel="preload" as="fetch"> */
  for (const f of ['world.json', 'orbits.json', 'hubs.json', 'backbones.json', 'status.json', 'earth/index.json', 'places/index.json', 'companies/index.json', ...['wireless', 'wired', 'computing', 'software', 'basics', 'hardware', 'services'].map(f => \`tech/\${f}.json\`), ...['color', 'night'].map(f => \`earth/\${f}\${innerWidth < 900 ? '-s' : ''}.webp\`)]) (early['data/' + f] = fetch('data/' + f)).catch(() => {});
}
</script>\n<!-- /preload -->`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = fs.readFileSync(page, 'utf8'), b = block(), old = /<!-- preload: .*?<!-- \/preload -->/s, out = old.test(s) ? s.replace(old, () => b) : s.replace(/(<script type="importmap">.*?<\/script>\n)/s, (_, a) => `${a}${b}\n`); if (out !== s) fs.writeFileSync(page, out); console.log(`${first().length} files for every page, ${globe().length} more for the globe`); }
