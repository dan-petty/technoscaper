// Vector display: the beam draws edges, a dim raster fills surfaces. All light is one energy value, so the
// brightness of a line, its white core and its bloom come from the same number.
const green = '#7ed99b', amber = '#eeb057';
export default {
  id: 'phosphor', name: 'Phosphor', scheme: 'dark', note: 'Glowing green beams on dark glass, from the vector displays and war-room screens of the 1980s',
  css: { 'letters-lit': '#04150c' /* on a glowing surface */, 'name-width': 7.7, paper: '#0f1310', ink: '#a5e8ba', soft: '#6cb886', signal: amber, font: '"Source Code Pro", ui-monospace, monospace', label: '"Source Code Pro", ui-monospace, monospace', 'label-size': '13px' },
  ss: 2, ao: 1, aoRadius: .05, glow: 1.7, edge: { creaseCos: .84, jump: 5 }, light: [-.45, .8, .35],
  roles: {
    ink: { color: green, width: 1.2 }, ghost: { color: green, width: .9, alpha: .3, hidden: .35 },
    assembly: { color: green, width: 1.2, alpha: .85, dash: [7, 5], hidden: .15 }, signal: { color: '#8a6a3a', width: 1.4, hidden: .4, pulse: [130, 38, 80, 1], pulseColor: '#ffcf85' },
    fibre: { color: '#8a6a3a', width: 1.5, hidden: .45, pulse: [170, 44, 120, 1], pulseColor: '#ffcf85' }, radio: { color: amber, width: 1.1, alpha: .8, dash: [2, 5], hidden: .25 }, orbit: { color: green, width: 1, alpha: .5, dash: [12, 4], hidden: .2 },
  },
  night: { tint: '#0b0f0c', amount: .8, lamp: '#ffc24a' }, // the side of a globe where the sun is down
  heat: { ramp: ['#142a1b', '#1f452b', '#2f6641', '#448a5a', '#63ae7a', '#97d4a9', '#dcffe6'], blank: ['#0f1310', '#4e8562'], body: .3, on: `
  vec3 heatOn(vec3 c, vec3 h, G g, vec2 px){ float e = smoothstep(.14, .75, c.g); vec3 f = h * (.6 + .14 * h.g * h.g); /* the bloom of a large face adds the rest */ return mix(f * mix(.84, 1.04, step(1., mod(anchored(px).y, 3.))), h.g > .5 && !g.wall ? uGlass : uGreen, e); }` }, // the raster shows in the color, and the beam goes dark on a bright plate
  uniforms: { uGlass: '#0f1310', uBand: '#090b0a', uGreen: green, uAmber: amber, uCore: '#effff3' },
  paint: `
  vec3 core(vec3 c){ return mix(uCore, c / max(max(c.r, c.g), .01), .4); } // a hot beam goes to white, but keeps a trace of its color
  // Edge beam: x energy, y depth of the front surface. near: the pixel that owns the line. The core lies on the front part and the far side gets only a soft rim, so thin parts stay thin.
  vec2 beam(vec2 px, G g, out ivec2 near){
    float e = 0., z = g.bg ? 1e9 : g.z; near = ivec2(px); vec3 wSil = vec3(1., .82, .34), wPart = vec3(.74, .3, 0.);
    if (plainAt(near)) { // small things and coasts: one thin line on one side
      bool coast = g.kind == GROUND; float r = coast ? floor(uPx + .25) : 1.;
      for (int i = 0; i < 8; i++) { ivec2 a = off(px, RING[i], r); float ia = idAt(a); if (ia != g.id && (!plainAt(a) || ia < g.id)) e = coast || g.accent > 0 ? .8 : .4; }
      return vec2(e, z);
    }
    for (int k = 0; k < 3; k++) {
      float r = max(1., floor(uPx * .5 * float(k + 1) + .5)), jump = uJump * r / uPxW * 2., s = 0.;
      for (int i = 0; i < 8; i += 2) {
        ivec2 a = off(px, RING[i], r), b = off(px, RING[i + 1], r); bool ba = idAt(a) < .5, bb = idAt(b) < .5; if (ba && bb && g.bg) continue; if (plainAt(a) || plainAt(b)) continue;
        float za = ba ? 1e9 : zAt(a), zb = bb ? 1e9 : zAt(b), q = g.bg ? -1e9 : za + zb - 2. * g.z;
        if (q > jump) s = max(s, wSil[k] * (min(za, zb) - g.z > jump ? .5 : 1.));
        else if (q < -jump && k < 2) { s = max(s, k == 0 ? .5 : .16); if (za < z) { z = za; near = a; } if (zb < z) { z = zb; near = b; } }
      }
      if (!g.bg && k < 2) for (int i = 0; i < 8; i++) {
        ivec2 a = off(px, RING[i], r); float ia = idAt(a); if (ia < .5 || plainAt(a)) continue;
        if (ia != g.id) s = max(s, wPart[k]); else if (k == 0 && dot(nAt(a), g.n) < uCreaseCos) s = max(s, .48);
      }
      e = max(e, s);
    }
    return vec2(e, z);
  }
  // Change of the world coordinate along axis a, per buffer pixel, on the surface of g.
  float slope(G g, vec3 a){ float v = dot(g.n, uView); v = v < 0. ? min(v, -.06) : max(v, .06); return length(vec2(dot(a, uRight), dot(a, uUp)) - dot(a, uView) * vec2(dot(g.n, uRight), dot(g.n, uUp)) / v) / uPxW; }
  // Lines at steps of a world coordinate s. The step doubles or halves with the zoom and the lines between fade, so lines stay on the model.
  float lines(float s, float step, float per, float wide){ if (per * uPxW < .03) return 0.; float d = abs(fract(s / step - .5) - .5) * step / per; return smoothstep(wide * uPx * .5 + .6, wide * uPx * .5 - .6, d) * smoothstep(2., 3.6, step / per / uPx); }
  vec2 octave(float gap){ float L = log2(gap * uPx / uPxW); return vec2(exp2(floor(L) + 1.), 1. - fract(L)); } // step in world units, strength of the half step
  float ruled(float s, float per, float gap, float wide){ vec2 o = octave(gap); return max(lines(s, o.x, per, wide), o.y * lines(s, o.x * .5, per, wide)); }
  // Round dots on a lattice of the surface, always the same size on the screen.
  float dots(G g, float gap, float r){
    vec3 a = abs(g.n), A = a.x > max(a.y, a.z) ? vec3(0,0,1) : vec3(1,0,0), B = a.y > max(a.x, a.z) ? vec3(0,0,1) : vec3(0,1,0), C = cross(A, B); vec2 o = octave(gap); float ink = 0.;
    for (int i = 0; i < 2; i++) {
      float S = i == 0 ? o.x : o.x * .5; vec2 q = vec2(dot(g.w, A), dot(g.w, B)) / S, c = floor(q + .5), d = (q - c) * S; if (i == 1 && mod(c.x, 2.) + mod(c.y, 2.) < .5) continue;
      vec3 v = A * d.x + B * d.y; v -= C * dot(g.n, v) / dot(g.n, C); float l = length(vec2(dot(v, uRight), dot(v, uUp))) * uPxW;
      ink = max(ink, (i == 0 ? 1. : o.y) * smoothstep(r * uPx + .5, r * uPx - .5, l));
    }
    return ink;
  }
  // Rows of short marks, like text on a terminal.
  float text(G g){
    vec3 side = normalize(cross(vec3(0,1,0), g.n) + 1e-5); float S = octave(4.5).x, v = g.w.y / S, u = dot(g.w, side) / S, row = floor(v), run = hash(vec2(floor(u / 7. + hash(vec2(row, 3.)) * 9.), row)), gap = hash(vec2(floor(u * 1.1), row + 40.));
    return step(.5, fract(v)) * step(.6, run) * step(.16, gap);
  }
  vec3 hueOf(int k){ int a = k & 15; return k >> 4 == SIGNAL || a == 1 || a == 4 ? uAmber : a == 2 ? vec3(.86, .9, .55) : a == 3 ? vec3(.92, .52, .32) : uGreen; }

  vec3 paint(G g, E unused, vec2 px){
    vec2 q = px / uRes * 2. - 1.; float tube = 1. - .32 * smoothstep(.7, 2., dot(q, q)), day = 0., wash = 0., mark = 0.; // wash: smooth fill. mark: raster on top
    ivec2 near; vec2 b = beam(px, g, near); vec3 hue = uGreen; vec2 css = vec2(dot(g.w, uRight), dot(g.w, uUp));
    if (g.bg) { // a plotting grid of small crosses, far behind the model
      vec2 o = octave(70.); for (int i = 0; i < 2; i++) { float S = i == 0 ? o.x : o.x * .5; vec2 c = floor(css / S + .5), d = abs(css - c * S) * uPxW / uPx; if (i == 0 || mod(c.x, 2.) + mod(c.y, 2.) > .5) mark = max(mark, (i == 0 ? 1. : o.y) * .13 * step(max(d.x, d.y), 3.5) * step(min(d.x, d.y), .5)); }
    } else {
      day = max(0., g.ndl) * mix(.25, 1., g.sun); float lum = g.tone * (.14 + .86 * pow(day, 1.4)) * mix(.4, 1., g.ao), up = slope(g, vec3(0,1,0)); hue = hueOf(g.kind * 16 + g.accent);
      if (g.kind == GROUND) {
        vec2 o = octave(12.); wash = .012 + .045 * lum;
        mark = .15 * max(ruled(g.w.x, slope(g, vec3(1,0,0)), 26., .8), ruled(g.w.z, slope(g, vec3(0,0,1)), 26., .8));
        mark = max(mark, max(.36 * ruled(g.w.y, up, 12., 1.), .66 * max(lines(g.w.y, o.x * 4., up, 1.4) * o.y, lines(g.w.y, o.x * 8., up, 1.4))));
      } else if (g.kind == WATER) mark = .55 * dots(g, 13., .8) * smoothstep(.05, .8, vnoise(g.w.xz / octave(60.).x + 9.));
      else if (g.kind == CUT) { wash = .03; mark = (.29 + .2 * day) * ruled(css.y, 1. / uPxW, 3., 1.2); }
      else if (g.kind == GLASS) { float s = fract((css.x + css.y) / octave(46.).x); wash = .015; mark = .15 * (step(s, .15) + step(abs(s - .24), .02)); }
      else if (g.kind == SCREEN) { wash = .09; mark = max(.24 * ruled(css.y, 1. / uPxW, 3., 1.2), .4 * text(g)); } // quiet, because some models draw their own picture on it
      else if (g.kind == SIGNAL && g.accent == 3) wash = .5 + .35 * day; // the frame around a box with a problem
      else if (g.kind == SIGNAL) { wash = .12 + .3 * day; mark = .6 * ruled(css.y, 1. / uPxW, 3., 1.2); }
      else {
        bool top = abs(g.n.y) > .8; vec3 ax = top ? vec3(1,0,0) : vec3(0,1,0); float dark = smoothstep(.45, .15, g.tone);
        if (plainAt(near)) wash = g.accent > 0 ? .22 + .4 * lum : .02 + .32 * lum; else { wash = (.012 + .19 * lum) * (g.accent > 0 ? .7 : 1.); mark = wash + mix(.02 + .1 * lum, .2, dark) * ruled(dot(g.w, ax), slope(g, ax), mix(top ? 7. : 5., 3.2, dark), .9); }
      }
    }
    float e = b.x * mix(1.12, .58, smoothstep(.38, .66, (b.y - uNearFar.x) / (uNearFar.y - uNearFar.x))); // depth cue: far lines are dimmer
    float fill = max(wash, mark); if (e > fill) hue = hueOf(int(texelFetch(t0, near, 0).a * 255. + .5));
    if (hot(g)) e = (.44 + .3 * day) * (1. - .8 * e); // reverse video, as a terminal marks a selection
    else e = max(e, fill) + min(e, fill) * .35;
    return (uGlass + hue * min(e, 1.) + (core(hue) - hue) * smoothstep(.7, 1.05, e)) * tube;
  }`,
  finish: `vec3 finish(vec3 c, vec3 glow, vec2 px){
    float n = uPx > 2.2 ? 6. : 3., scan = step(mod(px.y, n) + .5, n / 3.), top = max(c.r, c.g); // one dark line in three css pixels, on empty glass only
    glow = max(glow - uGlass * 1.65, 0.); glow /= 1. + .9 * max(glow.r, glow.g); // dense places must not wash out
    vec3 h = c + glow * (1. - c * .7), white = mix(uCore, c / max(top, .01), .4);
    h = mix(mix(h, h * uBand / uGlass, scan * smoothstep(.17, .09, top)), max(h, white), .7 * smoothstep(.8, 1.3, top + .45 * max(glow.r, glow.g))); // beams that meet burn to white
    return h + (hash(px) - .5) / 200.;
  }`,
};
