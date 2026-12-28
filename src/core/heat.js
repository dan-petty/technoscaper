// The numbers and the colors of the heat maps. No dependency, so the tests can use it. The globe draws them in scenes/heat.js.
/** The maps in the order of the menu: id and name, as in data/heat/<id>.json. They stand here too, so that the globe loads no file of a map before someone opens one. */
export const MAPS = [['power', 'Electric power per person'], ['spending', 'Phone, internet and mail spending'], ['research', 'Research spending per person'], ['mobile-data', 'Mobile data per person'], ['internet-speed', 'Measured internet speed'],
  ['mine-copper', 'Copper: mines'], ['mine-tin', 'Tin: mines'], ['mine-lead', 'Lead: mines'], ['mine-gold', 'Gold: mines'], ['mine-silver', 'Silver: mines'], ['mine-nickel', 'Nickel: mines'], ['mine-tungsten', 'Tungsten: mines'], ['mine-palladium', 'Palladium: mines'], ['mine-lithium', 'Lithium: mines and brines'], ['mine-cobalt', 'Cobalt: mines'], ['mine-graphite', 'Graphite: natural'], ['mine-tantalum', 'Tantalum: mines'], ['mine-rare-earths', 'Rare earths: mines'], ['mine-silicon', 'Silicon: metal and ferrosilicon'], ['mine-indium', 'Indium: refineries'], ['mine-gallium', 'Gallium: raw metal'], ['mine-aluminum', 'Aluminum: smelters'], ['mine-helium', 'Helium: gas fields']];
/** A map that shows where a raw material comes from, as shares of the world output. */
export const isMine = id => id.startsWith('mine-');
/** Seven classes, from 1 to 7. 0: no value. */
export const CLASSES = 7;
/** heat-power, heat-mobile-data-2022: { id, year }, or null for any other address. */
export const heatArg = arg => { const m = /^heat-(.+?)(?:-(\d{4}))?$/.exec(arg || ''); return m && MAPS.some(([id]) => id === m[1]) ? { id: m[1], year: m[2] ? +m[2] : null } : null; };
/** The class of a value: a value on a limit belongs to the class above it. */
export const classOf = (v, limits) => (v == null ? 0 : 1 + limits.filter(l => v >= l).length);
/** One year of a map: { code: { value, class, rank } } of the countries with a value, the codes from high to low, and the number of countries in each class. Equal values share a rank. */
export function yearOf({ years, values }, limits, year) {
  const k = years.indexOf(year), order = Object.keys(values).filter(c => values[c][k] != null).sort((a, b) => values[b][k] - values[a][k] || (a < b ? -1 : 1)), of = {}, counts = Array(CLASSES + 1).fill(0);
  order.forEach((c, i) => { const value = values[c][k], last = of[order[i - 1]]; of[c] = { value, class: classOf(value, limits), rank: last?.value === value ? last.rank : i + 1 }; counts[of[c].class]++; }); return { of, order, counts };
}
/** 1st, 2nd, 3rd, 4th, 11th, 112th. */
export const nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
/** The comparison that names an amount nearest to a value: { text } with "1,500 W" or "US$12" in it, at most `times` smaller or larger. */
export function nearest(list, unit, v, times = Infinity) {
  const m = unit.split(' a ')[0], find = m === 'US$' ? /US\$([\d,]+(?:\.\d+)?)(?![\d.,]* [bm]illion)/g : new RegExp(`([\\d,]+(?:\\.\\d+)?) ${m}(?!\\w)`, 'g'), far = q => Math.min(...[...q.text.matchAll(find)].map(a => Math.abs(Math.log(+a[1].replace(/,/g, '') / Math.max(v, 1e-3)))));
  const best = list.length ? list.reduce((p, q) => (far(q) < far(p) ? q : p)) : null; return best && far(best) <= Math.log(times) ? best : null;
}
/** What a value means in daily life: { text, ref }. First the sentence about this very value of this country, then the one with the nearest amount. A sentence that only converts the value of one country says nothing about another one, so dollars a year without an amount nearby become dollars a month. */
export function likened({ compare, unit }, name, v) {
  const year = unit === 'US$ a year', form = (x, o) => new Intl.NumberFormat('en', o).format(x), amount = form(v, { maximumFractionDigits: 4 });
  return compare.find(q => q.text.includes(name) && q.text.split(/[^\d.,]+/).some(t => t.replace(/[.,]+$/, '') === amount)) || nearest(compare.filter(q => !/, the value of /.test(q.text)), unit, v, year ? 1.25 : undefined) || (year && v > 0 ? { text: `US$${amount} a year is about US$${form(v / 12, v >= 120 ? { maximumFractionDigits: 0 } : v >= 1.2 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 1 })} a month.` } : null);
}
/** The years with a value for one country, side by side years together: [[[year, value], ...], ...]. */
export const runs = ({ years, values }, code) => { const out = []; let now = null; years.forEach((y, i) => { const v = values[code]?.[i]; if (v == null) return void (now = null); if (!now) out.push(now = []); now.push([y, v]); }); return out; };

const parts = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), curve = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
/** Lightness L* of a color, from 0 to 100. */
export const light = h => 116 * curve(parts(h).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)) - 16;
const mix = (a, b, t) => { const p = parts(a), q = parts(b); return `#${p.map((v, i) => Math.round((v + (q[i] - v) * t) * 255).toString(16).padStart(2, '0')).join('')}`; };
/** The seven colors of the heat maps in most styles: light and quiet cool colors for low values, deep red for high ones. Each step is darker, so the order also shows without colors. */
export const COOL_TO_RED = ['#dbe8ed', '#b8d0dd', '#a9b7ce', '#bd97a1', '#c46d6a', '#a5322f', '#6f0f19'];
/** Seven colors for a style that gives none: from its paper over its signal color to its ink, in equal steps of lightness. */
export function ramp({ paper, ink, signal }) {
  const way = Array.from({ length: 201 }, (_, i) => (i < 100 ? mix(paper, signal, i / 100) : mix(signal, ink, (i - 100) / 100))), a = light(way[16]), b = light(way[200]);
  return Array.from({ length: CLASSES }, (_, k) => { const want = a + (b - a) * k / (CLASSES - 1); return way.reduce((p, c) => (Math.abs(light(c) - want) < Math.abs(light(p) - want) ? c : p)); });
}
/** The heat colors of a style: { ramp, blank: [ground, line] of a country without a value, quiet: all other countries while one class is lit, body, on }, see engine.js. A picture in several techniques takes those of its newest age. */
export const heatOf = s => { const own = s.ages ? Object.values(s.ages).at(-1)?.heat : s.heat; const blank = own?.blank || [mix(s.css.paper, s.css.soft, .3), s.css.soft]; return { ramp: own?.ramp || ramp(s.css), blank, quiet: own?.quiet || blank[0], body: own?.body ?? .95, on: own?.on }; };
