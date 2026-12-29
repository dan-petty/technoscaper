// Flat: a few spot colours in clear steps and no gradients, from the record sleeves, club flyers and racing games of the mid 1990s.
// The page is the same orange at a fifth of its strength, so text stays easy to read, and the full orange is an ink of the drawing.
// Colour does the drawing. Each material has a light top and two darker sides of one family, and a shadow is never darker than the
// dark side, so a shape does not run into its shadow. A line appears only where two fields of the same colour meet.
import { COOL_TO_RED } from '../core/heat.js';
export default {
  id: 'flyer', name: 'Flat', scheme: 'light', note: 'Flat colours in clear steps and hard edges, from techno record sleeves and club flyers of the mid 1990s',
  ownEdges: true,
  css: { 'letters-lit-edge': '#fff' /* a lit thing has stripes */, 'letters-deep': '#fff', 'name-width': 9.1, paper: '#e6ddd8', ink: '#0c0b1c', soft: '#4f433e', signal: '#1b1f9e', bad: '#ff5000', font: 'Archivo, system-ui, sans-serif', label: 'Archivo, system-ui, sans-serif', 'label-size': '14px', display: 'Michroma, Archivo, sans-serif', 'head-weight': 400 },
  // aoRadius sets the length of the drop shadow here: it is a world size that fits each scene.
  ss: 2, ao: 0, aoRadius: .013, glow: 0, edge: { sil: 1.6, part: 1.5, crease: 1.5, creaseCos: .82, jump: 6 }, light: [-.45, .8, .35],
  roles: {
    ink: { color: '#0c0b1c', width: 1.6 }, ghost: { color: '#0c0b1c', width: 1.2, hidden: 0 },
    assembly: { color: '#0c0b1c', width: 1.8, dash: [10, 5], hidden: 0 }, signal: { color: '#0c0b1c', width: 5, hidden: 1, pulse: [35, 17, 40], pulseColor: '#ffffff', edge: '#ffffff', edgeWidth: 1 },
    fibre: { color: '#ff5000', width: 5, hidden: 1, pulse: [36, 18, 50], pulseColor: '#0c0b1c', edge: '#ffffff', edgeWidth: 1 }, radio: { color: '#1b1f9e', width: 3, dash: [3, 7], hidden: 0 }, orbit: { color: '#a8968d', width: 1.2, hidden: 0 },
  },
  night: { tint: '#0c0b1c', amount: .86, lamp: '#ff5000' }, // the side of a globe where the sun is down
  heat: { ramp: COOL_TO_RED, blank: ['#cfccc8', '#8d847f'] },
  uniforms: { uPaper: '#e6ddd8', uDrop: '#c9b9b1', uHotC: '#ff5000', uWarm: '#e84800', uShade: '#c93600', uWhite: '#ffffff', uGrey: '#c2c1cf', uBlue: '#1b1f9e', uInk: '#0c0b1c', uMist: '#999dd0', uSky: '#8a8fdc', uMid: '#5a60c8', uDeep: '#3a3fae' },
  paint: `
  // The light of the fields turns with the view, so a box shows three values from every side.
  float turned(vec3 n){ return dot(n, normalize(-.5 * uRight + vec3(0., .8, 0.) + .25 * normalize(vec3(uView.x, 0., uView.z) + 1e-5))); }
  int side(vec3 n){ float v = turned(n); return v > .68 ? 0 : v > .18 ? 1 : 2; }
  // Three materials, light, middle and dark, each with a top and two sides.
  vec3 ramp(int s, float tone){ return tone > .72 ? (s == 0 ? uWhite : s == 1 ? uGrey : uMist) : tone > .38 ? (s == 0 ? uSky : s == 1 ? uMid : uDeep) : s == 0 ? uDeep : s == 1 ? uBlue : uInk; }
  bool dim(vec3 c){ return dot(c, vec3(.3, .55, .15)) < .4; } // a line on it is white
  G peek(vec2 px){ ivec2 p = clamp(ivec2(px), ivec2(0), ivec2(uRes) - 1); vec4 a = texelFetch(t0, p, 0); G g; g.id = idAt(p); g.bg = g.id < .5; g.tone = a.r; g.ndl = a.g * 2. - 1.; g.sun = a.b; int k = int(a.a * 255. + .5); g.kind = k >> 4; g.accent = k & 15; g.mark = g.accent == 4; if (g.mark) g.accent = 1; g.n = signAt(p) ? uLevel * nAt(p) : nAt(p); g.z = zAt(p); plateau(g); return g; }
  // The flat colour of a surface, before any pattern.
  vec3 field(G g){
    if (g.bg) return uPaper;
    int s = side(g.n); bool shade = g.sun < .5 && g.ndl > .02;
    if (g.kind == GROUND) return g.tone < .5 ? shade ? uInk : uBlue : shade ? uShade : uHotC; // seabed and rock in blue, land in orange
    if (g.kind == WATER) return shade ? uInk : uBlue;
    if (g.kind == CUT) return g.tone < .3 ? uInk : g.tone < .5 ? uBlue : g.tone < .75 ? uShade : uGrey;
    if (g.kind == SCREEN) return uInk;
    if (g.kind == GLASS) return s == 2 || g.tone < .5 ? uBlue : uGrey;
    if (g.kind == SIGNAL && g.accent == 3) return s == 2 ? uInk : uHotC; // the frame around a box with a problem
    if (g.kind == SIGNAL) return s == 2 || g.accent == 1 ? uInk : uWhite; // accent 1: an arrowhead, dark on a light plate
    if (shade) s = 2; // one flat shadow for each material
    if (g.mark) return s == 1 ? uBlue : uInk; // orange would vanish on the orange land
    if (g.accent == 1) return s == 2 ? uShade : s == 1 ? uWarm : uHotC;
    if (g.accent == 2) return s == 2 ? uInk : uBlue;
    if (g.accent == 3) return s == 2 ? uMist : uWhite;
    return ramp(s, g.tone);
  }
  // True where the surface of g does not reach this pixel.
  bool ends(G g, vec2 px){ G q = peek(px); return q.id != g.id || abs(q.z - g.z) > 14. * uPx / uPxW || dot(q.n, g.n) < .5; }
  bool same(vec3 a, vec3 b){ return distance(a, b) < .02; }
  bool orange(vec3 c){ return same(c, uHotC) || same(c, uWarm); }
  // A line belongs here when a border runs through and the field goes on in the same colour behind it.
  bool border(G g, vec3 base, vec2 px, vec2 dir, float r, bool jump, bool plain){
    vec2 at = px + dir * r; float id = idAt(ivec2(at)); // read as little as possible: most pixels have no border
    if (id != g.id ? plain && id >= g.id : g.bg || plain || !(jump || dot(nAt(ivec2(at)), g.n) < uCreaseCos)) return false;
    return same(field(peek(at)), base) && same(field(peek(px + dir * (r + 2. * uPx))), base);
  }
  vec3 paint(G g, E e, vec2 px){
    vec2 a = anchored(px); if (g.heat < 0) g.tone = texelFetch(t0, ivec2(px), 0).r; float turn = dot(g.n, uRight) > 0. ? 1. : -1.;
    if (g.bg) { // everything drops one hard shadow on the page, except specks and wires
      vec2 d = px - vec2(1., -1.) * uAoR * uPxW; bool on = true; for (int i = 0; i < 4; i++) on = on && idAt(ivec2(d + RING[i] * 2.5 * uPx)) > .5;
      if (on) return uDrop;
    } else { // the shadow map is stepped: the mean of a small ring gives one clean edge
      float sum = g.sun, n = 1., far = 0.; for (int i = 0; i < 4; i++) far += abs(texelFetch(t0, clamp(ivec2(px + RING[i] * 1.8 * uPx), ivec2(0), ivec2(uRes) - 1), 0).b - g.sun);
      if (far > .02) for (int i = 0; i < 8; i++) { G q = peek(px + RING[i] * 1.8 * uPx); if (q.id == g.id && dot(q.n, g.n) > .9) { sum += q.sun; n++; } } g.sun = sum / n;
    }
    vec3 base = field(g), c = base;
    if (g.bg) {}
    // A cut is striped down to a set depth and solid below, so a large section stays calm.
    else if (g.kind == CUT) { if (idAt(ivec2(px + vec2(0., 7. * uAoR * uPxW))) != g.id) c = mix(c, uHotC, hatch(a.x * turn + a.y, .5, 22.)); }
    // Glass has two bold glints. A screen is a grid of lamps.
    else if (g.kind == GLASS) { float s = fract((a.x * .5 + a.y) / (g.tone < .5 ? 150. : 52.)) * (g.tone < .5 ? 3. : 1.); if (s < .22 || s > .3 && s < .36) c = uWhite; }
    else if (g.kind == SCREEN) { vec2 q = vec2(dot(g.w, normalize(cross(vec3(0., 1., 0.), g.n) + 1e-5)), g.w.y) * uPxW / uPx / 7.; if (length(fract(q) - .5) < .3) c = uHotC; }
    // White line along the shore.
    else if (g.kind == WATER) { for (int i = 0; i < 8; i++) { G q = peek(px + RING[i] * 2.6 * uPx); if (q.kind == GROUND && !q.bg) { q = peek(px + RING[i] * 7. * uPx); if (q.kind == GROUND && !q.bg) c = uWhite; } } }
    // Slopes that turn away from the light carry a halftone. A photo of the ground is printed as one too.
    else if (g.kind == GROUND) {
      float cell = g.photo > 0. ? 6. : 9.; mat2 m = mat2(.7071, .7071, -.7071, .7071); vec2 q = m * a / cell; // one value for each dot keeps it round
      ivec2 k = ivec2(transpose(m) * (floor(q) + .5) * cell * uPx + uAnchor); G o = g; if (idAt(k) == g.id && dot(nAt(k), g.n) > .8) o = sampleG(vec2(k) + .5);
      float t = clamp((.8 - turned(o.n)) * 2.2, 0., 1.); if (o.photo > 0.) t = max(t * .7, sqrt(clamp(1.05 - o.tone, 0., 1.)) * 1.1);
      if (same(base, uHotC) && t > .15 && length(fract(q) - .5) < t * .5) c = uShade;
    }
    // A small orange part would get lost on orange ground, so it turns white.
    else if (orange(base)) { for (int i = 0; i < 4; i += 2) { G p = peek(px + RING[i] * 7. * uPx), q = peek(px + RING[i + 1] * 7. * uPx); if (p.id != g.id && q.id != g.id && orange(field(p)) && orange(field(q))) c = uWhite; } }
    // Dark round parts get one hard highlight.
    else if (g.kind == SOLID && g.accent == 0 && g.tone < .72 && abs(dot(g.n, normalize(-uRight + .55 * vec3(uView.x, 0., uView.z))) - .93) < .012) {
      float bend = distance(nAt(ivec2(px - vec2(5. * uPx, 0.))), nAt(ivec2(px + vec2(5. * uPx, 0.))));
      if (bend > .004 && bend < .7 && idAt(ivec2(px - vec2(5. * uPx, 0.))) == g.id && idAt(ivec2(px + vec2(5. * uPx, 0.))) == g.id /* two flat parts at an angle are not round */ && !ends(g, px + vec2(0., 7. * uPx)) && !ends(g, px - vec2(0., 7. * uPx))) c = uWhite;
    }
    if (hot(g)) c = mix(base, dim(base) ? uWhite : uBlue, hatch(a.x + a.y, .4, 11.));
    // Lines, but not on bars that are hardly wider than a line.
    float r = max(uPart * .5, 1.); bool line = false, plain = plainAt(ivec2(px));
    for (int i = 0; i < 8; i += 2) {
      vec2 u = RING[i], v = RING[i + 1]; ivec2 A = ivec2(px + u * r), B = ivec2(px + v * r); bool jump = !g.bg && !plain && idAt(A) == g.id && idAt(B) == g.id && abs(zAt(A) + zAt(B) - 2. * g.z) > uJump * r * 2. / uPxW;
      line = line || border(g, base, px, u, r, jump, plain) || border(g, base, px, v, r, jump, plain);
    }
    if (line && !g.bg) for (int i = 0; i < 8; i += 2) if (ends(g, px + RING[i] * 2.5 * uPx) && ends(g, px + RING[i + 1] * 2.5 * uPx)) line = false;
    return !line ? c : g.kind == CUT && !g.bg ? uHotC : dim(base) ? uWhite : uInk;
  }`,
};
