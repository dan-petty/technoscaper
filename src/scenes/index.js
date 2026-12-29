export const scenes = [
  { id: 'world', name: 'World', suits: 'satellite', load: () => import('./world.js') },
  { id: 'ages', name: 'Age', suits: 'ages', load: () => import('./ages.js') },
  { id: 'tech', name: 'Tech', suits: 'ages', load: () => import('./tech.js') },
  { id: 'links', name: 'Topics', suits: 'plate', load: () => import('./links.js') },
  { id: 'section', name: 'Sites', suits: 'engraving', load: () => import('./section.js') },
  { id: 'stack', name: 'Company', suits: 'flyer', load: () => import('./stack.js') },
  { id: 'oss', name: 'OSS', suits: 'plate', load: () => import('./opensource.js') },
  { id: 'assembly', name: 'Assembly', suits: 'manual', load: () => import('./assembly.js') },
  { id: 'diagram', name: 'Diagram', suits: 'phosphor', load: () => import('./diagram.js') },
  { id: 'pair', name: 'Comparison', suits: 'ages', within: 'assembly', load: () => import('./pair.js') }, // within: not in the menu; the button of that scene lights up
];
const test = new URLSearchParams(location.search).get('scene'); // two scenes for tests, not in the menu
if (test === 'bench') scenes.push({ id: 'bench', name: 'Bench', load: () => import('./bench.js') });
if (test === 'models') scenes.push({ id: 'models', name: 'Models', load: () => import('./models.js') });
