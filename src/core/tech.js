// The library of technologies: data/tech/*.json as one graph. A relation that one side states is known to both sides.
const GROUPS = [['wireless', 'Wireless'], ['wired', 'Wired'], ['computing', 'Machines'], ['software', 'Protocols and software']];
const OTHER = { earlier: 'later', later: 'earlier', madeOf: 'usedBy', usedBy: 'madeOf', instead: 'instead' };
export { GROUPS };
/** Files whose items name their group themselves. */
const MIXED = ['basics', 'hardware', 'services'];
/** "1898 to 1940" or "since 1969". */
export const years = x => (x.to ? `${x.from} to ${x.to}` : `since ${x.from}`);
let lib;
/** Returns a Map: id -> { id, name, generation, from, to, what, how, specs, quirks, places, medium, group, rel: { earlier: [items], ... }, refs: [{ title, publisher, url }] } */
export function library(data) {
  return (lib ??= (async () => {
    const all = new Map(), files = await Promise.all([...GROUPS.map(g => g[0]), ...MIXED].map(g => data(`tech/${g}`).then(d => [g, d], e => (console.warn(e.message), [g, { items: [], refs: [] }]))));
    for (const [g, d] of files) for (const x of d.items) all.set(x.id, { ...x, group: x.group || g, quirks: x.quirks.map(q => ({ ...q, ref: d.refs[q.ref] })), refs: x.refs.map(i => d.refs[i]).filter(Boolean), rel: Object.fromEntries(Object.keys(OTHER).map(k => [k, new Set()])) });
    const links = [...all.values()].flatMap(x => Object.entries(x.links).flatMap(([k, list]) => list.map(i => [x, k, all.get(i)]))).filter(l => l[2] && l[2] !== l[0]);
    for (const [x, k, y] of links) x.rel[k].add(y); for (const [x, k, y] of links) y.rel[OTHER[k]].add(x); // what the item says itself comes first
    for (const x of all.values()) for (const k in x.rel) { x.rel[k] = [...x.rel[k]]; if (k === 'earlier' || k === 'later') x.rel[k].sort((a, b) => a.from - b.from); }
    return all;
  })());
}

