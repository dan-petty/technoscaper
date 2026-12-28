// Black printing ink on warm paper, from the jet engine cutaway plate: heavy contours, blacks made of dense grain
// with ragged flecks, bare paper in the light, and a few hatching lines that follow the form.
import { COOL_TO_RED } from '../core/heat.js';
export default {
  id: 'engraving', name: 'Engraving', scheme: 'light', note: 'Black ink on warm paper with grainy shadows, from a printed cutaway of a jet engine',
  ownEdges: true, ssMin: 1.6,
  css: { 'sign-weight': 700, 'letters-edge': '#f4f0e5' /* the accents 2 and 3 are lines and dots here */, paper: '#f4f0e5', ink: '#17130f', soft: '#655d52', signal: '#c92f17', font: '"Old Standard TT", Georgia, "Times New Roman", serif', label: '"Old Standard TT", Georgia, "Times New Roman", serif', 'label-size': '16px' },
  ss: 2, ao: 1, aoRadius: .05, glow: 0, edge: { sil: 1.4, part: 1.3, crease: 1.1, creaseCos: .82, jump: 5 }, light: [-.52, .78, .2],
  roles: {
    ink: { color: '#17130f', width: 1.3 }, ghost: { color: '#17130f', width: .9, alpha: .55, dash: [5, 3], hidden: .3 },
    assembly: { color: '#17130f', width: 1.3, dash: [9, 5], hidden: 0 }, signal: { color: '#d8391f', width: 2.2, hidden: .5, pulse: [90, 9, 60], pulseColor: '#17130f' },
    fibre: { color: '#d8391f', width: 2.6, hidden: .6, pulse: [120, 12, 90], pulseColor: '#17130f' }, radio: { color: '#d8391f', width: 1.4, dash: [2, 5], hidden: .4 }, orbit: { color: '#17130f', width: .9, alpha: .8, dash: [16, 4], hidden: .15 },
  },
  night: { tint: '#17130f', amount: .74, lamp: '#fff6dc' }, // the side of a globe where the sun is down
  heat: { ramp: COOL_TO_RED, blank: ['#f4f0e5', '#655d52'], on: 'vec3 heatOn(vec3 c, vec3 h, G g, vec2 px){ return c / uPaper * h; }' },
  uniforms: { uPaper: '#f4f0e5', uInk: '#17130f', uSpot: '#de3d22' },
  paint: `
  float css2w(){ return uPx / uPxW; }  // world units in one css pixel
  int kindAt(ivec2 p){ return int(texelFetch(t0, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).a * 255. + .5) >> 4; }

  // Printing grain: seeds that grow with dark and merge into black. The last open places are ragged flecks.
  float grain(vec2 q, float dark){
    if (dark <= .02) return 0.; q = q / 2.3 + (vnoise(q * .7) - .5) * .5; vec2 c = floor(q); float t = 9.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 k = c + vec2(x, y), r = hash2(k); t = min(t, length(q - k - r) * .95 + hash(k + 5.3) * .62); }
    return smoothstep(-.09, .09, dark * 1.12 - t);
  }

  // How the normal turns in one css pixel along d. Zero on a flat face.
  vec3 bend(vec2 px, vec2 d, G g){
    ivec2 a = ivec2(px + d * uPx), b = ivec2(px - d * uPx); vec3 na = nAt(a), nb = nAt(b); float l = length(d);
    bool A = idAt(a) == g.id && dot(na, g.n) > .6, B = idAt(b) == g.id && dot(nb, g.n) > .6;
    return A && B ? (na - nb) / (2. * l) : A ? (na - g.n) / l : B ? (g.n - nb) / l : vec3(0.);
  }
  // Change of dot(world, axis) on this surface for one css pixel to the right and up.
  vec2 slide(G g, vec3 axis){ float nv = max(dot(g.n, uView), .08); return css2w() * vec2(dot(axis, uRight - uView * dot(g.n, uRight) / nv), dot(axis, uUp - uView * dot(g.n, uUp) / nv)); }

  // True when the surface ends within d css pixels in the direction t.
  float ends(vec2 px, G g, vec2 t, float d, float turn){ ivec2 p = ivec2(px + t * d * uPx); return idAt(p) != g.id || dot(nAt(p), g.n) < turn ? 1. : 0.; }

  // The nearest line of equal v; gl is the change of v in one css pixel. The lines belong to the object, and every second
  // one fades out as the view zooms out, so the distance between them stays near gap. d: css pixels to the line, on: its
  // weight, r: two random numbers that stay with this line at every zoom.
  struct Line { float d, on; vec2 r; };
  Line rule(float v, float gl, float gap){
    float lev = log2(gap * max(gl, 1e-7)), l = floor(lev), st = exp2(l), k = floor(v / st + .5); Line o; o.d = abs(v / st - k) * st / max(gl, 1e-7); o.on = mod(k, 2.) > .5 ? 1. - lev + l : 1.;
    for (int i = 0; i < 9 && k != 0. && mod(k, 2.) < .5; i++) { k *= .5; l++; }
    o.r = hash2(vec2(k, l)); return o;
  }
  float draw(Line l, float w){ w *= l.on; return w < .4 ? 0. : smoothstep(.3, -.3, l.d - w * .5); }

  // Hatching along the form. A line starts at an edge of the surface and stops short of the light: how far it runs
  // depends on dark and on the line.
  float strokes(vec2 px, vec2 q, G g, float v, vec2 gv, float dark, float turn){
    float gl = length(gv); if (gl < 1e-6 || dark < .1) return 0.;
    vec2 t = vec2(-gv.y, gv.x) / gl; if (ends(px, g, t, 4., turn) + ends(px, g, -t, 4., turn) > 1.5) return step(.6, dark);  // a narrow strip
    Line l = rule(v, gl, 4.6); float a = smoothstep(.44, .6, dark), la = (2. + 68. * l.r.x * l.r.x) * dark * 2., lb = (4. + 40. * l.r.y * l.r.y) * dark * 2.;
    if (a < 1.) for (int i = 0; i < 4; i++) { float s = .4 + .2 * float(i); a += .25 * max(ends(px, g, t, la * s, turn), ends(px, g, -t, lb * s, turn)); }
    a = max(a, step(.8, vnoise(vec2(l.r.x * 97., dot(q, t) / 17.))) * smoothstep(.12, .3, dark));  // a few loose ticks
    return draw(l, mix(.85, 3.9, smoothstep(.36, .88, dark)) * min(a, 1.));
  }

  // Darkness 0..1 from the light alone. round surfaces turn slowly, so that there is room for the lines between.
  float shade(float ndl, float sun, float fall, bool curved){
    float d = curved ? .56 - (ndl > 0. ? .82 : .5) * ndl : .6 - (ndl > 0. ? 1.2 : .8) * ndl; return max(ndl > 0. ? mix(max(d, fall), d, sun) : d, 0.);
  }
  bool blackAt(ivec2 p){ vec4 a = texelFetch(t0, p, 0); int k = int(a.a * 255. + .5) >> 4; if (k == SCREEN) return true; if (k != SOLID && k != GROUND) return false; return shade(a.g * 2. - 1., a.b, .95, false) + (.75 - a.r) * .5 + 1. - texture(tAO, vec2(p) / uRes).r > .76; }

  // Contour on the far side of an edge, heavier where the edge turns away from the light, lighter around small parts.
  // thin: this part is a bar of 3 css pixels or less. small: 6 or less, so there is no room for hatching.
  float contour(vec2 px, vec2 q, G g, out bool thin, out bool small){
    vec2 L = normalize(vec2(dot(uLight, uRight), dot(uLight, uUp)) + 1e-4); float ink = 0., press = .8 + .45 * vnoise(q / 23.), z = g.bg ? uNearFar.y : g.z; thin = small = false;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * .5236; vec2 d = vec2(cos(a), sin(a)); float w = mix(.9, 2.6, smoothstep(-.3, .9, dot(d, L))) * press * uPx;
      ivec2 p = ivec2(px + d * w), o = ivec2(px - d * w); float ip = idAt(p), zp = ip > .5 ? zAt(p) : 0.;
      if (ip > .5 && (g.bg || z - zp + (idAt(o) > .5 ? z - zAt(o) : 0.) > 7. * w / uPxW)) {
        ivec2 b = ivec2(px + d * (w + 2.6 * uPx)), c = ivec2(px + d * (w + 6. * uPx)); bool wide = idAt(b) > .5 && zAt(b) < zp + 12. / uPxW;
        if (wide && idAt(c) > .5 && zAt(c) < zp + 26. / uPxW || idAt(ivec2(px + d * min(w, (wide ? 1.1 : .55) * uPx))) == ip) ink = 1.;
      }
      if (i < 6 && !g.bg) { vec2 e = d * 1.5 * uPx; if (idAt(ivec2(px + e)) != g.id && idAt(ivec2(px - e)) != g.id) thin = true; if (i % 2 == 0 && idAt(ivec2(px + e * 2.)) != g.id && idAt(ivec2(px - e * 2.)) != g.id) small = true; }
    }
    return ink;
  }
  // Between two black areas the line is left open: the near part keeps a bright edge.
  bool open(vec2 px, G g, bool small){
    if (!blackAt(ivec2(px))) return false;
    for (int i = 0; i < 8; i++) {
      ivec2 p = ivec2(px + RING[i] * (small ? .6 : 1.15) * uPx), c = ivec2(px + RING[i] * .6 * uPx); float id = idAt(p), z = zAt(p), e = 3. / uPxW;
      if (id > .5 && id != g.id && (g.z < z - e || (g.z < z + e && g.id > id)) && blackAt(p)) return true;
      if (!small && idAt(c) == g.id && dot(nAt(c), g.n) < .82 && blackAt(c)) return true;
    }
    return false;
  }

  float solid(vec2 px, vec2 q, G g){
    vec3 nx = bend(px, vec2(2., 0.), g), ny = bend(px, vec2(0., 2.), g); float c = max(length(nx), length(ny)), nv = dot(g.n, uView);
    bool curved = c > .0022; float dark = shade(g.ndl, g.sun, .8, curved) + (.75 - g.tone) * .55 + (1. - g.ao) * .8, v; vec2 gv; float turn = .82;
    if (curved) {  // round: lines of equal normal angle run along the axis
      vec3 A = abs(cross(g.n, length(nx) > length(ny) ? nx : ny)) * vec3(1., 1.08, 1.); float twist = length(cross(nx, ny)) / (c * c); turn = -.2;
      dark += .34 * pow(1. - nv, 2.5); if (g.ndl < 0.) dark -= .5 * smoothstep(.4, .12, nv);  // edge line, reflected light
      if (twist > .3) { float x = dot(g.n, uLight), s = max(sqrt(1. - x * x), .05); v = acos(clamp(x, -1., 1.)) / 6.2832; gv = -vec2(dot(nx, uLight), dot(ny, uLight)) / s / 6.2832; }
      else {
        bool y = A.y > max(A.x, A.z), x = A.x > A.z; vec3 U = y || !x ? vec3(1, 0, 0) : vec3(0, 1, 0), V = y || x ? vec3(0, 0, 1) : vec3(0, 1, 0); float a = dot(g.n, U), b = dot(g.n, V);
        v = atan(a, b) / 6.2832; gv = vec2(b * dot(nx, U) - a * dot(nx, V), b * dot(ny, U) - a * dot(ny, V)) / max(a * a + b * b, 1e-3) / 6.2832;
      }
    } else {  // flat: upright lines on walls, lines along x on tops
      vec3 ax = abs(g.n.y) > .8 ? vec3(0, 0, 1) : normalize(cross(g.n, vec3(0, 1, 0))); v = dot(g.w, ax); gv = slide(g, ax);
    }
    float black = smoothstep(.74, .98, dark);
    return max(strokes(px, q, g, v, gv, dark, turn), grain(q, black * (.82 + .16 * vnoise(q / 21.))));
  }

  // Hairline between small parts, on one side of the border only.
  float hair(vec2 px, G g){ for (int i = 0; i < 4; i++) { float id = idAt(ivec2(px + RING[i] * .5 * uPx)); if (id > .5 && id < g.id) return 1.; } return 0.; }

  // True on a planet: the normal points away from the world origin and turns as fast as a sphere of that size does.
  bool globe(vec2 px, G g){
    float R = length(g.w); if (dot(g.w, g.n) < R * .985) return false;
    float c = min(length(bend(px, vec2(6., 0.), g)), length(bend(px, vec2(0., 6.), g))) / css2w() * R; return c > .55 && c < 2.;
  }

  // Section lining, mirrored at a corner. On a wide face the lines run in from the outline and stop.
  float lining(vec2 px, vec2 q, G g){
    float m = dot(g.n, uRight) > 0. ? 1. : -1., v = q.x + m * q.y, k = floor(v / 7.5), len = 20. + 74. * pow(hash(vec2(k, 4.4)), 1.8), a = 0.; vec2 t = vec2(m, -1.) * .7071;
    for (int i = 1; i < 6; i++) { float s = len * float(i) * .2; a = max(a, max(ends(px, g, t, s * .3, .5), ends(px, g, -t, s, .5)) * (1.2 - .12 * float(i))); }
    float w = .95 * a; return w < .4 ? 0. : smoothstep(.3, -.3, abs(fract(v / 7.5) - .5) * 5.3 - w * .5);
  }

  float ground(vec2 px, vec2 q, G g){
    float dark = shade(g.ndl, g.sun, .95, false) + (.8 - g.tone) * .4, ink = 0., wide = 0.; vec2 gv = slide(g, vec3(0, 1, 0)); float slope = length(gv) / css2w(); bool ball = globe(px, g);
    if (slope > .1 && !ball) {  // short strokes at equal height
      Line l = rule(g.w.y, length(gv), 7.); float on = .5 * smoothstep(.05, .7, dark + slope * .25); ink = draw(l, 1.05 * smoothstep(.74 - on, .86 - on, vnoise(q / vec2(26., 14.) + l.r * 57.)));
    }
    if (g.ndl > 0. && g.sun < .5) {  // a wide shadow opens up to loose dots in the middle
      float a = hash(floor(q / 2.)) * 6.2832; for (int i = 0; i < 8; i++) { vec2 d = vec2(cos(a), sin(a)); a += .7854; ivec2 p = ivec2(px + d * (60. + 10. * float(i)) * uPx); if (kindAt(p) == GROUND && texelFetch(t0, p, 0).b < .5) wide += .125; }
    }
    return max(ink, grain(q, max(smoothstep(.7, .95, dark) * (.84 + .14 * vnoise(q / 21.) - .26 * smoothstep(.55, 1., wide)), 1.1 * (1. - g.ao) - .08)));
  }

  // Level lines that start at the shore; each runs out to its own length. A planet has them on every sea, along the latitude.
  float water(vec2 px, vec2 q, G g){
    bool ball = globe(px, g); vec3 ax = ball ? vec3(0, 1, 0) : normalize(vec3(uUp.x, 0., uUp.z)); Line l = rule(dot(g.w, ax), length(slide(g, ax)), 4.4);
    float len = mix(10., 90., l.r.x * l.r.x), a = 0., low = ball ? smoothstep(.35, 1., shade(g.ndl, 1., 1., true)) : 1. - g.sun;
    if (ball) a = .78; else for (int i = 1; i < 6; i++) { float s = len * float(i) / 5.; for (int j = -1; j < 2; j += 2) { if (kindAt(ivec2(px + vec2(s * float(j), 0.) * uPx)) == GROUND || kindAt(ivec2(px + vec2(0., s * .4 * float(j)) * uPx)) == GROUND) a = max(a, 1.15 - float(i) * .1); } }
    a = max(max(a, low), .8 * step(.83, vnoise(vec2(q.x / 34., l.r.y * 91.)))); return draw(l, mix(1.1, ball ? 3.6 : 2.6, low) * a);
  }

  // A dark screen with rows that read as text.
  float display(vec2 px, G g){
    for (int i = 0; i < 4; i++) if (ends(px, g, RING[i], 4.5, .5) > .5) return 1.;
    bool lies = abs(g.n.y) > .8; float u = across(g, lies ? vec3(1, 0, 0) : normalize(cross(g.n, vec3(0, 1, 0)))), v = across(g, lies ? vec3(0, 0, 1) : vec3(0, 1, 0)) / 7., k = floor(v);
    return fract(v) < .4 && hash(vec2(k, 2.2)) > .3 && vnoise(vec2(u / 9., k * 7.3)) > .5 ? 0. : 1.;
  }

  // The second ink is printed a little off the black plate.
  float spot(vec2 px, vec2 q){
    ivec2 p = ivec2(px + vec2(-1.5, 1.1) * uPx); float id = idAt(p); if (id < .5) return 0.; int k = int(texelFetch(t0, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).a * 255. + .5), a = k & 15;
    if (((k >> 4) == SIGNAL || a == 1 || a == 4) != (lit(id) && k >> 4 != HEAT)) return 1.; // a lit part changes its ink
    return a == 2 ? hatch(q.x + q.y, .5, 5.) : a == 3 ? max(hatch(q.x * .5 + q.y, .24, 6.), hatch(q.x * .5 - q.y, .24, 6.)) : 0.; // 2: lines one way, 3: crossed lines along both level axes of the drawing
  }

  vec3 paint(G g0, E e0, vec2 px0){
    vec2 q0 = anchored(px0), px = px0 + ((vec2(vnoise(q0 / 31.), vnoise(q0 / 31. + 9.)) - .5) * 1.4 + (vec2(vnoise(q0 / 4.), vnoise(q0 / 4. + 31.)) - .5) * .45) * uPx, q = anchored(px);  // uneven hand and ink
    G g = sampleG(px); E e = edges(px, g); bool thin, small; float ink = contour(px, q, g, thin, small);
    if (!g.bg) {
      float s = 0.;
      if (g.kind == SOLID) s = !small ? solid(px, q, g) : (thin && g.tone < .7) || shade(g.ndl, g.sun, .95, false) + (.75 - g.tone) * .5 > .6 ? 1. : 0.;
      else if (g.kind == CUT) { float room = 1.; for (int i = 0; i < 8; i++) if (ends(px, g, RING[i], 3.4, .5) > .5) room = 0.; s = room * lining(px, q, g); }
      else if (g.kind == GLASS && g.tone < .45) s = fract((q.x * 1.3 + q.y) / 64.) > .3 ? grain(q, .9) : hatch(q.x * 1.3 + q.y, .55, 6.);
      else if (g.kind == GLASS) { float b = fract((q.x * 1.3 + q.y) / 52.); s = b < .3 ? hatch(q.x * 1.3 + q.y, .2, 5.2) * step(.35, vnoise(q / 15.)) : 0.; }
      else if (g.kind == GROUND) s = ground(px, q, g);
      else if (g.kind == WATER) s = water(px, q, g);
      else if (g.kind == SIGNAL) s = g.ndl < 0. ? hatch(across(g, vec3(0, 1, 0)), .4, 4.) : 0.;
      else if (g.kind == SCREEN) s = display(px, g);
      ink = open(px, g, small) ? 0. : max(ink, max(s, small ? hair(px, g) : max(e.part, e.crease)));
    }
    vec3 c = uPaper * (1. + (fbm(q0 / 2.2) - .47) * .03);
    c = mix(c, uSpot, .94 * spot(px, q));
    return mix(c, uInk, ink * (.93 + .07 * vnoise(q0 / 3.)));
  }`,
};
