// Architecture plate: hairlines on pale paper, black cut faces, and a black band under every free edge.
import { COOL_TO_RED } from '../core/heat.js';
export default {
  id: 'plate', name: 'Axonometric', scheme: 'light', note: 'Hairlines, black cuts and black undersides on pale paper, from architecture school plates',
  css: { edge: '24px', paper: '#f1f1f3', ink: '#111214', soft: '#5a5c64', signal: '#0068c9', bad: '#c8202f', fine: '#009a52', font: 'Archivo, "Helvetica Neue", Arial, sans-serif', label: 'Archivo, "Helvetica Neue", Arial, sans-serif', 'label-size': '13px' },
  ss: 2, ao: 1, aoRadius: .13, glow: 0, edge: { sil: 1.1, part: .5, crease: .5, creaseCos: .85, jump: 6 }, light: [-.45, .8, .35],
  roles: {
    ink: { color: '#111214', width: .9 }, ghost: { color: '#111214', width: .6, alpha: .38, hidden: .25 },
    assembly: { color: '#111214', width: 1.7, dash: [1.7, 3.3], hidden: 0 }, signal: { color: '#e2222d', width: 1.6, hidden: .3, pulse: [90, 8, 60], pulseColor: '#111214' },
    fibre: { color: '#0078d7', width: 1.8, hidden: .35, pulse: [120, 10, 100], pulseColor: '#111214' }, radio: { color: '#009a52', width: 1.7, dash: [1.7, 3.3], hidden: .2 }, orbit: { color: '#111214', width: .8, alpha: .75, dash: [12, 3], hidden: .2 },
  },
  night: { tint: '#1c2130', amount: .82, lamp: '#ffffff' }, // the side of a globe where the sun is down
  heat: { ramp: COOL_TO_RED, blank: ['#f1f1f3', '#7c7e86'] },
  uniforms: { uPaper: '#f1f1f3', uInk: '#111214', uBlue: '#0078d7', uGreen: '#009a52', uRed: '#e2222d' },
  paint: `
  // Hairlines fixed to the surface at equal steps along a world axis. The step doubles with the zoom, so the
  // gap stays between gap and 2 * gap css pixels and no line slides over the part.
  float rule(G g, vec3 axis, float gap, float width){
    float nv = max(.12, dot(g.n, uView)), a = dot(axis, uView);
    vec2 d = vec2(dot(axis, uRight) - a * dot(g.n, uRight) / nv, dot(axis, uUp) - a * dot(g.n, uUp) / nv);
    float grad = max(length(d), 1e-3) / uPxW, lod = log2(gap * uPx / uPxW), st = exp2(ceil(lod)), s = (dot(g.w, axis) - .0137) / st, k = floor(s + .5);
    float keep = mod(k, 2.) < .5 ? 1. : smoothstep(0., .5, fract(-lod));
    return clamp(width * uPx * .5 + .5 - abs(s - k) * st / grad, 0., 1.) * keep;
  }
  // Does the neighbor lie well behind this pixel (or is it empty)?
  bool drops(ivec2 q, float z, float by){ return idAt(q) < .5 || zAt(q) - z > by; }
  // Free on two opposite sides within r: a bar or wire that is too thin to have an inside.
  bool slim(vec2 px, float z, float r){ float by = 5. * r / uPxW; for (int i = 0; i < 8; i += 2) if (drops(off(px, RING[i], r), z, by) && drops(off(px, RING[i + 1], r), z, by)) return true; return false; }
  // Contour, drawn on the near side only, so that small parts do not grow. A large drop behind the edge gets the
  // full weight, a small step gets a hairline: a dense city stays light and a free part stands out.
  float contour(vec2 px, G g, bool fine){
    for (int k = fine ? 1 : 0; k < 2; k++) { float r = k == 0 ? uSil : 1., jump = (k == 0 ? 16. * uPx : uJump * 2.) / uPxW;
      for (int i = 0; i < 8; i += 2) { ivec2 p = off(px, RING[i], r), q = off(px, RING[i + 1], r); if (idAt(p) < .5 || idAt(q) < .5 || zAt(p) + zAt(q) - 2. * g.z > jump) return 1.; } }
    return 0.;
  }
  // A part of only a few pixels, such as a house in a city seen from far: its lines get half the ink, or a town turns black.
  bool tiny(vec2 px, float id){ for (int i = 0; i < 4; i++) if (idAt(off(px, RING[i], 3. * uPx)) == id) return false; return true; }
  // Thin border and fold lines, one buffer pixel wide: only one side of an edge gets ink.
  vec2 hair(vec2 px, G g){
    vec2 r = vec2(0.);
    for (int i = 0; i < 2; i++) { ivec2 q = ivec2(px) + ivec2(i, 1 - i); float id = idAt(q); if (id < .5) continue; if (id != g.id) r.x = 1.; else if (dot(nAt(q), g.n) < uCreaseCos) r.y = 1.; }
    return r;
  }
  // The heavy black underside: this pixel lies far behind something just up and to the left. A thin bar gets none.
  float under(vec2 px, G g){
    vec2 dir = vec2(-.47, .883); float L = clamp(.05 * uAoR * uPxW / uPx, 2.2, 6.5) * uPx, st = L / 8., z = g.bg ? uNearFar.y : g.z, first = 0., thick = 0.;
    for (int i = 1; i <= 18; i++) { float k = float(i) * st; ivec2 q = ivec2(px + dir * k); if (idAt(q) > .5 && z - zAt(q) > (4. * k + uPx) / uPxW) { if (first == 0.) { if (i > 8) break; first = k; } thick += st; } else if (first > 0.) break; }
    return first > 0. && first <= (thick - 3.5 * uPx) * 1.4 ? 1. : 0.;
  }
  // Airbrush with a fine grain, for soft shade in corners. The cells are whole buffer pixels, so a pan does not make them flicker.
  float grain(vec2 px, float a){ float cell = max(1., floor(uPx * .75 + .5)); return clamp(a * (.55 + .9 * hash(floor((floor(px) - floor(uAnchor)) / cell) + 91.)), 0., 1.); }
  bool isCut(vec2 px, vec2 d, float r){ ivec2 q = off(px, d, r); return idAt(q) > .5 && int(texelFetch(t0, clamp(q, ivec2(0), ivec2(uRes) - 1), 0).a * 255. + .5) >> 4 == CUT; }
  // How far the cut face goes on both sides along a screen direction, up to 8 steps.
  float extent(vec2 px, int i, float st){ float n = 0.; for (int k = i; k < i + 2; k++) for (int m = 1; m <= 4; m++) { if (!isCut(px, RING[k], float(m) * st)) break; n += 1.; } return n; }
  // Deep inside a large cut mass, such as the ground. Small sections stay solid black.
  bool deep(vec2 px){ for (int i = 0; i < 8; i++) if (!isCut(px, RING[i], 13. * uPx)) return false; float st = .17 * uAoR * uPxW; return extent(px, 0, st) > 3. && extent(px, 2, st) > 3.; }
  vec3 spot(int a, vec3 c){ return a == 1 ? uBlue : a == 2 ? uGreen : a == 3 ? uRed : c; }

  // A spot color in the same three steps as the grays.
  vec3 tint(vec3 s, float face){ return s * mix(.68, 1.02, (face - .83) / .17); }
  vec3 paint(G g, E e, vec2 px){
    if (g.bg) return mix(uPaper, uInk, under(px, g));
    bool flat_ = abs(g.n.y) > .88; vec3 axis = flat_ ? vec3(1., 0., 0.) : vec3(0., 1., 0.), pen = uInk, c;
    // Three quiet steps: top white, left pale, right gray. The steps turn with the view, so each view reads the same.
    float key = dot(g.n, -.6 * uRight + vec3(0., .78, 0.)), dark = 1. - g.ao;
    float face = mix(mix(.83, .94, smoothstep(-.04, .01, key)), 1., smoothstep(.54, .59, key));
    if (g.ndl > .06) face = min(face, mix(.85, 1., g.sun));
    if (g.kind == GROUND) face = min(1., face + .06);
    c = vec3(face); vec2 h = hair(px, g); bool plain = plainAt(ivec2(px)), color = g.accent > 0 || g.kind == SIGNAL, wire = slim(px, g.z, (color ? 2. : 1.25) * uPx); if (plain) h.y = 0.;
    float line = max(contour(px, g, plain || slim(px, g.z, 2.2 * uPx)), max(h.x * .95, h.y * .7)); if (tiny(px, g.id)) line *= .5;
    if (g.kind == SOLID) {
      c *= mix(.7, 1., smoothstep(0., .5, g.tone));
      if (g.accent > 0) c = tint(spot(g.accent, c), face);
      else if (g.tone < .36) c = mix(c, uInk, .85 * rule(g, axis, 2.6, mix(1.2, .45, g.tone / .36)));
    }
    if (g.kind == GROUND) c = mix(c, uInk, max(.26 * rule(g, vec3(0., 1., 0.), 8., .5), .5 * rule(g, vec3(0., 1., 0.), 32., .5)));
    if (g.kind == WATER) c = g.accent > 0 ? tint(spot(g.accent, c), face) : mix(vec3(.885, .9, .915) * mix(.93, 1., g.sun), uInk, .17 * rule(g, g.n.y > .9995 ? vec3(0., 0., 1.) : vec3(0., 1., 0.), 5., .45));
    if (g.kind == GLASS) c = mix(vec3(.95, .965, .98), uInk, .3 * rule(g, vec3(.5, 1., -.5), 9., .5));
    c = mix(c, uInk, grain(px, .62 * dark * dark + .14 * dark + .1 * smoothstep(.45, -.55, key) * float(g.kind == SOLID || g.kind == GROUND)));
    if (g.kind == CUT) { c = deep(px) ? mix(uInk, uPaper, .5 * rule(g, vec3(0., 1., 0.), 9., .5)) : uInk; if (h.x + h.y > 0.) { pen = uPaper; line = .75; } }
    if (g.kind == SIGNAL) c = tint(uRed, face);
    if (g.kind == SCREEN) c = mix(uInk, uPaper, .6 * rule(g, axis, 3., .6));
    if (wire) { c = g.kind == SIGNAL ? uRed : g.accent > 0 ? spot(g.accent, uInk) : mix(uPaper, uInk, .7); line = 0.; }
    if (hot(g)) { c = mix(c, uBlue, g.kind == CUT ? .8 : .28); if (g.kind != CUT) pen = uBlue * .6; }
    return mix(mix(c, pen, line), uInk, under(px, g));
  }`,
  // The printed sheet around the drawing: white margin, crop marks, center marks, gray wedge and color bar.
  finish: `
  vec3 sheet(vec3 c, vec2 uv){
    vec2 S = uRes / uPx, p = uv * S, m = min(p, S - p); const float M = 12.; if (min(m.x, m.y) >= M) return c;
    vec3 o = vec3(1.); vec2 k = abs(m - M + .5); if ((k.x < .5 && m.y < M - 4.) || (k.y < .5 && m.x < M - 4.)) o = vec3(.5);
    vec2 mid = abs(p - S * .5); float d = min(length(vec2(mid.x, m.y - M * .5)), length(vec2(m.x - M * .5, mid.y))); o = mix(o, uInk, clamp(2.4 - d, 0., 1.));
    float top = S.y - p.y; if (top > 3. && top < 9.) {
      float a = (p.x - M * 2.) / 8., b = (S.x - M * 2. - p.x) / 8.; int i = int(b);
      if (a >= 0. && a < 8.) o = vec3(floor(a) / 8.);
      if (b >= 0. && b < 7.) o = i == 0 ? vec3(.5) : i == 1 ? uInk : i == 2 ? uRed : i == 3 ? uGreen : i == 4 ? uBlue : i == 5 ? vec3(.86, .1, .5) : vec3(1., .88, .1);
    }
    return o;
  }
  #define finish(c, glow, px) sheet(c, vUv) // the margin is in css pixels, and vUv is the only size-free position here
  `,
};
