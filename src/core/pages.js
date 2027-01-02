// The text page of a drawing: /machine/cray/, /technology/morse-code/ and so on. tools/pages.mjs writes these pages when the site is made.
/** The folder of each scene that has text pages. */
export const FOLDER = { assembly: 'machine', tech: 'technology', stack: 'company', section: 'place', diagram: 'diagram', links: 'signal', oss: 'signal', tour: 'tour' };
/** The pages of the Topics scene that have a text page. Only a packet header and a failure have a page of their own: the others are short, and stand together. */
const TOPIC = /^(cables|wireless|spectrum|interference|materials|roots|senses|chip|fiber|battery|screen|power|opensource|displays|spread|life|deals|money|connect|oncall|protocols|packets|addresses|headers|failures|security|privacy|protect|states|scams|standards|web|play|games|science|leaving|towers|works|protest|saas|live)(-|$)/;
/** The scene and the thing of an address today. Open source was a page of the Topics scene before it had its own: the old addresses still lead there. */
export const today = (scene, arg = '') => (scene === 'links' && /^opensource(-|$)/.test(arg) ? ['oss', arg.slice(11)] : [scene, arg]);
/** Addresses that are lists, examples or private things, and not one thing with a page. */
const NONE = { tech: /^$|^(age|year)-/, stack: /^$|^all\b/, assembly: /^$/, tour: /^$/, diagram: /^[^-]*$/ /* the examples and the drawing of the visit have one word */ };
/** The page of a door, from the start of the site, or null. A part of a machine or a company leads to the page of the whole. */
export function pageOf(scene, arg = '') {
  if (!FOLDER[scene] || NONE[scene]?.test(arg)) return null; if (scene === 'section' && !arg) arg = 'marseille'; if (scene === 'assembly' || scene === 'stack') arg = arg.split('-')[0];
  if (scene === 'oss') return `${FOLDER.oss}/opensource/`; // all projects stand together, at the address of before
  if (scene === 'links') { if (!TOPIC.test(arg)) return null; arg = arg.split('-').slice(0, /^(headers|failures|security|privacy|states)-/.test(arg) ? 2 : 1).join('-'); }
  return /^[a-z0-9-]+$/.test(arg) ? `${FOLDER[scene]}/${arg}/` : null;
}
/** The form that reports a wrong fact, with the address of the drawing filled in. home: the start of the site. Only plain names go into it: the address of a visitor's own diagram holds its text, so that stays out. */
export function mistake(home, { scene, style, arg = '' }) {
  const own = scene === 'diagram' && arg === 'own', at = [scene, style, !own && /^[a-z0-9-]+$/.test(arg) && arg].filter(Boolean).join('-');
  return `https://github.com/dan-petty/technoscaper/issues/new?${new URLSearchParams({ template: 'wrong-fact.yml', page: scene ? `${home}#${at}` : home })}`;
}
