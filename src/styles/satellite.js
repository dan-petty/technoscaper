// True colour: satellite and air photos on the real relief, with thin drawing lines on top.
export default {
  id: 'satellite', name: 'Satellite', scheme: 'dark', note: 'Real satellite and air photos on the relief, with drawn objects and lines on top', map: 'day',
  letters: '#10141a', // names on light ground
  css: { paper: '#10141a', ink: '#f6f7f8', soft: '#a9b2bd', signal: '#ffd23f', font: 'Archivo, system-ui, sans-serif', label: 'Archivo, system-ui, sans-serif', 'label-size': '13px' },
  ss: 2, ao: 1, aoRadius: .05, glow: 0, edge: { sil: 1.5, part: 1, crease: .7, creaseCos: .8, jump: 6 }, light: [-.5, .75, .35],
  roles: {
    ink: { color: '#f6f7f8', width: 1.1, alpha: .8 }, ghost: { color: '#f6f7f8', width: .8, alpha: .4, hidden: .3 }, assembly: { color: '#f6f7f8', width: 1.2, dash: [6, 4], hidden: 0 },
    signal: { color: '#ffd23f', width: 1.8, hidden: .3, pulse: [90, 18, 70], pulseColor: '#ffffff' }, fibre: { color: '#ffd23f', width: 1.8, hidden: .3, pulse: [120, 18, 110], pulseColor: '#ffffff' }, radio: { color: '#8fe3ff', width: 1.1, dash: [2, 4], hidden: .2 }, orbit: { color: '#f6f7f8', width: .8, alpha: .5, dash: [10, 4], hidden: .1 },
  },
  heat: { ramp: ['#33204f', '#5c2469', '#94316b', '#cd4b55', '#ee7d3b', '#fab94c', '#fdf1ab'], blank: ['#59616b', '#9aa3ae'] },
  uniforms: { uPaper: '#10141a', uInk: '#0a0c10', uLine: '#f6f7f8', uHotC: '#ffd23f' },
  paint: `
  const vec3 SPOT[4] = vec3[4](vec3(.80, .83, .86), vec3(1., .82, .25), vec3(.36, .74, .95), vec3(.93, .36, .28));
  vec3 paint(G g, E e, vec2 px){
    if (g.bg) return e.sil > .5 ? uLine * .8 : uPaper;
    float day = .42 + .78 * max(0., g.ndl) * mix(.45, 1., g.sun), shade = mix(day * mix(.55, 1., g.ao), 1., g.night); vec3 base = g.accent > 0 && g.accent < 4 ? SPOT[g.accent] * mix(.7, 1., g.tone) : vec3(mix(.16, .94, g.tone)), c;
    if (g.photo > 0. && g.accent == 0) base = pow(g.rgb, vec3(.86)) * 1.12;
    else if (g.kind == GROUND) base = mix(vec3(.23, .30, .36), vec3(.62, .62, .56), g.tone);
    else if (g.kind == WATER) base = vec3(.12, .27, .38);
    else if (g.kind == GLASS) base = mix(vec3(.10, .17, .33), vec3(.25, .38, .62), g.tone);
    else if (g.kind == SCREEN) base = vec3(.10, .32, .30);
    c = base * shade; if (g.night > 0.) c = mix(c, (g.kind == WATER ? vec3(.030, .050, .095) : vec3(.085, .100, .140)) * (.8 + .5 * clamp(g.n.y + g.ndl, 0., 1.)) + pow(g.rgb, vec3(.9)) * vec3(1.25, 1.05, .74), g.night);
    if (g.kind == CUT) c = mix(vec3(.17, .15, .14), vec3(.33, .28, .24), .5 + .5 * sin(g.w.y * 5.)) * (.75 + .25 * g.ndl);
    if (g.kind == SIGNAL) c = uHotC;
    if (hot(g)) c = mix(c, g.kind == SIGNAL ? vec3(1) : uHotC, .5); // a signal has the highlight color already
    float line = max(e.sil, max(e.part * .75, e.crease * .5)); bool ground = g.kind == GROUND || g.kind == WATER;
    return mix(c, uInk, line * (ground ? .35 : .8));
  }`,
};
