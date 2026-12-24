// A piece of the air for each wireless protocol, as blocks in time and frequency. The numbers come from data/signals/wireless.json.
// A block: { t: [start, end], f: [frequency at the start, at the end], w: width in frequency, h: strength 0 to 1, who }. Time runs from 0 to 1
// over the whole piece, which repeats; frequency from -1 to 1. who: 0 the side that serves (reader, base station, satellite), 1 and 2 more
// users or networks, 3 the other side when it answers.
const random = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) / 0x800000; }; };
const num = (d, k) => d.air.numbers[k].value;
const block = (t0, t1, f, w, h, who = 0) => ({ t: [t0, t1], f: [f, f], w, h, who });
export const AIR = {
  // The reader asks: its tone has short pauses. The card answers: two faint lines beside the tone.
  nfc(d) {
    const bit = num(d, 'bitLength'), n = 24, off = (num(d, 'upperSideLine') - num(d, 'carrier')) * 1e6, hz = 2.2e6, out = [], r = random(5); let from = 0;
    for (let i = 1; i < 10; i++) { const t = (i + (r() < .5 ? .5 : 0)) / n; out.push(block(from, t, 0, .07, 1)); from = t + .32 / n; } out.push(block(from, 1, 0, .07, 1)); // while the card answers, the tone goes on
    for (let i = 12; i < 22; i++) { const half = r() < .5 ? 0 : .5; for (const s of [-1, 1]) out.push(block((i + half) / n, (i + half + .5) / n, s * off * 2 / hz, .09, .2, 3)); }
    return { blocks: out, ms: n * bit / 1e3, hz };
  },
  // A strong line that moves to a new channel every 0.4 seconds, and the weak echo of the tags beside it.
  'rfid-gen2'(d) {
    const wide = num(d, 'channelWidth') * 1e3, stay = num(d, 'longestStay'), n = 6, shown = 9, hz = wide * shown, off = num(d, 'answerOffsetHigh') * 1e3 * 2 / hz, out = [], r = random(3), order = [2, 7, 4, 0, 8, 5];
    order.forEach((c, i) => { const f = (c + .5) * 2 / shown - 1; out.push(block(i / n, (i + .985) / n, f, .1, 1)); for (let t = .06; t < .9; t += .05 + r() * .1) for (const s of [-1, 1]) if (Math.abs(f + s * off) < 1) out.push(block((i + t) / n, (i + t + .035) / n, f + s * off, .07, .22, 3)); });
    return { blocks: out, ms: n * stay, hz };
  },
  // One burst in each symbol, at one of eight places. It is short, and it fills the whole channel.
  uwb(d) { const places = num(d, 'burstPlaces'), free = num(d, 'allowedPlaces') / 2, n = 9, r = random(11); return { blocks: Array.from({ length: n }, (_, i) => { const p = Math.floor(r() * free * 2), t = (i + (p % free + (p < free ? 0 : places / 2)) / places) / n; /* a burst sits in one of the first places of a half */ return block(t, t + 1 / places / n * .8, 0, 1.9, .62, i > 4 ? 3 : 0); }), ms: n * num(d, 'symbolLength') / 1e6, hz: num(d, 'bandwidth') * 1e6 }; },
  // The first rule of Bluetooth LE for the next channel: add a fixed step, start again after 37. Advertising stays on its three channels.
  'bluetooth-le'(d) {
    const data = num(d, 'dataChannels'), slot = num(d, 'shortestHopTime'), n = 24, at = mhz => (mhz - 2441) / 41, mhz = c => (c < 11 ? 2404 + 2 * c : 2428 + 2 * (c - 11)), w = 2 / 41, out = []; let c = 3;
    for (let i = 0; i < n; i++) { c = (c + 7) % data; out.push(block((i + .1) / n, (i + .38) / n, at(mhz(c)), w, .8), block((i + .4) / n, (i + .52) / n, at(mhz(c)), w, .6, 3)); if (i % 8 === 5) ['advertisingLow', 'advertisingMiddle', 'advertisingHigh'].forEach((k, j) => out.push(block((i + .6 + j * .12) / n, (i + .67 + j * .12) / n, at(num(d, k)), w, .5, 1))); }
    return { blocks: out, ms: n * slot, hz: 82e6, hops: n };
  },
  // Three networks that do not touch: channels 1, 6 and 11. Each packet is a broad hump, and a short answer follows.
  'wifi-1999'(d) {
    const wide = num(d, 'width'), out = [], hump = [.18, .55, .9, 1, .9, .55, .18], r = random(23), ms = 14;
    [2412, 2437, 2462].forEach((m, k) => { let t = .02 + k * .013; const f = (m - 2441.75) / 41.75; const send = (a, b, h, who) => hump.forEach((q, i) => out.push(block(a, b, f + (i - 3) * wide / 7 / 41.75, wide / 7 / 41.75 * 1.02, h * q, who)));
      while (t < .9) { const l = (.35 + r() * 1.1) / ms, gap = 10e-3 / ms; send(t, Math.min(t + l, .955), .8, k); if (t + l + .03 < .985) send(t + l + gap, t + l + gap + .25 / ms, .6, 3); t += l + (.3 + (.05 + .02 * r() * 31)) / ms + (r() < .3 ? .09 : 0); } });
    return { blocks: out, ms, hz: 83.5e6 };
  },
  // Sixteen thin channels with empty air between them. A few homes use one each.
  'zigbee-thread'(d) {
    const step = num(d, 'channelStep'), first = num(d, 'firstChannel'), r = random(8), out = [], ms = 60, at = c => (first + c * step - 2441.75) / 41.75;
    [1, 4, 9, 13].forEach((c, k) => { let t = .03 + r() * .1; while (t < .93) { const l = (1 + r() * 3) / ms; out.push(block(t, t + l, at(c), 2 / 41.75, .7, k % 3), block(t + l + .19 / ms, t + l + .55 / ms, at(c), 2 / 41.75, .5, 3)); t += l + (3 + r() * 14) / ms; } });
    return { blocks: out, ms, hz: 83.5e6, channels: Array.from({ length: 16 }, (_, c) => at(c)) };
  },
  // Blocks as wide as the channel, made of pieces of 20 MHz. One of them has a hole, because somebody else is sending there.
  'wifi-7'(d) {
    const n = Math.round(d.channel.hz / (num(d, 'holeWidth') * 1e6)), long = num(d, 'longestBurst'), ms = 24, out = [], w = 2 / n; let t = .3 / ms;
    [[1, []], [.5, [10, 11]], [.75, []], [.25, []], [1, [3]]].forEach(([l, holes]) => { const e = t + long * l / ms; for (let i = 0; i < n; i++) if (!holes.includes(i)) out.push(block(t, e, (i + .5) * w - 1, w * .72, .85)); const a = e + .05 / ms; for (let i = 0; i < n; i++) if (!holes.includes(i)) out.push(block(a, a + .35 / ms, (i + .5) * w - 1, w * .72, .55, 3)); t = a + (.35 + .034 + .4) / ms; });
    return { blocks: out, ms, hz: d.channel.hz, rows: n };
  },
  // The first beams go out one after another, like a lighthouse. Then data goes along one of them.
  '5g-mmwave'(d) {
    const ms = num(d, 'sweepPeriod'), sweep = num(d, 'sweepLength') / ms, beams = num(d, 'beams'), wide = num(d, 'beamCarriers') / num(d, 'carriers') * 2, show = 32, out = [], r = random(31), slots = 24, rows = 8;
    for (let i = 0; i < show; i++) out.push(block(i / show * sweep, (i + .62) / show * sweep, 0, wide, .3 + .7 * Math.exp(-(((i - 20) / 3) ** 2)), 1)); // the phone hears one of the beams best
    for (let s = 1; s < slots; s++) { const t = sweep + (1 - sweep) * s / slots, l = (1 - sweep) / slots * .84, up = s % 5 === 4; if (s % 9 === 0) continue; for (let i = 0; i < rows; i++) if (up ? i > 1 && i < 6 : r() < .85) out.push(block(t, t + l, (i + .5) * 2 / rows - 1, 2 / rows * .84, up ? .4 : .9, up ? 3 : 0)); }
    return { blocks: out, ms, hz: d.channel.hz, beams };
  },
  // Three slots down, one mixed, one up. Down and up share the same frequency.
  '5g-mid'(d) {
    const slot = num(d, 'slotLength'), per = num(d, 'patternSlots'), n = per * 3, rows = 12, out = [], r = random(17), w = 2 / rows, sym = num(d, 'symbolsPerSlot');
    for (let s = 0; s < n; s++) { const k = s % per, user = Array.from({ length: 4 }, () => (r() < .5 ? 0 : 1)); for (let i = 0; i < rows; i++) { const f = (i + .5) * w - 1, who = user[i / 3 | 0];
      if (k < 3) out.push(block(s / n, (s + .88) / n, f, w * .84, .85, who)); else if (k === 3) { out.push(block(s / n, (s + 10 / sym) / n, f, w * .84, .85, who)); if (i > 3 && i < 8) out.push(block((s + 12 / sym) / n, (s + .98) / n, f, w * .84, .4, 3)); } else if (i > 2 && i < 10) out.push(block(s / n, (s + .88) / n, f, w * .84, .45, 3)); } }
    return { blocks: out, ms: n * slot, hz: d.channel.hz, rows };
  },
  // Every millisecond the blocks are dealt out again. One drawn piece is 4 blocks wide (180 kHz each, with the edge of the channel) and 2 blocks long.
  lte(d) {
    const ms = 2 * num(d, 'frameLength'), turns = ms / (2 * num(d, 'slotLength')), rows = 25 /* the base station deals them out by fours */, w = 2 / rows * 1, r = random(41), out = [], group = 5; let users = [];
    for (let s = 0; s < turns; s++) { users = users.map(u => (r() < .45 ? Math.floor(r() * 4) - 1 : u)); if (!s) users = Array.from({ length: rows / group }, () => Math.floor(r() * 3)); users.forEach((u, i) => { if (u >= 0) for (let q = 0; q < group; q += 1) { const c = i * group + q; if (q % 5 < 5) out.push(block(s / turns, (s + .84) / turns, (c + .5) * w - 1, w * .8, .8, u)); } }); }
    return { blocks: out, ms, hz: d.channel.hz, rows, says: 'One drawn piece is 1 ms long and stands for eight blocks.' };
  },
  // Tones that slide up across the channel: eight equal ones, two and a quarter downwards, then the data: where a slide starts is the message.
  lorawan(d) {
    const pre = num(d, 'preambleChirps'), n = 24, out = [], r = random(19), places = num(d, 'startPoints'), w = .07, up = (t, s) => { const top = 1 - s; out.push({ t: [t / n, (t + top) / n], f: [2 * s - 1, 1], w, h: .55, who: 0 }); if (s > 0) out.push({ t: [(t + top) / n, (t + 1) / n], f: [-1, 2 * s - 1], w, h: .55, who: 0 }); };
    for (let i = 0; i < pre; i++) up(i, 0); up(pre, 8 / places); up(pre + 1, 16 / places); for (const [t, l] of [[pre + 2, 1], [pre + 3, 1], [pre + 4, .25]]) out.push({ t: [t / n, (t + l) / n], f: [1, 1 - 2 * l], w, h: .55, who: 1 }); const from = pre + num(d, 'syncSymbols'); for (let t = from; t + 1 < n - 1; t++) up(t, Math.floor(r() * places) / places);
    return { blocks: out, ms: n * num(d, 'fastSymbol'), hz: num(d, 'bandwidth') * 1e3 };
  },
  // Frames as wide as the channel, 750 in a second. The middle is always silent. Frames that nobody needs are missing.
  starlink(d) { const n = 12, rows = 16, w = 2 / rows, out = []; [0, 1, 2, 3, 5, 6, 9, 10].forEach(s => { for (let i = 0; i < rows; i++) out.push(block(s / n, (s + .93) / n, ((i + .5) * w - 1) * .97 + (i < rows / 2 ? -.03 : .03), w * .78, .42)); }); return { blocks: out, ms: n * num(d, 'frameLength'), hz: d.channel.hz }; },
  // Noise everywhere, and the signal under it, a hundredth as strong. Near the receiver the noise is taken away.
  gps(d) {
    const cols = 40, rows = 11, r = random(2), out = [], chips = Array.from({ length: 80 }, () => r() < .5); for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) out.push({ ...block(i / cols, (i + 1) / cols, (k + .5) * 2 / rows - 1, 2 / rows, .16 + .3 * r() ** 2, 1), noise: true });
    chips.forEach((c, i) => { if (c) out.push(block(i / 80, (i + 1) / 80, 0, .95, .08, 3)); });
    return { blocks: out, ms: 80 / (num(d, 'chipRate') * 1e3), hz: 4e6 };
  },
};
