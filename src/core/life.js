// The life of a tech company in numbers: shares of a hundred, and what a company built or bought.
/** Whole numbers that add up to 100, one for each count. The largest remainders get the ones that are left. */
export function hundred(counts) {
  const all = counts.reduce((a, b) => a + b, 0), exact = counts.map(n => n / all * 100), out = exact.map(Math.floor);
  const rest = exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]); for (let k = 0, left = 100 - out.reduce((a, b) => a + b, 0); k < left; k++) out[rest[k][1]]++; return out;
}
/** Money of one kind for each year, in billions. */
export const yearly = (d, k) => d[k] / (d.to - d.from + 1);
/** How much of the money for new things went to other companies, in percent. */
export const share = d => Math.round(d.bought / (d.bought + d.research) * 100);
/** Places for n houses in rows of w, centered. gap: the space of one house. */
export const plots = (n, w, gap) => Array.from({ length: n }, (_, i) => [(i % w - (Math.min(n, w) - 1) / 2) * gap, Math.floor(i / w) * gap]);
