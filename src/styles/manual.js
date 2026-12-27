// White line on black, from the exploded carburettor drawing. Three things keep a shape readable: a bright heavy contour, quieter lines
// inside it, and three greys for the top and the two sides of a part. The darkest grey is still lighter than the page.
export default {
  id: 'manual', name: 'Service manual', scheme: 'dark', note: 'White line on black with heavy contours, from the exploded carburettor',
  css: { paper: '#0b0b0c', ink: '#f5f5f2', soft: '#a2a29d', signal: '#ff5a36', font: 'Jost, "Century Gothic", system-ui, sans-serif', label: 'Jost, "Century Gothic", system-ui, sans-serif', 'label-size': '15px' },
  ss: 2, ao: 0, glow: 0, edge: { sil: 2.4, part: 1.5, crease: 1.1, creaseCos: .82, jump: 5 }, light: [-.45, .8, .35],
  roles: {
    ink: { color: '#f5f5f2', width: 1.2 }, ghost: { color: '#f5f5f2', width: .8, alpha: .35, hidden: .3 },
    assembly: { color: '#f5f5f2', width: 1.3, dash: [9, 5], hidden: 0 }, signal: { color: '#f5f5f2', width: 1.6, hidden: .35, pulse: [90, 16, 70], pulseColor: '#ff5a36' },
    fibre: { color: '#f5f5f2', width: 1.6, hidden: .35, pulse: [120, 14, 110], pulseColor: '#ff5a36' }, radio: { color: '#f5f5f2', width: 1, dash: [2, 5], hidden: .2 }, orbit: { color: '#f5f5f2', width: .9, alpha: .7, dash: [14, 4], hidden: .15 },
  },
  night: { tint: '#0b0b0c', amount: .8, lamp: '#ffd9a0' }, // the side of a globe where the sun is down
  heat: { ramp: ['#242426', '#424245', '#636366', '#868688', '#ababac', '#d1d1cf', '#f5f5f2'], blank: ['#0b0b0c', '#8a8a88'], body: .3, on: `
  vec3 heatOn(vec3 c, vec3 h, G g, vec2 px){ return mix(h, h.g > .5 && !g.wall ? uPaper : uInk, smoothstep(.2, .9, c.g)); }` }, // black lines on a bright plate
  uniforms: { uPaper: '#0b0b0c', uInk: '#f5f5f2', uFill: '#17171a', uDim: '#1c1c20', uLit: '#4e4e54', uHotC: '#ff5a36' },
  paint: `vec3 paint(G g, E e, vec2 px){
    vec3 c = uPaper; float line = max(e.sil, max(e.part * .72, e.crease * .42)), busy = 0.;
    // Where many small parts lie close together, white lines would fill the model. There the inner lines fade and the faces get a tone.
    if (!g.bg && g.kind == SOLID) { for (int i = 0; i < 16; i++) { ivec2 k = off(px, RING[i & 7], (i < 8 ? 2. : 4.) * uPx); float id = idAt(k); if (id != g.id && id > .5) busy += 1. / 16.; } busy = smoothstep(.5, .72, busy); line = max(e.sil * (1. - .35 * busy), line * (1. - .7 * busy)); }
    if (!g.bg) {
      float t = g.tone * (.55 + .45 * max(0., g.ndl)), up = max(0., g.n.y), left = max(0., -dot(g.n, uRight)); // the greys turn with the view
      c = mix(uPaper, uFill * 1.5, t); if (g.kind != GROUND && g.kind != WATER) c = mix(uDim, uLit, clamp(up + .3 * left, 0., 1.) * (.3 + .7 * g.tone)) * (.8 + .2 * g.sun);
      if (g.kind == WATER) c = mix(uPaper, uInk, .13 * hatch(across(g, vec3(0,1,0)), .2, 5.));
      if (g.kind == GROUND) c = mix(mix(uDim, uLit * 1.15, smoothstep(.1, .8, t)), uInk, .3 * smoothstep(.01, .06, 1. - g.n.y) * hatch(across(g, vec3(0,1,0)), .16, 7.)); // contour lines on slopes
      if (g.kind == CUT) c = mix(c, uInk, hatch(anchored(px).x + anchored(px).y, .22, 7.));
      if (g.tone < .25 && g.kind != CUT) c = mix(c, uInk, .55 * hatch(across(g, vec3(0,1,0)), .22, 4.));
      if (g.kind == SIGNAL) c = uHotC;
      if (busy > 0.) c = mix(c, uInk, busy * (.14 + .5 * max(0., g.n.y) + .22 * max(0., dot(g.n, -uRight))) * (.5 + .5 * g.tone));
      if (g.mark) c = uHotC * (.5 + .5 * max(0., g.n.y)) * (.75 + .25 * max(0., g.ndl)); // the buildings of a company on its map
      if (hot(g)) c = mix(c, g.kind == SIGNAL ? uInk : uHotC, .55); // a signal has the highlight color already
    }
    return mix(c, uInk, line);
  }`,
};
