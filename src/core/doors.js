// Where a click leads, in one table for all scenes. A door is 'scene:arg'. A thing without an entry has no page of its own.
export const go = door => { if (!door) return undefined; const i = door.indexOf(':'); return i < 0 ? { scene: door, arg: '' } : { scene: door.slice(0, i), arg: door.slice(i + 1) }; };
/** The point in the drawing where a door is, or undefined. The `at` of a machine part is a list of numbers, its place inside the machine, and not a point of the drawing. */
export const spot3 = d => (d.at?.isVector3 ? d.at : d.item?.at?.());
/** What a click does, in words. title: the name of the page that opens, or 'it' for the thing itself. */
export const says = ({ scene, arg }, title) => (scene === 'diagram' && arg === 'you' ? 'Click to see what your own request tells.' : /^age-/.test(arg) ?  'Click to see all its technologies.' : /^all-/.test(arg) ? 'Click to compare its companies.' : /^headers-/.test(arg) ? 'Click to see its packet header, bit by bit.' : /^(failures|security|privacy|states)-/.test(arg) ? 'Click to see how it happened.' : arg === 'protect' ? 'Click to see what helps against tracking.' : arg === 'privacy' ? 'Click to see who follows you.' : arg === 'states' ? 'Click to see what states do with the network.' : scene === 'world' && /^(tech|part)-/.test(arg) ? 'Click to see where it is.' : title ? { tech: title === 'it' ? 'Click to read about it.' : `Click to read about: ${title}.`, assembly: /-/.test(arg) ? `Click to see it inside: ${title}.` : title === 'it' ? 'Click to take it apart.' : `Click to take apart: ${title}.`, section: title === 'it' ? 'Click to go there.' : `Click to go to ${title}.` }[scene] : null) || { tech: 'Click to read about the technology.', assembly: 'Click to take one apart.', section: 'Click to go to the place.', stack: 'Click to open the company.', links: 'Click to compare the ways to carry a signal.', pair: 'Click to see the two side by side.', world: 'Click to go to the globe.', diagram: 'Click to go in.' }[scene];
const all = (names, door) => Object.fromEntries(names.map(n => [n, door]));

