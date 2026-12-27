// The text page of a drawing: /machine/cray/, /technology/morse-code/ and so on. tools/pages.mjs writes these pages when the site is made.
/** The folder of each scene that has text pages. */
export const FOLDER = { assembly: 'machine', tech: 'technology', stack: 'company', section: 'place', diagram: 'diagram' };
/** Addresses that are lists, examples or private things, and not one thing with a page. */
const NONE = { tech: /^$|^age-/, stack: /^$|^all\b/, assembly: /^$/, diagram: /^[^-]*$/ /* the examples and the drawing of the visit have one word */ };
/** The page of a door, from the start of the site, or null. A part of a machine or a company leads to the page of the whole. */
export function pageOf(scene, arg = '') {
  if (!FOLDER[scene] || NONE[scene]?.test(arg)) return null; if (scene === 'section' && !arg) arg = 'marseille'; if (scene === 'assembly' || scene === 'stack') arg = arg.split('-')[0];
  return /^[a-z0-9-]+$/.test(arg) ? `${FOLDER[scene]}/${arg}/` : null;
}
