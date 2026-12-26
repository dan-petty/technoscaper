// The style candidates, in the order of the menu: from the earliest age to the latest, as in ages.js. A style that does not load is left out with a warning.
import { heatOf } from '../core/heat.js';
const ids = ['engraving', 'manual', 'plate', 'phosphor', 'sixteen', 'flyer', 'satellite', 'ages'];
export const styles = (await Promise.all(ids.map(i => import(`./${i}.js`).then(m => m.default, e => (console.warn(`style ${i}: ${e.message}`), null))))).filter(Boolean);
for (const s of styles) { s.heat = heatOf(s); s.css = { ...s.css, ...Object.fromEntries([...s.heat.blank, ...s.heat.ramp].map((c, i) => [`heat-${i ? i - 1 : 'none'}`, c])) }; } // the page beside the globe uses the same colors: --heat-none, --heat-0 (its lines), --heat-1 to --heat-7
