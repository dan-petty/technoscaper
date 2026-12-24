/** A list that opens a page. With the mouse it opens at once. With the keyboard it waits a moment after the last key,
 *  so that the pages on the way do not open while the reader types a name or walks through the list with the arrows. */
export function opens(select, go, wait = 900) {
  let keys = false, timer; const was = select.value, fire = () => { clearTimeout(timer); if (select.value !== was) go(select.value); }, later = () => { clearTimeout(timer); timer = setTimeout(fire, wait); };
  select.addEventListener('pointerdown', () => { keys = false; });
  select.addEventListener('keydown', e => { if (e.key === 'Enter') return void (keys && fire()); keys = e.key !== ' ' /* the space bar opens the list, and the choice in it is made with Enter */; if (keys && select.value !== was) later(); });
  select.addEventListener('change', () => (keys ? later() : fire()));
}
