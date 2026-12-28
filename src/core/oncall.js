// The rules of the game "On call". A case is a file of data/oncall/. The clock runs only when the visitor does something.
/** What a wrong step costs, in minutes. */
export const BLAME = 10, REPAIR = 15;
/** A new try of a case. checked: the boxes in the order of the visitor. found: the cause is known. solved: the repair is done. */
export const begin = () => ({ checked: [], wrong: [], tried: [], minutes: 0, found: false, solved: false });
/** Each function gives the new state. A step that is not possible, or that was done before, changes nothing. */
export const check = (c, s, id) => (!c.checks[id] || s.checked.includes(id) || s.solved ? s : { ...s, checked: [...s.checked, id], minutes: s.minutes + (s.found ? 0 : c.checks[id].min) }); // after the cause is known, a look costs nothing
export const blame = (c, s, id) => (s.found || !s.checked.includes(id) || s.wrong.includes(id) ? s : id === c.cause ? { ...s, found: true } : { ...s, wrong: [...s.wrong, id], minutes: s.minutes + BLAME });
export const repair = (c, s, i) => (!s.found || s.solved || !c.fixes[i] || s.tried.includes(i) ? s : { ...s, tried: [...s.tried, i], ...(c.fixes[i].ok ? { solved: true } : { minutes: s.minutes + REPAIR }) });
/** What to say about a box that is not the cause. */
export const reply = (c, id) => c.near?.[id] || (c.checks[id].odd ? 'This box feels the problem, but it does not make it.' : 'This box works as it should.');
/** How the drawing marks a box: null (nobody looked yet), ok, warning (something is strange here) or problem (the cause). */
export const level = (c, s, id) => (s.found && id === c.cause ? 'problem' : !s.checked.includes(id) ? null : c.checks[id].odd ? 'warning' : 'ok');
