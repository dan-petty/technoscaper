// The technology models: one file for each group. A file exports { id: kit => model }; a model stands on y = 0, about 1 x 1 wide and up to 1.5 high, front towards +z.
const FILES = ['wired-a', 'wired-b', 'wireless-a', 'wireless-b', 'computing-a', 'computing-b', 'software-a', 'software-b', 'basics', 'hardware', 'services', 'radio', 'smart', 'media', 'bench', 'screens', 'storage', 'everyday', 'security', 'guards', 'pages', 'probes', 'roots', 'sensors', 'house', 'consoles'];
const load = f => import(`./${f}.js`).then(m => m.default, () => ({}));
let all; export const models = () => (all ??= Promise.all(FILES.map(load)).then(l => Object.assign({}, ...l)));
export { FILES, load };