// Words that name a technology in other texts of this project, such as the parts of a company.
const WORDS = {
  kubernetes: /\bKubernetes\b/, containers: /\bcontainers\b/i, 'virtual-machine': /hypervisor|virtual machine/i, serverless: /serverless|\bLambda\b/i, git: /\bGit(Hub)?\b/, unix: /\b(Linux|Unix)\b/,
  'relational-database': /MySQL|PostgreSQL|relational/i, 'distributed-database': /Spanner|DynamoDB|Cosmos DB|Cassandra|distributed database/i, 'event-log': /\bKafka\b/, consensus: /\b(Paxos|Raft|ZooKeeper|etcd)\b/, 'infrastructure-as-code': /Terraform|OpenTofu|infrastructure as code/i, 'service-mesh': /service mesh/i, opentelemetry: /OpenTelemetry/i, 'chaos-engineering': /chaos engineering/i,
  'large-language-model': /language model|\b(Gemini|Llama|GPT|Copilot|Claude)\b/i, 'ai-agents': /\bAI agents?\b/, artex: /\bARTEX\b/i, rootkit: /\brootkits?\b/i, 'rainbow-table': /\brainbow tables?\b/i, 'kali-linux': /\bKali\b/, nmap: /\bnmap\b/i, wireshark: /\bwireshark\b/i, metasploit: /\bmetasploit\b/i, honeypot: /\bhoney ?pots?\b/i, 'buffer-overflow': /\bbuffer overflows?\b/i, keylogger: /\bkey ?loggers?\b/i, 'gpu-server': /\bGPUs?\b/, 'tensor-processor': /\bTPUs?\b|Trainium|Inferentia/, 'ai-rack': /NVL72/, 'nvme-ssd': /\bNVMe\b|\bSSDs?\b|flash storage/, 'helium-disk': /hard (disk|drive)s?/i, 'lto-tape': /tape (library|cartridge|storage)/i, 'open-compute-server': /Open Compute/, smartphone: /smartphone|\biPhone\b/,
  'submarine-fiber-cable': /(undersea|submarine|subsea)[\w ]{0,20} cables?/i, 'hollow-core-fiber': /hollow[- ]core/i, 'wavelength-division-multiplexing': /\bWDM\b|wavelengths/i, 'coherent-optics': /coherent optic/i, infiniband: /InfiniBand/, 'fiber-ethernet': /\bEthernet\b/, 'cellular-5g': /\b5G\b/, 'starlink-leo': /Starlink|Kuiper|low (Earth )?orbit/i, 'direct-to-phone': /satellite[\w ,]{0,40}\bphones?\b/i,
  'quic-http3': /\bQUIC\b|HTTP\/3/, bgp: /\bBGP\b/, dns: /\bDNS\b/, cdn: /\bCDNs?\b|content delivery|edge cache/i, 'battery-ups': /\bUPS\b/, 'hyperscale-hall': /hyperscale/i, 'immersion-cooling': /immersion/i,
  'high-bandwidth-memory': /\bHBM\d?\b|high-bandwidth memory/i, dram: /\bDRAM\b|\bDDR\d\b|memory modules?\b/i, 'euv-lithography': /\bEUV\b|lithography/i, 'wafer-fab': /\bwafers?\b|chip (plant|factor)|\bfabs?\b/i, 'image-sensor': /image sensor|\bcameras?\b/i,
  'lithium-ion-battery': /\bbatter(y|ies)\b|Powerwall|Megapack/i, 'industrial-robot': /\brobots?\b/i, 'smart-nic': /network cards?\b|network adapter|Ethernet adapters|SmartNIC|\bDPUs?\b/i, 'nuclear-power': /\bnuclear\b/i, supercomputer: /supercomputer/i, 'quantum-computer': /\bquantum (computer|chip|facility)/i, fpga: /\bFPGAs?\b/,
  'reusable-rocket': /\bFalcon (9|Heavy|rocket)|Starship\b/, 'neural-network': /neural network|machine learning/i, firewall: /\bfirewalls?\b/i, 'load-balancer': /load balanc/i, 'memory-cache': /Memcached?\b|\bRedis\b|\bValkey\b/, 'object-storage': /object stor(e|age)/i, 'data-warehouse': /data warehouse|lakehouse|BigQuery|Snowflake/i,
  'continuous-delivery': /CI\/CD|continuous (integration|delivery)|Spinnaker|deployment pipelines?/i, 'video-streaming': /video streaming|streaming service|Prime Video/i, 'network-switch': /\bswitches\b|\bEthernet switch\b/i, 'solar-cell': /\bsolar\b/i,
  usb: /\bUSB\b/, 'pci-express': /PCI Express|\bPCIe\b/, 'cathode-ray-tube': /cathode-ray/i, 'liquid-crystal-display': /\bLCDs?\b|liquid crystal/i, 'oled-display': /\bOLEDs?\b/, 'plasma-display': /plasma (display|screen|TV)/i, touchscreen: /touch ?screens?\b/i, 'electronic-paper': /e-paper|electronic paper|\bE Ink\b/i, 'microled-display': /micro-?LEDs?\b/i, 'quantum-dot-display': /quantum dot|\bQLED\b/i, 'virtual-reality-headset': /virtual reality|\bVR\b|mixed reality|\bQuest \d/i, 'head-up-display': /head-up display/i, 'dlp-projector': /micromirror|\bDLP\b/, 'braille-display': /braille/i, hdmi: /\bHDMI\b/, 'nixie-tube': /\bNixie\b/, 'split-flap-display': /split-flap/i, 'risc-processor': /\bRISC\b|\bArm (chips?|processors?|cores?)\b/, 'public-key-cryptography': /public[- ]key/i, 'video-compression': /\bH\.26[45]\b|video (coding|compression)/i, webassembly: /WebAssembly|\bWasm\b/, 'vector-database': /vector (database|search|store)/i, blockchain: /blockchain|\bBitcoin\b/i,
  'phonograph-record': /\b(phonograph|gramophone|vinyl) records?\b/i, 'cassette-tape': /\b(audio|compact|tape) cassettes?\b|\bcassette tapes?\b/i, vhs: /\bVHS\b/, laserdisc: /\bLaserDiscs?\b/i, minidisc: /\bMiniDiscs?\b/i, 'optical-disc': /\bCD-ROMs?\b|\bcompact discs?\b/i, dvd: /\bDVDs?\b/, 'blu-ray': /\bBlu-?ray\b/i, 'zip-disk': /\bZip (disk|drive)s?\b/,
  'core-rope-memory': /\bcore rope\b/i, 'bubble-memory': /\bbubble memory\b/i, 'rom-cartridge': /\bgame cartridges?\b/i, compactflash: /\bCompactFlash\b/i, 'sd-card': /\b(micro)?SD cards?\b/i, 'usb-flash-drive': /\bUSB (stick|flash drive|drive)s?\b/i, 'flash-memory': /\bNAND\b|\bflash (memory|chips?)\b/i,
  arduino: /\bArduino\b/, 'cnc-machine': /\bCNC\b/, 'humanoid-robot': /\bhumanoids?\b/i, drone: /\bdrones?\b/i, 'raspberry-pi': /\bRaspberry Pi\b/, '3d-printing': /\b3D[- ]print(er|ers|ed|ing)?\b/i, 'wifi-pineapple': /Wi-?Fi Pineapple/i, 'usb-rubber-ducky': /Rubber Ducky|BadUSB/i, 'magnetic-card-cloner': /magnetic stripe|card skimm/i,
  'graphics-card': /graphics cards?\b|\bGeForce\b|\bRadeon\b/i, 'web-browser': /\b(web )?browsers?\b/i, 'search-engine': /\bsearch engines?\b|\bweb search\b/i, vpn: /\bVPNs?\b/, passkey: /\bpasskeys?\b/i, 'integrated-circuit': /\bintegrated circuits?\b/i, laptop: /\blaptops?\b|\bMacBooks?\b/i, pager: /\bpagers?\b/i, fax: /\bfax(es)?\b/i, 'word-processor': /\bword processors?\b/i, photocopier: /\b(photo)?copiers?\b|\bphotocop(y|ies)\b/i, barcode: /\bbar ?codes?\b/i, 'qr-code': /\bQR codes?\b/i, 'digital-camera': /\bdigital cameras?\b/i,
};
/** Ids of the technologies that a text names. */
export const mentions = text => Object.keys(WORDS).filter(id => WORDS[id].test(text));
/** Technologies that the sign of a company part can stand for. The words of a description count only for these, because a description also names things beside the subject. */
const SIGNS = { container: ['kubernetes', 'containers'], database: ['relational-database', 'distributed-database'], model: ['large-language-model', 'ai-agents'], chat: ['large-language-model', 'ai-agents'], function: ['serverless', 'ai-agents'], queue: ['event-log'], cloud: ['virtual-machine', 'kubernetes'], gear: ['infrastructure-as-code'], cable: ['fiber-ethernet'], robot: ['industrial-robot'], camera: ['image-sensor'], solar: ['solar-cell'], wafer: ['wafer-fab', 'dram'], factory: ['wafer-fab', 'lithium-ion-battery'], router: ['network-switch'], drive: ['object-storage'], shield: ['firewall'], rocket: ['reusable-rocket'], plug: ['smart-nic', 'lithium-ion-battery'], flask: ['quantum-computer'], generator: ['nuclear-power', 'lithium-ion-battery'], video: ['video-streaming'] };
/** The technology that a company part is about, or null: the one in its name, or one in its description that its sign can stand for. */
export const subject = ({ name, what, icon }) => (icon === 'repeater' ? null /* rings of a software release, not a network */ : mentions(name)[0] || SIGNS[icon]?.find(id => WORDS[id].test(what)) || null);

/** Width of one place on the floor, free space between two lanes, and rows in an age, on the page of all technologies. */
export const PX = 1.8, GAP = .5, ROWS = 3;
/** The floor plan of one age: each lane gets as many columns as its machines need in `rows` rows, so an age with more technologies is wider and not deeper. lanes: [{ n columns, x left edge }]. */
export const plan = (counts, rows = ROWS) => { const cols = counts.map(c => Math.max(1, Math.ceil(c / rows))), W = cols.reduce((a, n) => a + n * PX + GAP, 0), deep = Math.max(1, ...counts.map((c, l) => Math.ceil(c / cols[l]))); let x = -W / 2; return { W, rows: deep, lanes: cols.map(n => { const lane = { n, x, w: n * PX + GAP }; x += lane.w; return lane; }) }; };