/** The technology page of each machine. */
export const ABOUT = {
  raspberrypi: 'raspberry-pi', printer3d: '3d-printing', arduino: 'arduino', cncmill: 'cnc-machine', humanoid: 'humanoid-robot', ecar: 'electric-car', elevator: 'elevator', refrigerator: 'refrigerator',
  opticaltower: 'optical-telegraph', radiotower: 'microwave-relay', telstar: 'telstar', voyager: 'voyager',
  cesiumclock: 'atomic-clock', ethertap: 'ethernet', cdplayer: 'optical-disc',
  delayline: 'delay-line-memory', drummemory: 'drum-memory', imp: 'arpanet',
  brickphone: 'cellular-1g', camerachip: 'image-sensor', airack: 'ai-rack',
  datacenter: 'hyperscale-hall', geosat: 'geostationary-relay', gpssat: 'gps', leosat: 'starlink-leo', cellmast: 'cellular-4g', earthstation: 'geostationary-relay', cableship: 'submarine-fiber-cable', datahall: 'raised-floor-room', rack: 'rack-server', server: 'rack-server',
  router: 'passive-optical-network', phone: 'smartphone', towerpc: 'desktop-pc', harddisk: 'winchester-disk', modem: 'modem', manhole: 'submarine-fiber-cable', streetduct: 'optical-fiber', repeater: 'erbium-amplifier', cable: 'submarine-fiber-cable', branch: 'branching-unit',
  processor: 'microprocessor', ssd: 'nvme-ssd', optic: 'fiber-ethernet', tape: 'lto-tape', floppy: 'floppy-disk', corememory: 'core-memory', tube: 'vacuum-tube', oldcable: 'submarine-telegraph-cable',
  booster: 'reusable-rocket', reactor: 'nuclear-power', transformer: 'transformer', switch: 'network-switch', robotarm: 'industrial-robot', scanner: 'euv-lithography', cryostat: 'quantum-computer', battery: 'lithium-ion-battery', accelerator: 'gpu-server', memory: 'dram', nic: 'smart-nic',
  telegraph: 'electric-telegraph', wallphone: 'copper-telephone-line', switchboard: 'manual-switchboard', stepswitch: 'step-by-step-exchange', sparkgap: 'spark-gap-telegraphy', teleprinter: 'teleprinter', relay: 'relay-computer', transistor: 'transistor', tapedrive: 'magnetic-tape-reel',
  ramac: 'ramac-disk', rubylaser: 'laser', minicomputer: 'minicomputer', system360: 'transistor-mainframe', cray: 'supercomputer', mainframe: 'mainframe-today', exascale: 'supercomputer', tabulator: 'punched-card', eniac: 'valve-computer', enigma: 'cipher-machine', appleii: 'home-computer', terminal: 'video-terminal', homecomputer: 'home-computer',
};
/** The machine to take apart for a technology. */
export const APART = { 'optical-telegraph': 'opticaltower', 'microwave-relay': 'radiotower', telstar: 'telstar', voyager: 'voyager', 'atomic-clock': 'cesiumclock', ethernet: 'ethertap', 'optical-disc': 'cdplayer', 'delay-line-memory': 'delayline', 'drum-memory': 'drummemory', arpanet: 'imp', 'cellular-1g': 'brickphone', 'image-sensor': 'camerachip', 'ai-rack': 'airack', 'punched-card': 'tabulator', 'video-terminal': 'terminal', 'home-computer': 'homecomputer', 'valve-computer': 'eniac', 'cipher-machine': 'enigma', 'submarine-fiber-cable': 'cable', gps: 'gpssat', 'starlink-leo': 'leosat', 'geostationary-relay': 'geosat', modem: 'modem', 'helium-disk': 'harddisk', 'rack-server': 'server', 'cellular-4g': 'cellmast', smartphone: 'phone', 'hyperscale-hall': 'datacenter', 'raised-floor-room': 'datahall', 'passive-optical-network': 'router', 'erbium-amplifier': 'repeater', 'branching-unit': 'branch', 'desktop-pc': 'towerpc', 'winchester-disk': 'harddisk', 'optical-fiber': 'streetduct', microprocessor: 'processor', 'nvme-ssd': 'ssd', 'fiber-ethernet': 'optic', 'lto-tape': 'tape', 'floppy-disk': 'floppy', 'core-memory': 'corememory', 'vacuum-tube': 'tube', 'submarine-telegraph-cable': 'oldcable',
  'reusable-rocket': 'booster', 'nuclear-power': 'reactor', transformer: 'transformer', 'network-switch': 'switch', 'industrial-robot': 'robotarm', 'euv-lithography': 'scanner', 'quantum-computer': 'cryostat', 'lithium-ion-battery': 'battery', 'gpu-server': 'accelerator', 'high-bandwidth-memory': 'accelerator', dram: 'memory', 'smart-nic': 'nic',
  'electric-telegraph': 'telegraph', 'morse-code': 'telegraph-morse-key', 'copper-telephone-line': 'wallphone', 'manual-switchboard': 'switchboard', 'step-by-step-exchange': 'stepswitch', 'spark-gap-telegraphy': 'sparkgap', teleprinter: 'teleprinter', 'relay-computer': 'relay', transistor: 'transistor', 'magnetic-tape-reel': 'tapedrive',
  'ramac-disk': 'ramac', laser: 'rubylaser', minicomputer: 'minicomputer', 'transistor-mainframe': 'system360', supercomputer: 'cray', 'mainframe-today': 'mainframe',
  'raspberry-pi': 'raspberrypi', '3d-printing': 'printer3d', arduino: 'arduino', 'cnc-machine': 'cncmill', 'humanoid-robot': 'humanoid', 'electric-car': 'ecar', elevator: 'elevator', refrigerator: 'refrigerator',
  'cathode-ray-tube': 'terminal-picture-tube', 'indicator-lamps': 'minicomputer-front-panel', 'liquid-crystal-display': 'printer3d-display-and-knob', 'oled-display': 'phone-display', touchscreen: 'phone-cover-glass', 'led-display': 'brickphone-keypad-and-display', 'vacuum-fluorescent-display': 'cdplayer-front-panel', vga: 'towerpc-expansion-cards', hdmi: 'raspberrypi-screen-sockets' };
