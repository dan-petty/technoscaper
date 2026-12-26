// Components in the assembly scene. The model, its view and its sources are in the file with the same id.
const tier = (name, list) => Object.entries(list).map(([id, text]) => ({ id, name: text, tier: name }));
export const catalogue = [
  ...tier('Orbit', { geosat: 'Geostationary satellite', gpssat: 'Navigation satellite', leosat: 'Broadband satellite' }),
  ...tier('Air and radio', { airliner: 'Connected airliner', cellmast: 'Cell site', booster: 'Reusable rocket booster' }),
  ...tier('Surface', { earthstation: 'Satellite earth station', cableship: 'Cable ship', transformer: 'Power transformer', generator: 'Diesel generator', chiller: 'Air-cooled chiller', reactor: 'Nuclear reactor' }),
  ...tier('Interior', { datahall: 'Data hall', rack: 'Server rack', server: '2U server', router: 'Home router', phone: 'Smartphone', towerpc: 'Tower PC', harddisk: 'Hard disk', modem: '56k modem', switch: 'Network switch', robotarm: 'Industrial robot', scanner: 'EUV scanner', cryostat: 'Quantum computer', battery: 'Battery pack' }),
  ...tier('Small parts', { processor: 'Processor package', accelerator: 'AI accelerator module', memory: 'Memory module', nic: 'Network card', ssd: 'NVMe solid-state drive', optic: 'Optical module', tape: 'LTO tape cartridge', floppy: 'Floppy disk', corememory: 'Core memory plane', tube: 'Vacuum tube' }),
  ...tier('Underground', { manhole: 'Beach manhole', streetduct: 'Street duct' }),
  ...tier('Seabed', { repeater: 'Submarine repeater', cable: 'Submarine cable', branch: 'Branching unit', oldcable: 'Atlantic telegraph cable' }),
];
