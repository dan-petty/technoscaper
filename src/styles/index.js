// The style candidates, in the order of the menu. A style that does not load is left out with a warning.
const ids = ['manual', 'engraving', 'plate', 'phosphor', 'sixteen', 'flyer', 'satellite', 'ages'];
export const styles = (await Promise.all(ids.map(i => import(`./${i}.js`).then(m => m.default, e => (console.warn(`style ${i}: ${e.message}`), null))))).filter(Boolean);
