// The provider list beside the globe: problems first, always with the time of the reading.
const WORD = { ok: 'Normal', maintenance: 'Maintenance', minor: 'Minor problem', major: 'Major problem', down: 'Down', unknown: 'Not known' }, SIGNAL = { ok: 'No event', minor: 'Minor event', major: 'Major event' } /* nature and measurements from outside are not a problem of a provider */, ORDER = ['down', 'major', 'minor', 'maintenance', 'unknown', 'ok'];
export function board(side, { kinds, when, bad, unread }) {
  const d = document.createElement('details'), head = document.createElement('summary'), list = document.createElement('ul'); d.id = 'board'; d.append(head, list); head.textContent = 'Provider status';
  // Each provider keeps its row, so that an update moves neither the keyboard nor the list.
  const made = new Map(), set = (e, text) => { if (e.textContent !== text) e.textContent = text; }, row = r => { const [li, a, b, t] = ['li', 'a', 'b', 'small'].map(x => document.createElement(x)); a.textContent = r.name; if (/^https:/.test(r.url || '')) { a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; } li.append(a, b, t); made.set(r.id, { li, b, t }); return made.get(r.id); };
  side.board = rows => {
    const nets = rows.filter(r => r.kind !== 'signal'), n = nets.filter(bad).length, asked = rows.filter(r => unread(r) !== 'never'), live = rows.filter(r => r.live && !unread(r)).length, newest = asked.reduce((m, r) => (!m || r.at > m.at ? r : m), null);
    head.textContent = !rows.length ? 'Provider status: no data' : `${n} of ${nets.length} providers report a problem. ${live ? `${live} of ${asked.length} readings are live` : `Read ${when(newest)}`}`;
    const now = [...rows].sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level)).map(r => {
      const word = (r.kind === 'signal' && SIGNAL[r.level]) || WORD[r.level] || WORD.unknown, text = r.text.startsWith(`${word}. `) ? r.text.slice(word.length + 2) : r.text /* the level is there already */, x = made.get(r.id) || row(r);
      set(x.b, ` ${word}`); set(x.t, `${text}${/[.!?]$/.test(text) ? '' : '.'} ${kinds[r.kind] || ''}${{ never: '', failed: `, asked ${when(r)}` }[unread(r)] ?? `, ${r.live ? 'live' : 'stored'}, read ${when(r)}`}.`); return x.li; });
    if (now.length !== list.children.length || now.some((li, i) => li !== list.children[i])) { const held = list.contains(document.activeElement) && document.activeElement, at = list.scrollTop; list.replaceChildren(...now); list.scrollTop = at; if (held?.isConnected) held.focus({ preventScroll: true }); }
    d.title = live ? `${live} read live` : 'Stored readings';
  }; return d;
}
