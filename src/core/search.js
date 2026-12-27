// Finds things by name in data/search.json: one list of [arg, name, more words] for each kind. tools/search.mjs writes the file.
/** Lower case, without accents and signs: "São Paulo" is found with "sao paulo". */
export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** The name of a thing as a part of an address. */
export const slugOf = s => plain(s).replaceAll(' ', '-');
/** Makes the list ready for find(). */
export const prepare = kinds => kinds.flatMap((k, n) => k.items.map(([arg, name, more = '']) => ({ kind: k.name, scene: k.scene, arg, name, more, n, a: ` ${plain(name)}`, b: ` ${plain(more)}` })));
/** The best things for some words. Each word must be the start of a word of the thing. A hit in the name comes before one in the other words, then the order of the kinds. */
export function find(list, text, most = 12) {
  const all = plain(text), words = all.split(' ').filter(Boolean); if (!words.length) return []; const out = [];
  for (const x of list) { let rank = x.a === ` ${all}` ? 0 : x.a.startsWith(` ${all}`) ? 1 : x.a.includes(` ${all}`) ? 2 : 3; for (const w of words) if (!x.a.includes(` ${w}`)) { if (!x.b.includes(` ${w}`)) { rank = -1; break; } rank = Math.max(rank, 4); } if (rank >= 0) out.push([rank, x]); }
  return out.sort(([r, x], [s, y]) => r - s || x.n - y.n || x.name.length - y.name.length).slice(0, most).map(([, x]) => x);
}
