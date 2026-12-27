// Components in the assembly scene. The model, its view and its sources are in the file with the same id.
const tier = (name, list) => Object.entries(list).map(([id, text]) => ({ id, name: text, tier: name }));
export const catalogue = [
  ...tier('Orbit', { geosat: 'Geostationary satellite', gpssat: 'Navigation satellite', leosat: 'Broadband satellite' }),
  ...tier('Air and radio', { airliner: 'Connected airliner', cellmast: 'Cell site', radiotower: 'Microwave relay tower', booster: 'Reusable rocket booster' }),
  ...tier('Surface', { earthstation: 'Satellite earth station', cableship: 'Cable ship', transformer: 'Power transformer', generator: 'Diesel generator', chiller: 'Air-cooled chiller', reactor: 'Nuclear reactor' }),
  ...tier('Interior', { datahall: 'Data hall', rack: 'Server rack', airack: 'Liquid-cooled AI rack', mainframe: 'Mainframe', exascale: 'Supercomputer cabinet', server: '2U server', router: 'Home router', phone: 'Smartphone', towerpc: 'Tower PC', harddisk: 'Hard disk', modem: '56k modem', switch: 'Network switch', robotarm: 'Industrial robot', scanner: 'EUV scanner', cryostat: 'Quantum computer', battery: 'Battery pack' }),
  ...tier('Small parts', { processor: 'Processor package', accelerator: 'AI accelerator module', memory: 'Memory module', nic: 'Network card', ssd: 'NVMe solid-state drive', optic: 'Optical module', camerachip: 'Camera module', tape: 'LTO tape cartridge', floppy: 'Floppy disk', corememory: 'Core memory plane', tube: 'Vacuum tube' }),
  ...tier('Early machines', { opticaltower: 'Optical telegraph tower', telegraph: 'Telegraph station', wallphone: 'Wall telephone', switchboard: 'Manual switchboard', stepswitch: 'Step-by-step switch', tabulator: 'Punched-card tabulator', sparkgap: 'Spark transmitter', teleprinter: 'Teleprinter', relay: 'Telephone relay', transistor: 'First transistor', delayline: 'Mercury delay line', drummemory: 'Magnetic drum memory', tapedrive: 'Magnetic tape drive', ramac: 'First disk drive', rubylaser: 'Ruby laser', telstar: 'Telstar', cesiumclock: 'Cesium atomic clock', minicomputer: 'Minicomputer', system360: 'Mainframe of 1965', imp: 'ARPANET packet switch', cray: 'Supercomputer of 1976', terminal: 'Video terminal', ethertap: 'Ethernet tap', homecomputer: 'Home computer', cdplayer: 'Compact disc player', brickphone: 'First handheld cell phone' }),
  ...tier('Underground', { manhole: 'Beach manhole', streetduct: 'Street duct' }),
  ...tier('Seabed', { repeater: 'Submarine repeater', cable: 'Submarine cable', branch: 'Branching unit', oldcable: 'Atlantic telegraph cable' }),
];
/** The machine of a door. A door can also name a part of the machine: telegraph-morse-key. */
export const machineOf = door => catalogue.find(c => c.id === door?.split('-')[0]);
