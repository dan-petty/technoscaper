// The help box: how to move around, and the keys. A test compares the keys with those that app.js knows.
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; };
/** Each row: the keys as app.js reads them, how they look on a keyboard, and what they do. */
export const KEYS = [
  [['/'], '/', 'Search'], [['t'], 'T', 'Guided tours'], [['g'], 'G', 'Play a game'], [['s'], 'S', 'Share this drawing'], [['p'], 'P', 'Save the drawing as a PNG picture'], [['1', '9'], '1 to 9', 'Change the scene'], [['[', ']'], '[ and ]', 'Change the style'],
  [['c'], 'C', 'Compare all styles'], [['l'], 'L', 'Show or hide the labels'], [['q', 'e'], 'Q and E', 'Turn to the left or right'], [['v'], 'V', 'View from above, or in perspective'], [['arrow'], 'Arrow keys', 'Turn in small steps'], [['+', '=', '-'], '+ and \u2212', 'Come closer or go away'], [['h'], 'H', 'Reset the view'], [['escape'], 'Esc', 'Close what is open, or go back one page'], [['?'], '?', 'This help'],
];
const MOUSE = [['Drag', 'Move the drawing, or turn the globe'], ['Drag with the right button', 'Turn the drawing'], ['Mouse wheel, or pinch', 'Come closer or go away'], ['Click', 'Open a thing or its label. On a chosen part, a second click opens its own page'], ['Right-click', 'Save as a PNG picture']];
const TOUCH = [['One finger', 'Move the drawing, or turn the globe'], ['Pinch', 'Come closer or go away. Two fingers also move the drawing'], ['Twist two fingers', 'Turn the drawing'], ['Two fingers side by side, up or down', 'Tilt the drawing'], ['Tap', 'Open a thing or its number. On a chosen part, a second tap opens its own page'], ['Arrow button at the text', 'Fold the text away or bring it back']];
let dialog = null;
export function help() {
  if (!dialog) {
    const table = (name, rows, key) => { const t = el('table', null, {}, el('caption', name), el('tbody', null, {}, ...rows.map(([a, b]) => el('tr', null, {}, el('th', key ? null : a, { scope: 'row' }, ...(key ? [el('kbd', a)] : [])), el('td', b))))); return t; };
    const mouse = table('Mouse and trackpad', MOUSE), touch = table('Touch', TOUCH), keys = table('Keys', KEYS.map(k => k.slice(1)), true), finger = matchMedia('(pointer:coarse)').matches;
    dialog = document.body.appendChild(el('dialog', null, { id: 'help', onclick: e => { if (e.target === dialog) dialog.close(); }, onkeydown: e => { e.stopPropagation(); if (e.key === '?') dialog.close(); } /* the keys of the drawing rest */ }, el('div', null, {}, el('h2', 'Help'), el('button', 'Close', { type: 'button', onclick: () => dialog.close() })), el('section', null, { tabIndex: 0 }, ...(finger ? [touch, mouse, keys] : [mouse, keys, touch])))); dialog.setAttribute('aria-label', 'Help');
  }
  dialog.showModal();
}
