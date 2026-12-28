// A fault that goes through a system, one cause after the other, until a safeguard stops it.
/** The boxes that a cause touches: those that it names, and both ends of its arrows. */
export const touched = c => [...new Set(c.on.flatMap(x => x.split('>')))];
/** The boxes that are bad from this cause on. */
export const harmed = c => c.hit ?? c.on.filter(x => !x.includes('>'));
/** chain: the causes. at: the number of the last cause that the reader has seen, from 0; -1 is before the first one. guards: the numbers of the causes whose safeguard is in place.
 *  Returns { reached: how many causes happened, stop: the cause that a safeguard stopped, or null, bad: boxes, cut: arrows that carry nothing now }. */
export function state(chain, at, guards = new Set()) {
  const first = chain.findIndex((_, i) => guards.has(i)), stop = first >= 0 && at >= first ? first : null, reached = stop ?? at + 1, past = chain.slice(0, reached);
  return { reached, stop, bad: [...new Set(past.flatMap(harmed))], cut: [...new Set(past.flatMap(c => c.cut || []))] };
}
