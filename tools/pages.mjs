// The text pages of the site, one for each machine, technology, company, place and diagram, and a list of all pages. tools/site.mjs calls it when it makes the site folder.
// A search engine and a shared link see one address for each thing. Each page has the words and the sources of its drawing, and a link to the drawing.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { catalogue } from '../src/parts/index.js'; import { FOLDER, pageOf, mistake } from '../src/core/pages.js'; import { APART, ABOUT, go } from '../src/core/doors.js'; import { library, years } from '../src/core/tech.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = f => path.join(root, f), json = f => JSON.parse(fs.readFileSync(at(`data/${f}.json`), 'utf8')), there = f => fs.existsSync(at(f));
export const HOME = fs.readFileSync(at('index.html'), 'utf8').match(/rel="canonical" href="([^"]+)"/)[1];
const SUITS = Object.fromEntries([...fs.readFileSync(at('src/scenes/index.js'), 'utf8').matchAll(/id: '(\w+)', name: '[^']+', suits: '(\w+)'/g)].map(([, id, s]) => [id, s]));
const KIND = { assembly: ['Machine', 'Machines'], tech: ['Technology', 'Technologies'], stack: ['Company', 'Companies'], section: ['Place', 'Places'], diagram: ['Diagram', 'Diagrams'] };
const LAYERS = [['product', 'Products'], ['data', 'Models and data'], ['platform', 'Platform software'], ['hardware', 'Hardware'], ['sites', 'Sites'], ['network', 'Network'], ['energy', 'Energy']], PROOF = { confirmed: 'Checked by others.', differs: 'Sources differ.', claim: 'Company claim, not confirmed.' };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = u => { if (!/^https?:\/\//.test(u || '')) throw new Error(`not a web address: ${u}`); return esc(u); };
const drawing = (scene, arg) => `#${[scene, SUITS[scene], arg].filter(Boolean).join('-')}`, up = '../../';
/** A link to the text page of a door, or to its drawing when it has no page. */
const link = (door, name) => { const { scene, arg } = go(door), p = pageOf(scene, arg); return `<a href="${up}${esc(p || drawing(scene, arg))}">${esc(name)}</a>`; };
const p = s => (s ? `<p>${esc(s)}</p>` : ''), list = l => (l.length ? `<ul>\n${l.map(x => `<li>${x}</li>`).join('\n')}\n</ul>` : ''), part = (title, body) => (body ? `<h2>${title}</h2>\n${body}` : '');
const sources = refs => part('Sources', list([...new Map(refs.filter(r => r?.url).map(r => [r.url, r])).values()].map(r => `<a href="${url(r.url)}" rel="noopener">${esc(r.title)}</a>${r.publisher ? `, ${esc(r.publisher)}` : ''}`)));
/** At most so many letters, cut after a sentence or a word. */
export const short = (s, n = 160) => { if (s.length <= n) return s; const cut = s.slice(0, n + 1), dot = cut.lastIndexOf('. '); return dot > n * .5 ? cut.slice(0, dot + 1) : `${cut.slice(0, cut.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '')}\u2026`; };
const picture = (scene, id) => { const f = `assets/share/${FOLDER[scene]}-${id}.jpg`; return there(f) ? f : null; };

/** All pages as { path, scene, id, name, what, image, body }. */
export async function things() {
  const out = [], ways = json('ways'), put = (scene, arg, name, what, image, body, id = arg) => out.push({ path: pageOf(scene, arg), scene, arg, id, name, what, image, body });
  const back = (w = {}, skip) => part('Where it appears', ['inside', 'diagrams', 'signals', 'companies', 'places'].flatMap(k => w[k] || []).length ? list(['inside', 'diagrams', 'signals', 'companies', 'places'].flatMap(k => w[k] || []).filter(([d]) => d !== skip).map(([d, n]) => link(d, n))) : '');
  const lib = await library(async f => json(f)), known = new Map(json('diagrams/index').diagrams.map(d => [d.id, d.name]));
  for (const { id, name } of catalogue) {
    const { meta } = await import(`../src/parts/${id}.js`), notes = there(`data/parts/${id}.json`) ? json(`parts/${id}`) : { parts: {}, refs: [] }, about = ABOUT[id] && lib.get(ABOUT[id]);
    put('assembly', id, name, meta.caption, picture('assembly', id), `${about ? `<p>The technology: ${link(`tech:${about.id}`, about.name)}.</p>` : ''}${part('Its parts', Object.keys(notes.parts).length ? `<dl>\n${Object.entries(notes.parts).map(([n, x]) => `<dt>${esc(n)}</dt><dd>${p(x.why)}${p(x.fact?.text)}</dd>`).join('\n')}\n</dl>` : '')}${back(ways.machines[id])}${sources([...notes.refs, ...(notes.refs.length ? [] : (meta.source || []).map(u => ({ url: u, title: u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] })))])}`);
  }
  const REL = { earlier: 'Before it', later: 'After it', instead: 'In place of it', madeOf: 'It uses', usedBy: 'Used by' }, number = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 });
  for (const x of lib.values()) {
    const machine = APART[x.id], other = x.specs?.other || [];
    put('tech', x.id, x.name, x.what, (machine && picture('assembly', machine)) || null, `<p class="soft">In use ${esc(years(x))}.</p>${part('How it works', p(x.how))}${machine ? `<p>${link(`assembly:${machine}`, 'See the machine and its parts')}.</p>` : ''}${part('Numbers', list(other.map(o => `${esc(o.name)}: ${esc(typeof o.value === 'number' ? number.format(o.value) : o.value)} ${esc(o.unit || '')}`)))}${part('Good to know', list(x.quirks.map(q => esc(q.text))))}${part('Related technologies', Object.entries(REL).filter(([k]) => x.rel[k].length).map(([k, t]) => `<h3>${t}</h3>${list(x.rel[k].map(y => link(`tech:${y.id}`, y.name)))}`).join('\n'))}${back(ways.tech[x.id])}${sources([...x.refs, ...x.quirks.map(q => q.ref)])}`);
  }
  for (const c of json('companies/index').companies) {
    const d = json(`companies/${c.id}`), layer = (id, title) => { const l = d.components.filter(x => x.layer === id); return l.length ? `<h3>${title}</h3><dl>${l.map(x => `<dt>${esc(x.name)}</dt><dd>${p(x.what)}${x.check ? `<p class="soft">${esc(PROOF[x.check.kind])} ${esc(x.check.text)}</p>` : ''}</dd>`).join('\n')}</dl>` : ''; };
    put('stack', c.id, c.name, d.summary, picture('stack', c.id), `<p class="soft">Head office: ${esc(d.hq.city)}. State of ${esc(d.asOf)}. From public records.</p>${part('Good to know', p(d.quirk?.text))}${part('Its technology', LAYERS.map(l => layer(...l)).join('\n'))}${part('What is not published', list((d.gaps || []).map(esc)))}${sources(d.refs)}`);
  }
  for (const s of json('places/index')) put('section', s.id === 'marseille' ? '' : s.id, s.name, s.why, picture('section', s.id), `<p class="soft">${esc(s.country)}. The map shows ${s.size.map(n => n / 1000).join(' by ')} km.</p>`, s.id);
  for (const { id } of json('diagrams/index').diagrams) if (pageOf('diagram', id)) {
    const d = json(`diagrams/${id}`); if (d.live) continue;
    put('diagram', id, d.name, d.what, picture('diagram', id), `${part('How it works', d.how?.length ? `<ol>\n${d.how.map(h => `<li>${esc(h.text)}</li>`).join('\n')}\n</ol>` : '')}${part('Good to know', list((d.quirks || []).map(q => esc(q.text))))}${part('Technologies in it', list((d.tech || []).filter(t => lib.has(t)).map(t => link(`tech:${t}`, lib.get(t).name))))}${part('See also', list((d.see || []).filter(s => known.has(s)).map(s => link(`diagram:${s}`, known.get(s)))))}${sources(d.refs || [])}`);
  }
  return out;
}
const frame = ({ title, about, address, image, up: to, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${HOME}${address}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Technoscaper">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${HOME}${address}">
<meta property="og:image" content="${HOME}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${to}src/page.css">
</head>
<body>
<header><a href="${to}">Technoscaper</a><a href="${to}contents/">All pages</a></header>
<main>
${body}
</main>
<footer>Technoscaper is an independent project. The companies and organizations that it shows have no part in it and do not endorse it. The data keeps the licenses of its <a href="https://github.com/dan-petty/technoscaper/blob/main/SOURCES.md">sources</a>. <a href="${esc(mistake(HOME + address, {}))}" rel="noopener">Found a mistake? Tell us</a> on GitHub.</footer>
</body>
</html>
`;
/** The files of all text pages: Map of path -> text. */
export async function pages() {
  const all = await things(), out = new Map();
  for (const t of all) { const to = drawing(t.scene, t.arg), open = `${up}${esc(to)}`, kind = KIND[t.scene][0]; out.set(`${t.path}index.html`, frame({ title: `${t.name} \u00b7 Technoscaper`, about: short(t.what), address: t.path, image: t.image || 'assets/preview.jpg', up, body: `<p class="kind">${kind}</p>\n<h1>${esc(t.name)}</h1>\n${p(t.what)}\n${t.image ? `<a class="picture" href="${open}"><img src="${up}${t.image}" width="1200" height="630" alt="3D drawing: ${esc(t.name)}"></a>\n` : ''}<a class="open" href="${open}">Open the 3D drawing</a>\n${t.body}` })); }
  const lists = Object.entries(KIND).map(([scene, [, name]]) => `<h2>${name}</h2>\n<ul class="columns">\n${all.filter(t => t.scene === scene).sort((a, b) => a.name.localeCompare(b.name, 'en')).map(t => `<li><a href="../${t.path}">${esc(t.name)}</a></li>`).join('\n')}\n</ul>`).join('\n');
  out.set('contents/index.html', frame({ title: 'All pages \u00b7 Technoscaper', about: `${all.length} text pages about machines, technologies, companies, places and diagrams, each with its sources and a 3D drawing.`, address: 'contents/', image: 'assets/preview.jpg', up: '../', body: `<h1>All pages</h1>\n<p>Each page has the words and the sources of one drawing.</p>\n${lists}` }));
  out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'contents/', ...all.map(t => t.path)].map(a => `<url><loc>${HOME}${a}</loc></url>`).join('\n')}\n</urlset>\n`);
  out.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${HOME}sitemap.xml\n`); return out;
}
/** The names at the top of the site folder that these pages make. */
export const TOPS = [...Object.values(FOLDER), 'contents', 'sitemap.xml', 'robots.txt'];