/** The packet header of a technology that is a protocol. A family of protocols opens the one that carries the others. */
export const HEADER = { 'tcp-ip': 'ipv4', ipv6: 'ipv6', 'quic-http3': 'quic', tls: 'tls', ssh: 'ssh', dns: 'dns', ntp: 'ntp', bgp: 'bgp', 'world-wide-web': 'http2', ethernet: 'ethernet', wifi: 'wifi', arpanet: 'arpanet' };
/** What a second click on a technology opens: the machine that comes apart, or else its packet header. */
export const inner = id => (APART[id] ? { scene: 'assembly', arg: APART[id] } : HEADER[id] ? { scene: 'links', arg: `headers-${HEADER[id]}` } : null);
/** Parts of the machines, by their names. */
export const PARTS = {
  raspberrypi: { Processor: 'tech:risc-processor', Memory: 'tech:dram', 'Memory card': 'tech:sd-card', 'USB sockets': 'tech:usb', 'Network socket': 'tech:twisted-pair-ethernet', 'Radio module': 'tech:wifi', Camera: 'assembly:camerachip', 'Screen sockets': 'tech:hdmi' },
  arduino: { 'Small lamps': 'tech:indicator-lamps', Lamp: 'tech:led-display', Microcontroller: 'tech:microprocessor', 'USB socket': 'tech:usb' },
  humanoid: { 'Motion sensor': 'tech:motion-sensor', Head: 'assembly:camerachip', Computer: 'tech:neural-network', Battery: 'assembly:battery', ...all(['Joints', 'Arms'], 'assembly:robotarm') },
  opticaltower: all(['Regulator', 'Indicator arms'], 'tech:optical-telegraph'), radiotower: { ...all(['Antennas and roof', 'Waveguides', 'Radio bays'], 'tech:microwave-relay'), 'Open radio bay': 'assembly:tube', 'Emergency engine': 'assembly:generator' },
  voyager: { 'Magnetometer boom': 'tech:magnetometer', 'High-gain antenna': 'tech:deep-space-network', 'Golden Record': 'tech:phonograph-record', Computers: 'tech:integrated-circuit', 'Tape recorder': 'tech:magnetic-tape-reel', 'Nuclear batteries': 'tech:nuclear-battery' },
  telstar: { ...all(['Upper skin', 'Lower skin'], 'tech:solar-cell'), ...all(['Receiving antenna', 'Transmitting antenna'], 'tech:telstar') },
  cesiumclock: { ...all(['Cesium oven', 'Microwave cavity', 'Detector'], 'tech:atomic-clock'), 'Front panel': 'tech:indicator-lamps' }, ethertap: { 'Cable jacket': 'tech:ethernet', 'Center wire': 'tech:coaxial-cable', 'Interface card': 'assembly:nic' }, cdplayer: { 'Front panel': 'tech:vacuum-fluorescent-display', Disc: 'tech:optical-disc', 'Laser pickup': 'tech:laser' },
  delayline: { 'Mercury channels': 'tech:delay-line-memory', ...all(['Amplifier chassis', 'Recirculation chassis'], 'assembly:tube') }, drummemory: { 'Magnetic coat': 'tech:drum-memory', 'Read and write head': 'assembly:harddisk' },
  imp: { 'Control panel': 'tech:indicator-lamps', 'Core memory': 'assembly:corememory', 'Processor drawer': 'assembly:minicomputer', 'Modem and host interfaces': 'tech:arpanet', 'Line and host cables': 'tech:leased-line', 'Tape reader': 'tech:punched-tape' },
  brickphone: { Microphone: 'tech:microphone', 'Keypad and display': 'tech:led-display', 'Logic board': 'tech:microprocessor', Antenna: 'tech:cellular-1g' }, camerachip: { ...all(['Image sensor', 'Sensor corner, enlarged'], 'tech:image-sensor') },
  airack: { 'Rack frame': 'assembly:rack', 'Management switches': 'assembly:switch', 'Processor boards': 'assembly:accelerator', 'Open compute tray': 'tech:gpu-server' },
  ecar: { 'Battery pack': 'assembly:battery', 'Electric motor': 'tech:electric-motor', Inverter: 'tech:transistor', 'Charging socket': 'diagram:aws-charging', 'Heat pump': 'assembly:refrigerator', Dashboard: 'tech:head-up-display', Body: 'tech:light-emitting-diode', Radar: 'tech:radar', 'Warning loudspeaker': 'tech:loudspeaker' },
  elevator: { Motor: 'tech:electric-motor', 'Button panel': 'tech:electroluminescent-display', 'Light curtain': 'tech:light-sensor', Controller: 'tech:microprocessor' },
  refrigerator: { 'Motor and pump': 'tech:electric-motor', 'Control and light': 'tech:thermistor', 'Hot coil': 'assembly:chiller' },
  battery: { 'Car sockets': 'assembly:ecar', 'Cell monitors': 'tech:thermistor' },
  geosat: { 'Solar wing': 'tech:solar-cell' },
  gpssat: { ...all(['L-band antenna', 'Transmitters'], 'tech:gps'), 'Atomic clocks': 'tech:atomic-clock', 'Solar wing': 'tech:solar-cell' },
  leosat: { 'Phased arrays': 'tech:starlink-leo', 'Gateway antenna': 'assembly:earthstation', 'Laser terminal': 'tech:laser-crosslink', 'Solar array': 'tech:solar-cell' },
  airliner: { 'Satellite antenna': 'tech:geostationary-relay', 'Cabin network': 'tech:wifi' },
  cellmast: { ...all(['Panel antenna', 'Radio unit', 'Equipment cabinet'], 'tech:cellular-4g'), 'Antenna elements': 'tech:cellular-5g', 'Microwave dish': 'tech:microwave-relay' },
  cableship: { ...all(['Cable tanks', 'Linear cable engine', 'Drum engine'], 'assembly:cable'), 'Sea plough': 'tech:submarine-fiber-cable' },
  datacenter: { 'Data halls': 'assembly:datahall', 'Power rooms': 'tech:battery-ups', 'Backup generators': 'assembly:generator', Substation: 'assembly:transformer', 'Meet-me room': 'tech:internet-exchange', Chillers: 'assembly:chiller', 'Entrance and control room': 'tech:liquid-crystal-display' },
  datahall: { ...all(['Rack row A', 'Rack row B'], 'assembly:rack'), 'Raised floor': 'tech:raised-floor-room', 'Cooling units': 'assembly:chiller', 'Cable trays': 'tech:fiber-ethernet', 'Power distribution unit': 'tech:liquid-crystal-display' },
  rack: { 'Power strip': 'tech:liquid-crystal-display', '1U servers': 'tech:rack-server', '2U servers': 'assembly:server', 'Network switches': 'assembly:switch', UPS: 'tech:battery-ups', 'Cable bundle': 'tech:twisted-pair-ethernet' },
  server: { ...all(['Drive cage', 'Hot-swap drive'], 'assembly:harddisk'), Mainboard: 'assembly:processor-socket', Processors: 'assembly:processor', 'Network cards': 'assembly:nic' },
  router: { ...all(['Router cover', 'Terminal cover'], 'tech:indicator-lamps'), Antennas: 'tech:wifi', 'Router board': 'tech:router', 'Network cable': 'tech:twisted-pair-ethernet', ...all(['Optical module', 'Terminal board'], 'tech:passive-optical-network'), 'Fiber plug': 'tech:optical-fiber' },
  switch: { 'Optical modules': 'assembly:optic', 'Control computer': 'assembly:processor', Chassis: 'assembly:rack' }, nic: { Bracket: 'tech:indicator-lamps', 'Optical modules': 'assembly:optic', Slot: 'assembly:server' }, memory: { Slot: 'assembly:server' }, accelerator: { Baseboard: 'assembly:server' },
  phone: { 'Cover glass': 'tech:touchscreen', Display: 'tech:oled-display', 'Main board': 'assembly:processor' },
  towerpc: { 'CD-ROM drive': 'tech:optical-disc', 'Floppy drive': 'assembly:floppy', 'Hard disk': 'assembly:harddisk', Mainboard: 'assembly:processor', ...all(['Picture tube', 'Monitor case'], 'tech:cathode-ray-tube'), 'Expansion cards': 'tech:vga' },
  cncmill: { 'Control panel': 'tech:liquid-crystal-display' }, printer3d: { 'Display and knob': 'tech:liquid-crystal-display' }, robotarm: { 'Teach pendant': 'tech:liquid-crystal-display' },
  chiller: { 'Control box': 'tech:touchscreen', 'Screw compressors': 'assembly:refrigerator-motor-and-pump' }, generator: { 'Control cabinet': 'tech:liquid-crystal-display' }, transformer: { ...all(['Steel core', 'Upper yoke'], 'tech:transformer'), 'Copper windings': 'tech:electromagnet', 'Control cabinet': 'tech:liquid-crystal-display' }, enigma: { 'Lamp board': 'tech:indicator-lamps' },
  harddisk: all(['Top platter', 'Middle platter', 'Bottom platter', 'Head stack'], 'tech:winchester-disk'),
  modem: { Speaker: 'tech:loudspeaker', 'Line transformer': 'tech:transformer', ...all(['Status lights', 'Front lens'], 'tech:indicator-lamps'), 'Signal processor': 'tech:modem', ...all(['Phone jacks', 'Phone cord'], 'tech:copper-telephone-line') },
  manhole: { ...all(['Sea cable', 'Sea ducts'], 'assembly:cable'), ...all(['Land cable', 'Splice closure'], 'assembly:streetduct') },
  streetduct: all(['Splice closure', 'Slack coil', 'Ducts'], 'tech:optical-fiber'),
  repeater: { 'Amplifier section': 'tech:erbium-amplifier', 'Sea cable': 'assembly:cable' },
  cable: { 'Copper conductor': 'assembly:repeater', ...all(['Fiber tube', 'Optical fibers'], 'tech:optical-fiber') },
  processor: { 'Silicon chip': 'tech:microprocessor', Socket: 'assembly:server' },
  ssd: { Controller: 'tech:nvme-ssd', 'Flash memory': 'tech:flash-memory', Slot: 'assembly:towerpc' },
  optic: { Lasers: 'tech:laser', 'Signal processor': 'tech:microprocessor', 'Photonic chip': 'tech:coherent-optics', 'Fiber ribbon': 'tech:optical-fiber', 'Circuit board': 'tech:router' },
  tape: { Tape: 'tech:lto-tape' },
  floppy: { 'Magnetic disk': 'tech:floppy-disk' },
  corememory: { 'Magnetic rings': 'tech:core-memory' },
  tube: { Grid: 'tech:vacuum-tube' },
  oldcable: { 'Gutta-percha': 'assembly:cable', 'Copper strand': 'tech:electric-telegraph' },
  branch: { ...all(['Trunk leg', 'Main leg', 'Branch leg'], 'assembly:cable'), 'Relay unit': 'tech:branching-unit' },
  telegraph: { 'Morse key': 'tech:electric-telegraph', 'Paper strip': 'tech:morse-code', 'Line wire': 'assembly:oldcable' },
  wallphone: { Backboard: 'tech:copper-telephone-line', 'Hand generator': 'assembly:switchboard' },
  switchboard: { ...all(['Line wires', 'Line jacks'], 'tech:copper-telephone-line'), 'Head receiver': 'assembly:wallphone', 'Cord pairs': 'assembly:stepswitch' },
  stepswitch: { Relays: 'assembly:relay', Wipers: 'tech:step-by-step-exchange', 'Contact banks': 'assembly:switchboard' },
  sparkgap: { 'Morse key': 'assembly:telegraph', 'Spark gap': 'tech:spark-gap-telegraphy', 'Aerial and earth leads': 'tech:alternator-longwave' },
  relay: { 'Contact springs': 'tech:relay-computer', Armature: 'assembly:stepswitch' },
  teleprinter: { ...all(['Keyboard', 'Selector'], 'tech:baudot-code'), 'Type basket': 'tech:typewriter' },
  transistor: { 'Germanium crystal': 'assembly:processor', 'Gold foil': 'tech:transistor' },
  tapedrive: { 'Magnetic tape': 'assembly:tape', 'Logic panel': 'assembly:transistor', Cabinet: 'assembly:system360' },
  ramac: { 'Disk array': 'assembly:harddisk', 'Access arms': 'tech:ramac-disk' },
  rubylaser: { 'Ruby rod': 'tech:laser' },
  minicomputer: { 'Front panel': 'tech:indicator-lamps', 'Core memory': 'assembly:corememory', 'Flip-chip card': 'assembly:transistor', 'Processor modules': 'assembly:processor' },
  system360: { 'Console panel': 'tech:indicator-lamps', 'Microprogram store': 'tech:punched-card', 'Core storage': 'assembly:corememory', 'Logic gate A': 'assembly:transistor', 'Channel cables': 'assembly:tapedrive', Frame: 'assembly:mainframe' },
  mainframe: { 'Support elements': 'tech:liquid-crystal-display', 'Processor modules': 'assembly:processor', 'Processor drawers': 'assembly:memory', Frame: 'tech:mainframe-today' },
  cray: { 'Wire mat': 'tech:twisted-pair-ethernet', Tower: 'assembly:exascale' },
  tabulator: { 'Punched card': 'tech:punched-card' },
  terminal: { ...all(['Picture tube', 'Video monitor board'], 'tech:cathode-ray-tube'), 'Keyboard cover': 'tech:indicator-lamps', 'Terminal controller': 'assembly:processor', 'Access cover': 'tech:modem', Keyboard: 'tech:ascii' },
  appleii: { Loudspeaker: 'tech:loudspeaker', Processor: 'assembly:processor', 'Working memory': 'tech:dram' },
  eniac: { ...all(['Number lamps', 'Program lamps'], 'tech:indicator-lamps'), 'Decade unit': 'assembly:tube', 'Program tubes': 'assembly:tube', 'Other decades': 'tech:vacuum-tube' },
  homecomputer: { Processor: 'assembly:processor', 'Main board': 'tech:dram', Datasette: 'tech:cassette-tape', 'Television cable': 'tech:coaxial-cable', 'Video chip': 'tech:television' },
  exascale: { 'Open blade': 'assembly:accelerator', 'Switch blades': 'assembly:switch', 'Network cables': 'assembly:optic', 'Compute blades': 'tech:blade-server', Cabinet: 'tech:supercomputer' },
};
/** Where a part of a machine leads: its own door, or the technology in its note (data/parts). */
export const into = (id, name, note) => go(PARTS[id]?.[name] || (note?.tech && `tech:${note.tech}`));
/** What a click on a site in a real place opens: a typical machine of that kind. */
export const SITE = { datacentre: 'assembly:datacenter', exchange: 'assembly:router', substation: 'assembly:transformer', mast: 'assembly:cellmast', cell_mast: 'assembly:cellmast', cable_landing: 'assembly:cable', dish: 'assembly:earthstation', earth_station: 'assembly:earthstation', fab: 'tech:microprocessor', power_plant: 'assembly:generator' };
/** The machine that the sign of a company part shows, by the sign. A list has the words that must be in the text of the part, because one sign stands for several things: the first match counts, and no match means no machine. */
export const INSIDE = {
  datahall: [[/\b(halls?|rooms?)\b/i, 'datahall'], [/./, 'datacenter']], rack: [[/^(El Capitan|Frontier|Aurora)\b/, 'exascale'], [/./, 'rack']], server: [[/^.{0,30}memory module/i, 'memory'], [/^IBM z\d+|^Mainframes\b/, 'mainframe'], [/./, 'server']], wafer: [[/\bEUV\b|High NA/, 'scanner'], [/\bDRAM\b/, 'memory']], router: [[/network cards?|infrastructure processors?/i, 'nic'], [/./, 'switch']], transformer: 'transformer', satellite: 'leosat', chip: [[/^[\w ]*\bCPUs?\b/, 'processor'], [/\bGPUs?\b|AI (chip|accelerator)s\b|\bTPU/i, 'accelerator'], [/\bHBM/, 'accelerator'], [/\bDRAM\b|memory modules?/i, 'memory'], [/network cards?|\bDPU/i, 'nic'], [/./, 'processor']], robot: [[/\brobots\b|service robot/i, 'robotarm']], rocket: [[/\bFalcon\b/, 'booster']], plug: [[/\bbatter(y|ies)\b/i, 'battery'], [/Ethernet adapters|network cards?/i, 'nic']], flask: [[/^.{0,40}quantum computer/i, 'cryostat']],  phone: 'phone', mast: 'cellmast',
  cable: [[/subsea|submarine|sea floor|\bPacific\b/i, 'cable'], [/optical/i, 'optic'], [/\bfiber/i, 'streetduct']], drive: [[/flash drive|solid-state/i, 'ssd'], [/./, 'harddisk']], generator: [[/nuclear/i, 'reactor'], [/\bbatter(y|ies)\b/i, 'battery'], [/\bma(ke|de)s? .*electricity|\bturbines?\b/i, 'generator']], dish: [[/\bsites\b/i, 'earthstation']],
  car: [[/\bModel [3Y]\b|\bCybercab\b|^Electric cars\b/, 'ecar']],
  laser: [[/laser terminals/i, 'leosat-laser-terminal'], [/fiber|optic/i, 'optic'], [/recording head|\bdisk\b/i, 'harddisk']],
};
/** The machine to take apart for a part of a company, or null. part: { name, what, icon }. */
export const machine = ({ name, what, icon }) => { const to = Object.hasOwn(INSIDE, icon) ? INSIDE[icon] : null; return Array.isArray(to) ? to.find(([words]) => words.test(`${name} ${what}`))?.[1] || null : to; };
/** The name of a machine part in an address: assembly:rack-ups. */
export const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Ways to carry a signal: ids of core/media.js. */
export const MEDIUM = {
  'telegraph-wire': 'tech:electric-telegraph', 'copper-pair': 'tech:copper-telephone-line', coax: 'tech:coaxial-cable', fiber: 'tech:optical-fiber', 'hollow-fiber': 'tech:hollow-core-fiber', 'radio-hf': 'tech:hf-shortwave', microwave: 'tech:microwave-relay',
  troposcatter: 'tech:troposcatter', 'satellite-geo': 'tech:geostationary-relay', 'satellite-leo': 'tech:starlink-leo', cellular: 'tech:cellular-4g', power: 'tech:power-line-communication',
};
/** The network on the globe that shows a technology at work: ids of data/backbones.json. */
export const NET = { 'optical-telegraph': 'chappe-1840', 'electric-telegraph': 'us-telegraph-1861', 'copper-telephone-line': 'us-telephone-1915', 'coaxial-cable': 'bell-coaxial-1953', 'microwave-relay': 'att-microwave-1951', arpanet: 'arpanet-1977', 'tcp-ip': 'nsfnet-t1-1988', 'microwave-trading': 'chicago-nj-microwave', 'optical-fiber': 'tea-next' };
/** The machine that stands for each of the seven ages. */
export const AGE = ['tech:electric-telegraph', 'tech:vacuum-tube', 'tech:magnetic-tape-reel', 'tech:video-terminal', 'assembly:towerpc', 'assembly:rack', 'tech:starlink-leo'];
/** Satellites on the globe: names of the groups in data/orbits.json. */
export const ORBIT = { GPS: 'tech:gps', Galileo: 'tech:gps', Geostationary: 'tech:geostationary-relay', Starlink: 'tech:starlink-leo', ISS: 'tech:tdrs', Hubble: 'tech:tdrs' };
/** Models of a diagram, by their ids in parts/icons.js: only those that stand for one real machine or one technology. */
export const KIND = {
  user: 'diagram:you', users: 'diagram:you', server: 'assembly:server', phone: 'assembly:phone', drive: 'assembly:harddisk', datahall: 'assembly:datacenter', rack: 'assembly:rack', mast: 'assembly:cellmast', satellite: 'assembly:leosat', globe: 'world', database: 'tech:relational-database', queue: 'tech:event-log', browser: 'tech:web-browser', cloud: 'tech:public-cloud', model: 'tech:large-language-model', robot: 'tech:ai-agents', drone: 'tech:drone', battery: 'assembly:battery',
  router: 'tech:router', switch: 'assembly:switch', dns: 'tech:dns', chip: 'tech:microprocessor', container: 'tech:containers', layers: 'tech:containers', function: 'tech:serverless', branch: 'tech:git', certificate: 'tech:tls', etcd: 'tech:consensus', ...all(['pod', 'pods', 'apiserver', 'controller', 'kubelet', 'scheduler', 'extension'], 'tech:kubernetes'),
};
/** Words in a diagram that name a technology. The first match counts, so the narrow ones stand first. */
export const WORDS = {
  'smtp-email': /\be-?mails?\b|\bSMTP\b/i, tls: /\b(m?TLS|SSL|HTTPS)\b|\bcertificates?\b|\bencrypt/i, ssh: /\bSSH\b/i, 'quic-http3': /\bQUIC\b|\bHTTP\/3\b/i, 'tcp-ip': /\b(TCP|UDP|SYN|ACK)\b/i, 'world-wide-web': /\b(HTTP|HTML|browser)\b|\bweb ?(page|site)s?\b/i, dns: /\bDNS\b|\bresolvers?\b|\bname ?servers?\b/i, cdn: /\bCDNs?\b/i, bgp: /\bBGP\b/i, ntp: /\bNTP\b/i, ptp: /\bPTP\b/i, snmp: /\bSNMP\b/i,
  gps: /\b(GPS|GNSS|Galileo)\b/i, wifi: /\bWi-?Fi\b/i, bluetooth: /\bBluetooth\b/i, lora: /\bLoRa(WAN)?\b/i, 'starlink-leo': /\bStarlink\b/i, 'cellular-5g': /\b5G\b/i, 'cellular-4g': /\b(4G|LTE)\b/i, 'cellular-3g': /\b3G\b/i, 'cellular-2g': /\b(2G|GSM)\b/i, router: /\brouters?\b/i, 'internet-exchange': /\binternet exchange\b|\bIXP\b/i, dsl: /\bDSL\b/i, modem: /\bmodems?\b/i, 'optical-fiber': /\bfib(er|re)( optic)?s?\b/i,
  kubernetes: /\b(kubernetes|k8s|k3s)\b/i, 'service-mesh': /\bservice mesh\b|\bistio\b/i, containers: /\b(docker|podman|containerd|containers?)\b/i, 'virtual-machine': /\bVMs?\b|\bvirtual machines?\b|\bhypervisors?\b/i, serverless: /\b(serverless|lambda)\b/i, 'configuration-management': /\b(ansible|puppet|chef|saltstack)\b/i, 'infrastructure-as-code': /\b(terraform|opentofu|pulumi)\b/i, git: /\bgit(hub|lab|ea)?\b/i, opentelemetry: /\b(opentelemetry|otel|telemetry|prometheus|grafana)\b/i, consensus: /\b(etcd|raft|paxos|zookeeper)\b/i,
  'distributed-database': /\b(mongo(db)?|cassandra|dynamo(db)?|spanner|cockroach(db)?)\b/i, 'relational-database': /\b(my|postgre)?SQL\b|\b(postgres|mariadb|sqlite)\b/i, 'event-log': /\bkafka\b/i, 'public-cloud': /\b(AWS|Azure|GCP|S3)\b/i, 'mainframe-today': /\bmainframes?\b/i, 'gpu-server': /\bGPUs?\b/i, 'tensor-processor': /\bTPUs?\b/i, microprocessor: /\bCPUs?\b/i, 'lto-tape': /\btape (library|cartridge|drive)\b|\bLTO\b/i, 'nvme-ssd': /\b(NVMe|SSD)s?\b/i, 'battery-ups': /\bUPS\b/,
  'large-language-model': /\bLLMs?\b|\blanguage model\b|\b(GPT|Claude|Gemini|Llama)\b/i, 'ai-agents': /\bAI agents?\b|^agents?$/i, 'client-server': /\b(micro ?)?services?\b|\bAPIs?\b/i,
};
const named = text => Object.keys(WORDS).find(id => WORDS[id].test(text || ''));
/** The door of a box in a diagram: the technology that its text names, or what its model stands for, or the technology that the title of its group names. */
export const box = (text, kind, group) => { if (/^users?$/.test(kind)) return go(KIND[kind]); /* a person in a diagram is the reader */ const id = named(text); return go(id ? `tech:${id}` : KIND[kind] || (named(group) && `tech:${named(group)}`)); };

/** What the browser does with the address of a page. A page that the visitor opens becomes a step of the Back button. All else changes the address of the present step: the first page, a page that Back or a typed address opened, a slider, a style, and a drawing on the page of another site, whose Back button is not ours. */
export const step = ({ hash, now, opened, embed }) => (hash === now ? null : opened && !embed ? 'push' : 'replace');
/** The part of an address after the ?, without the stopped boxes of a diagram: they belong to one page. */
export const unstopped = search => { const rest = search.replace(/^\?/, '').split('&').filter(x => x && !/^stopped=/.test(x)).join('&'); return rest && `?${rest}`; };
/** The way back out, as the browser can keep it with a step. */
export const kept = trail => trail.map(({ scene, arg, title }) => ({ scene, arg, title }));
