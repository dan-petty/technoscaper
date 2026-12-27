// Finds things by name in data/search.json: one list of [arg, name, more words] for each kind. tools/search.mjs writes the file.
/** Lower case, without accents and signs: "São Paulo" is found with "sao paulo". */
export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** The name of a thing as a part of an address. */
export const slugOf = s => plain(s).replaceAll(' ', '-');
/** Makes the list ready for find(). also: other names of the thing. "Wi-Fi" is found as "wifi" too. */
export const prepare = kinds => kinds.flatMap((k, n) => k.items.map(([arg, name, more = '', also = []]) => ({ kind: k.name, scene: k.scene, arg, name, more, n, a: [name, ...also, ...(/\p{L}-\p{L}/u.test(name) ? [name.replace(/(\p{L})-(?=\p{L})/gu, '$1')] : [])].map(s => ` ${plain(s)}`), b: ` ${plain(more)}` })));
/** The best things for some words. Each word must be the start of a word of the thing. A hit in a name comes before one in the other words, then the order of the kinds. */
export function find(list, text, most = 12) {
  const all = plain(text), words = all.split(' ').filter(Boolean); if (!words.length) return []; const out = [];
  const rankOf = x => { let best = 9; for (const a of x.a) best = Math.min(best, a === ` ${all}` ? 0 : a.startsWith(` ${all}`) ? 1 : a.includes(` ${all}`) ? 2 : words.every(w => a.includes(` ${w}`)) ? 3 : 9); return best < 9 ? best : words.every(w => x.b.includes(` ${w}`) || x.a.some(a => a.includes(` ${w}`))) ? 4 : -1; };
  for (const x of list) { const r = rankOf(x); if (r >= 0) out.push([r, x]); }
  return out.sort(([r, x], [s, y]) => r - s || x.n - y.n || x.name.length - y.name.length).slice(0, most).map(([, x]) => x);
}
