// Every technology in the technique of its own time. The base sheet draws the paper and everything without a date.
import plate from './plate.js';
/** The periods of this project. A part, or any parent of it, carries userData.era = 1..7. */
export const AGES = [
  { era: 1, name: 'Telegraph age', years: '1837 to 1905', style: 'engraving', look: 'steel engraving' }, { era: 2, name: 'Valve and relay age', years: '1906 to 1954', style: 'manual', look: 'service drawing' },
  { era: 3, name: 'Transistor age', years: '1955 to 1970', style: 'plate', look: 'technical pen' }, { era: 4, name: 'Microchip age', years: '1971 to 1988', style: 'phosphor', look: 'vector screen' },
  { era: 5, name: 'Web age', years: '1989 to 2005', style: 'sixteen', look: 'pixels, 32 colors' }, { era: 6, name: 'Cloud age', years: '2006 to 2019', style: 'flyer', look: 'flat color' }, { era: 7, name: 'Now', years: 'since 2020', style: 'satellite', look: 'true color' },
];
const only = globalThis.location && new URLSearchParams(location.search).get('only'); // test key: paint only these ages
const ages = {}; for (const a of AGES) if (a.style !== 'plate' && (!only || only.includes(a.era))) try { ages[a.era] = (await import(`./${a.style}.js`)).default; } catch (e) { console.warn(e.message); }
export default { ...plate, id: 'ages', pol: Math.PI / 3, // 2:1, the angle at which pixels make even steps
  css: { ...plate.css, 'letters-2': '#ffffff', 'letters-4': '#9dffc0' }, name: 'By age', note: 'Each technology in the drawing technique of its own time', ages };
