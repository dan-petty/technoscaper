// Two machines side by side: which ones go well together, in which technique each is drawn, and the words for their sizes.
/** Pairs that do the same work in two ages, that work together, or that show how large or small things are. The first pair with a machine gives its partner, so a machine of a later pair can have another one. */
export const PAIRS = [
  ['cray', 'exascale'], ['ramac', 'harddisk'], ['brickphone', 'phone'], ['system360', 'mainframe'], ['tube', 'transistor'], ['oldcable', 'cable'], ['telstar', 'leosat'], ['voyager', 'earthstation'], ['switchboard', 'switch'],
  ['homecomputer', 'towerpc'], ['corememory', 'memory'], ['opticaltower', 'radiotower'], ['rack', 'airack'], ['imp', 'router'], ['tapedrive', 'tape'], ['floppy', 'ssd'], ['reactor', 'booster'], ['datacenter', 'datahall'],
  ['eniac', 'processor'], ['telegraph', 'modem'], ['wallphone', 'brickphone'], ['stepswitch', 'switch'], ['teleprinter', 'terminal'], ['tabulator', 'server'], ['minicomputer', 'server'], ['delayline', 'memory'], ['drummemory', 'ssd'], ['sparkgap', 'cellmast'], ['appleii', 'towerpc'],
  ['ethertap', 'nic'], ['rubylaser', 'optic'], ['gpssat', 'cesiumclock'], ['geosat', 'earthstation'], ['airliner', 'leosat'], ['cableship', 'repeater'], ['branch', 'cable'], ['cryostat', 'exascale'], ['scanner', 'processor'], ['accelerator', 'airack'], ['camerachip', 'phone'], ['battery', 'generator'], ['ecar', 'battery'], ['chiller', 'datacenter'], ['raspberrypi', 'homecomputer'], ['cncmill', 'printer3d'], ['humanoid', 'robotarm'], ['arduino', 'raspberrypi'], ['printer3d', 'robotarm'], ['elevator', 'ecar'], ['refrigerator', 'chiller'],
];
/** Only a piece of these is drawn, so its length says nothing. */
export const PIECE = ['cable', 'oldcable'];
/** The age of a machine whose file names no decade, or whose decade lies in two ages: the age of the model, which can be later than the first one of its kind. */
const AGE = { raspberrypi: 7, printer3d: 7, arduino: 7, cncmill: 6, humanoid: 7, radiotower: 2, delayline: 2, drummemory: 2, tapedrive: 2, geosat: 6, gpssat: 5, leosat: 7, airliner: 6, booster: 6, cellmast: 6, earthstation: 6, cableship: 7, transformer: 6, generator: 6, chiller: 6, reactor: 4, datacenter: 6, datahall: 6, rack: 6, server: 6, router: 6, phone: 7, switch: 7, robotarm: 6, scanner: 7, cryostat: 7, manhole: 6, streetduct: 5, repeater: 5, cable: 5, branch: 6 };
/** The age (1 to 7) in whose technique a machine is drawn. tier: the group or the decade in its file. */
export const ageOf = (id, tier) => { const y = parseInt(tier, 10); return AGE[id] || (y ? 1 + [1905, 1954, 1970, 1988, 2005, 2019].filter(end => y + 5 > end).length : 0); };
/** What stands beside a machine when nobody has chosen: its partner in the list, or the next machine of its group. all: the catalogue. */
export function partner(id, all) { const p = PAIRS.find(x => x.includes(id)); if (p) return p[0] === id ? p[1] : p[0]; const me = all.find(c => c.id === id), group = all.filter(c => c.tier === me?.tier); return (group[(group.indexOf(me) + 1) % group.length] || {}).id !== id && me && group.length > 1 ? group[(group.indexOf(me) + 1) % group.length].id : all.find(c => c.id !== id).id; }
/** The address: cray-exascale, and a third word when the visitor chose how large they are: scale (true sizes) or size (both equally large). */
export function read(arg, all) { const [a, b, how] = arg.split('-'), has = id => all.some(c => c.id === id), one = has(a) ? a : PAIRS[0][0], two = has(b) && b !== one ? b : partner(one, all); return { a: one, b: two, how: ['scale', 'size'].includes(how) ? how : '' }; }
const digits = (v, n) => String(+v.toPrecision(n));
/** A length in words: 2.5 m, 48 cm, 9.7 mm. */
export const metres = v => (v >= .995 ? `${digits(v, v >= 100 ? 3 : 2)} m` : v >= .0995 ? `${digits(v * 100, 2)} cm` : `${digits(v * 1000, 2)} mm`);
/** The longest round length that fits: 1, 2 or 5 of a power of ten. */
export const round = most => { const p = 10 ** Math.floor(Math.log10(most) + 1e-9); return +([5, 2, 1].find(k => k * p <= most * (1 + 1e-9)) * p).toPrecision(1); };
/** How many times as large the first length is, in words that start in the middle of a sentence. */
export function times(a, b) { const k = Math.max(a, b) / Math.min(a, b); return k < 1.1 ? 'about equal' : `${digits(k, k < 10 ? 2 : k < 100 ? 2 : 3)} times`; }
/** True sizes need a picture where the small one is still something to see. */
export const FAR = 16;
