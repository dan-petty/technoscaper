// 16-bit: a fixed 32-colour palette, material ramps with ordered dithering, and outlines of one real pixel.
const PAL = [
  '0e0b20', '261d4a', '40386e', '645f96', '7f92ba', 'adc4d8', 'dcecec', 'fffdf0', // 0-7 neutral: outline, rubber, steel, white
  '7a5f80', 'b0928c', 'dcc294', 'f8e9ba', // 8-11 computer beige
  '5e1a4c', 'a3274c', 'e2453a', 'ff8c3e', 'ffd45c', // 12-16 brick, orange, signal yellow
  '4c2646', '7f403c', 'b46a3c', 'e4aa5c', // 17-20 earth, sand
  '17424f', '1f7852', '46ad40', 'a0de48', // 21-24 grass
  '213a9c', '2678da', '38b8ee', 'a0f2ea', // 25-28 water, glass
  '2a2c5e', '333670', 'ff5fa2', // 29-30 backdrop, 31 radio
];
// Dark to light. Steps 2, 3 and 4 are the right, left and top face of a box; 5 is the highlight on an edge.
const RAMPS = {
  rubber: [0, 0, 1, 2, 3, 4], iron: [0, 1, 2, 3, 4, 5], steel: [1, 2, 3, 4, 5, 6], beige: [1, 8, 9, 10, 11, 7], white: [2, 3, 4, 5, 6, 7],
  brick: [1, 12, 13, 14, 15, 16], bed: [1, 25, 3, 4, 5, 6], green: [1, 21, 22, 23, 24, 11], gold: [12, 18, 19, 20, 16, 7], grass: [1, 21, 21, 22, 23, 24], sand: [17, 18, 19, 20, 11, 7],
  soil: [1, 17, 17, 18, 19, 20], water: [1, 25, 25, 26, 27, 28], glass: [25, 26, 27, 28, 7, 7], signal: [13, 14, 15, 16, 7, 7], cut: [12, 12, 13, 14, 15, 16],
};
// A pixel font only for the title. In small text its 6 and 8 look the same.
const font = '"Chakra Petch", system-ui, sans-serif', hex = i => '#' + PAL[i], names = Object.keys(RAMPS), flat = names.flatMap(n => RAMPS[n]);
const palette = `const vec3 PAL[32] = vec3[32](${PAL.map(h => `vec3(${[0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) + '.').join()}) / 255.`).join()});`;

export default {
  id: 'sixteen', name: '16-bit', scheme: 'dark', map: 'day', note: '32 fixed colors and hard pixels, from the isometric city games of the mid-1990s',
  pol: Math.PI / 3, // the 2:1 pixel angle of the old isometric games
  letters: '#1d1b3a', // names on light ground
  css: { sign: 'Archivo, system-ui, sans-serif', paper: hex(29), ink: hex(7), soft: '#b9c2ee', signal: hex(16), font, label: font, 'label-size': '15px', 'num-weight': 600, display: '"Jersey 20", "Chakra Petch", sans-serif', 'head-weight': 400 },
  pixel: 1, // css pixels. Small models need them: with larger ones they turn into noise.
  ao: 0, glow: 0, edge: { sil: 3, part: 3, crease: 3 }, light: [-.45, .8, .35],
  // No line is thinner than one pixel. The lines that carry something are two pixels wide with a dark pixel on each side, so that they stand out on light and on dark ground.
  roles: {
    ink: { color: hex(7), width: 1 }, letter: { color: hex(7), width: 1.35 }, ghost: { color: hex(4), width: 1, hidden: .7 },
    assembly: { color: hex(7), width: 1, dash: [9, 6], hidden: 0 }, signal: { color: hex(16), width: 4, edge: hex(0), edgeWidth: 1, hidden: .7, pulse: [72, 18, 60], pulseColor: hex(7) },
    fibre: { color: hex(15), width: 4, edge: hex(0), edgeWidth: 1, hidden: .7, pulse: [90, 18, 90], pulseColor: hex(16) }, radio: { color: hex(31), width: 4, edge: hex(0), edgeWidth: 1, dash: [6, 4], hidden: .7 }, orbit: { color: hex(4), width: 1, dash: [6, 6], hidden: 0 },
  },
  heat: { ramp: [7, 28, 5, 4, 14, 13, 12].map(hex), blank: [hex(3), hex(5)], quiet: hex(3), on: `
  vec3 heatOn(vec3 c, vec3 h, G g, vec2 px){
    if (distance(c, PAL[0]) < .01) return c; ivec2 p = ivec2(px); int k = g.heat - 1; bool rim = idAt(p + ivec2(1, 0)) != g.id || idAt(p - ivec2(0, 1)) != g.id; vec2 q = floor(px) - floor(uAnchor);
    if (quiet(g)) return g.wall || rim ? PAL[2] : uQuiet; if (k < 0) return g.wall || rim ? PAL[2] : mod(q.x + q.y, 5.) < 1. ? uBlank[1] : uBlank[0];
    bool side = g.wall && dot(g.n, uRight) > 0.; return !g.wall && !rim ? uHeat[k] : k < 4 ? PAL[side ? 2 : 3] : k < 6 ? PAL[side ? 17 : 12] : PAL[side ? 0 : 17];
  }` }, // from ice to deep red; a wall is darker, and so is the last pixel in front of a border
  uniforms: {},
  paint: `${palette}
  const int RAMP[${flat.length}] = int[${flat.length}](${flat});
  ${names.map((n, i) => `#define ${n.toUpperCase()}_R ${i}`).join('\n')}
  // Dry regions of the real Earth: longitude, latitude and half size in degrees.
  const vec4 DRY[10] = vec4[10](vec4(8,23,26,8), vec4(47,24,11,10), vec4(60,40,12,5), vec4(95,41,18,5), vec4(71,27,4,4), vec4(130,-25,14,7), vec4(20,-24,6,6), vec4(-69,-24,3,7), vec4(-69,-46,3,6), vec4(-111,33,8,7));
  float b4(vec2 p){ ivec2 q = ivec2(mod(p, 4.)); int v = 0; for (int i = 0; i < 2; i++) { int x = (q.x >> i) & 1, y = (q.y >> i) & 1; v = v * 4 + ((x ^ y) * 2 + y); } return (float(v) + .5) / 16.; }
  // Color of a ramp at a fractional step. Whole steps are flat; only a narrow band in the middle of a change is dithered.
  vec3 tint(int r, float s, float d){ s = clamp(s, 0., 5.); int k = int(s); if ((s - float(k) - .5) * 5. + .5 > d) k++; return PAL[RAMP[r * 6 + min(k, 5)]]; }
  int kindAt(ivec2 p){ return int(texelFetch(t0, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).a * 255. + .5) >> 4; }
  // Is there nothing, or something much farther away than this surface goes on, at i pixels in direction d?
  bool gap(ivec2 p, ivec2 d, int i, G g){ ivec2 q = p + d * i; float k = float(i), go = dot(g.n, uRight * float(d.x) + uUp * float(d.y)) / max(dot(g.n, uView), .1); return idAt(q) < .5 || (zAt(q) - g.z) * uPxW > 4. + k + max(0., go) * k; }
  int run(ivec2 p, ivec2 d, G g){ int n = 0; for (int i = 1; i < 4; i++) { if (gap(p, d, i, g)) break; n++; } return n; }
  // Is this section face a wall of earth and not the cut metal of a machine? Earth is upright, wide, and there is land in the picture.
  bool earth(G g, ivec2 p){
    if (abs(g.n.y) > .02) return false; for (int i = 1; i < 5; i++) if (kindAt(p + ivec2(0, i)) == GROUND) return true; vec3 a = vec3(1e9), b = -a; bool land = false, rim = false; int seen = 0;
    for (int y = 0; y < 16; y++) for (int x = 0; x < 24; x++) { ivec2 q = ivec2(vec2(x, y) / vec2(23., 15.) * (uRes - 1.)); int k = kindAt(q); float id = idAt(q); if (id < .5) continue; if (k == GROUND || k == WATER) land = true; if (id == g.id) { vec3 w = worldAt(vec2(q) + .5, texelFetch(tDepth, q, 0).r); a = min(a, w); b = max(b, w); seen++; if (x % 23 == 0 || y % 15 == 0) rim = true; } }
    return land && (rim || (seen > 1 && length(b - a) > uAoR / .06 * .3) || (seen < 2 && max(abs(g.n.x), abs(g.n.z)) > .999));
  }
  // Material and step from a photo of the ground: the picture is drawn again with the ramps of this palette.
  void photo(G g, inout int r, inout float s){
    vec3 c = g.rgb; float l = dot(c, vec3(.3, .59, .11)); if (g.kind == WATER || (c.b > c.r * 1.25 && c.b > c.g * 1.05)) { r = l > .6 ? WHITE_R : WATER_R; s += l > .6 ? 0. : g.elev > -20000. ? clamp(.6 + g.elev / 4200., -.9, .6) : (l - .2) * 3.; return; }
    r = l > .62 && c.r - c.b < .16 ? WHITE_R : c.g > c.r * 1.02 ? GRASS_R : c.r - c.b > .07 ? SAND_R : BEIGE_R; s += (l - (r == GRASS_R ? .3 : r == WHITE_R ? .7 : .5)) * 5. - .6;
  }
  // The same for the globe without a photo. o: direction from the centre.
  void globe(vec3 o, int kind, inout int r, inout float s){
    float lat = degrees(asin(o.y)), lon = degrees(atan(o.x, o.z)), n = vnoise(vec2(lon, lat) * .22) - .5;
    if (kind == WATER) { r = WATER_R; s += n * .5; if (lat > 78. + n * 6.) r = WHITE_R; return; }
    r = GRASS_R; s -= .5 * smoothstep(48., 56., lat + n * 6.) - n * .6;
    for (int i = 0; i < 10; i++) { vec2 v = (vec2(lon, lat) - DRY[i].xy) / DRY[i].zw; if (dot(v, v) < 1. + n) { r = SAND_R; s += .15; return; } }
    if (lat > 70. + n * 8. || lat < -61. || (lon > -58. && lon < -18. && lat > 61. + n * 5.)) { r = WHITE_R; s += .8; }
  }
  vec3 paint(G g, E e, vec2 px){
    ivec2 p = ivec2(px); bool plain = plainAt(p); vec2 q = floor(px) - floor(uAnchor); float d = b4(q), H = uAoR / .06; // H: height of the home view, in world units
    if (g.bg) {
      int n = 0; for (int i = 0; i < 5; i++) { ivec2 k = ivec2(uAnchor + (i < 4 ? RING[i] * .5 * uPxW : vec2(0))); if (min(k.x, k.y) < 0 || k.x >= int(uRes.x) || k.y >= int(uRes.y)) continue; vec3 w = worldAt(vec2(k) + .5, texelFetch(tDepth, k, 0).r); if (idAt(k) > .5 && abs(length(w) - 1.) < .03) n++; }
      if (n > 3) return PAL[29]; // nothing behind the globe: stars would look like satellites
      // Else faint tiles on the level of the ground, 150 pixels wide, that turn and slide with the scene.
      float a = uRight.x, b = uRight.z, c = uUp.x, f = uUp.z, k = a * f - b * c; if (abs(k) < .15) return PAL[29]; vec2 m = vec2(f * q.x - b * q.y, a * q.y - c * q.x) / k, w = vec2(max(abs(f), abs(b)), max(abs(a), abs(c))) / abs(k); return PAL[mod(m.x, 150.) < w.x || mod(m.y, 150.) < w.y ? 30 : 29];
    }
    vec3 vh = normalize(vec3(uView.x, 0., uView.z) + 1e-5), o = normalize(g.w + 1e-6);
    // The light turns with the view, as in a sprite: top, left and right face are exactly one step apart.
    float s = 2.2 + 1.8 * g.n.y - .707 * dot(g.n, uRight) + .424 * dot(g.n, vh); bool shade = g.sun < .5 && g.ndl > .04; if (g.n.y > .7 && abs(s - 4.) < .1) s = 4.;
    float shine = dot(g.n, normalize(vh * .8 - uRight * .35 + vec3(0, .5, 0))); int r = STEEL_R;
    if ((g.kind == GROUND || g.kind == WATER) && abs(length(g.w) - 1.) < .03 && (g.photo > .5 || dot(g.n, o) > .95)) {
      s = 3. + (s - 3.) * .8; if (g.photo > .5) photo(g, r, s); else globe(o, g.kind, r, s); if (g.kind == GROUND) for (int i = 0; i < 4; i++) if (r == GRASS_R && kindAt(p + ivec2(RING[i])) == WATER) { r = SAND_R; s += .4; }
    } else if (g.kind == GROUND) {
      int town = 0; for (int i = 0; i < 8; i++) if (plainAt(p + ivec2(RING[i] * 2.4))) town++;
      if (g.w.y < -.03 * H || (g.photo < .5 && g.tone < .5)) { r = BED_R; s -= 1.; for (int i = 1; i < 3; i++) { ivec2 k = p - ivec2(i & 1, i >> 1); if (idAt(k) == g.id && floor(worldAt(vec2(k) + .5, texelFetch(tDepth, k, 0).r).y / H * 60.) != floor(g.w.y / H * 60.)) { s -= 1.; break; } } } // seabed with depth lines
      else if (g.photo > .5) { photo(g, r, s); if (shade) s -= 1.5; }
      else if (town > 2) { r = BEIGE_R; s = 2.; if (shade) s = 1.; }
      else {
        vec2 t = floor(g.w.xz / H * 26.); s += -.15 + .5 * mod(t.x + t.y, 2.); r = GRASS_R; if (g.n.y < .72) { r = STEEL_R; s -= .6; }
        for (int i = 0; i < 8; i++) if (kindAt(p + ivec2(RING[i] * 2.4)) == WATER) r = SAND_R;
        if (shade) s -= 1.5;
      }
    } else if (g.kind == WATER) {
      r = WATER_R; s = g.n.y > .5 ? 3.1 + 1.3 * (vnoise(g.w.xz / H * 11.) - .4) : 2.; if (shade) s -= 1.;
      if (g.n.y > .5) {
        for (int i = 0; i < 8; i++) if (kindAt(p + ivec2(RING[i] * 1.5)) == GROUND) s = 5.;
        // Glints: the blue channel carries a phase of 1 to 4, and finish() cycles their colour.
        float row = floor(q.y / 5.), x = q.x + floor(hash(vec2(row, 1.)) * 40.), cell = floor(x / 19.), h = hash(vec2(cell, row)); if (!shade && s < 5. && mod(q.y, 5.) < 1. && h < .5 && mod(x, 19.) < 3. + floor(h * 10.)) return PAL[27] + vec3(0, 0, 1. + floor(h * 8.)) / 255.;
      }
    } else if (g.kind == CUT) {
      if (earth(g, p)) {
        float y = g.w.y / H * 24. + 1.2 * vnoise(vec2((g.w.x + g.w.z) / H * 9., 3.)), k = floor(y), h = hash(vec2(k, 8.)); r = SOIL_R; s += h < .3 ? .1 : h < .7 ? 1. : 1.5; if (h > .4 && fract(y) < .2) s -= .9;
        vec2 t = q + vec2(floor(hash(vec2(floor(q.y / 8.), 2.)) * 17.), 0), m = mod(t, vec2(17., 8.)); if (h > .3 && hash(floor(t / vec2(17., 8.))) > .6 && m.y < 3. && m.x < (m.y == 1. ? 4. : 3.) && m.x >= (m.y == 1. ? 0. : 1.)) { r = BEIGE_R; s = m.y == 2. ? 3. : 1.6; }
        int lip = 1 + int(hash(vec2(floor(q.x / 2.), 4.)) * 3.); for (int i = 1; i <= lip; i++) if (kindAt(p + ivec2(0, i)) == GROUND) { bool dry = g.w.y > -.03 * H; r = dry ? GRASS_R : BED_R; s = i == lip && lip > 1 ? 2. : 3.; }
      } else { r = CUT_R; if (mod(q.x + q.y, 5.) < 1.) s += 1.; }
    } else if (g.kind == GLASS) {
      r = GLASS_R; s -= g.tone < .6 ? 2. : 1.; float m = mod(q.x - q.y, 23.); if (m < 3. || m == 5.) s += 2.;
    } else if (g.kind == SCREEN) {
      vec3 u = normalize(cross(vec3(0, 1, 0), g.n) + 1e-5); vec2 t = floor(vec2(dot(g.w, u), g.w.y) * uPxW); float row = floor(t.y / 3.), word = floor((t.x + floor(hash(vec2(row, 6.)) * 9.)) / 5.), h = hash(vec2(word, row)); // rows of text
      r = GREEN_R; s = mod(t.y, 3.) < 1. && hash(vec2(row, 2.)) > .18 && h > .3 && mod(t.x + floor(hash(vec2(row, 6.)) * 9.), 5.) < 4. ? (h > .82 ? 4. : 3.) : 1.;
    } else {
      // Small plain things, such as the houses of a town, all get one wall color, so that a town stays calm.
      bool house = plain && g.accent == 0 && g.tone > .7;
      r = g.accent == 1 ? BRICK_R : g.accent == 2 ? (g.tone > .42 && g.tone < .7 ? GOLD_R : GREEN_R) : g.accent == 3 ? (g.tone < .42 ? GREEN_R : GOLD_R)
        : g.tone < .2 ? RUBBER_R : g.tone < .42 ? IRON_R : g.tone < .72 ? STEEL_R : house || g.tone < .9 ? BEIGE_R : WHITE_R;
      if (g.accent == 3 && r == GREEN_R) s -= 1.; // circuit board
      if (g.accent == 2 && H < 6. && r == GREEN_R) r = WHITE_R; // on the globe: green towers would vanish on green land
      if (g.kind == SIGNAL) { r = g.accent == 1 ? BRICK_R : g.accent == 2 ? GREEN_R : SIGNAL_R; s += g.accent > 0 ? 1. : 0.; shade = false; }
      bool lamp = plain && r == SIGNAL_R; if (lamp) s = min(s, 3.); // the lightest steps of this ramp are white, as a quiet ring
      if (r != BEIGE_R && !lamp) s += smoothstep(.83, .87, shine) + smoothstep(.95, .985, shine);
      if (shade) s -= g.n.y > .7 ? 2. : 1.;
    }
    // Outlines, one pixel wide and only on the near side of a step. A bar of 3 pixels gets one dark side; a thinner one stays light, or it would vanish.
    ivec2 X = ivec2(1, 0), Y = ivec2(0, 1); int l = run(p, -X, g), rr = run(p, X, g), up = run(p, Y, g), dn = run(p, -Y, g);
    bool tx = l + rr < 3, ty = up + dn < 3, sky = idAt(p + X) < .5 || idAt(p - X) < .5 || idAt(p + Y) < .5 || idAt(p - Y) < .5;
    if (l + rr < 2 || up + dn < 2 || ((tx || ty) && !sky)) { s = max(s, 4.); if (r == IRON_R) r = STEEL_R; }
    else if ((sky || !plain) && (tx ? rr == 0 : ty ? dn == 0 : min(min(l, rr), min(up, dn)) == 0)) return hot(g) ? PAL[16] : sky ? PAL[0] : tint(g.kind == GROUND ? r : RUBBER_R, g.kind == GROUND ? 1. : 2., 0.);
    if (!tx && !ty && !plain && g.kind != WATER && g.kind != GROUND) for (int i = 0; i < 2; i++) {
      ivec2 v = i == 0 ? X : -Y, a = p + v, b = p - v; float ia = idAt(a); if (idAt(b) != g.id || idAt(b - v) != g.id) continue; // too narrow for an inner line
      if (ia != g.id) { if (g.z - zAt(a) < 6. / uPxW) s = min(s - 1., 1.5); }
      else if (dot(nAt(a), g.n) < .8 && dot(nAt(b), g.n) > .8) { vec3 wa = worldAt(vec2(a) + .5, texelFetch(tDepth, a, 0).r); s = dot(nAt(a) - g.n, wa - g.w) > 0. ? floor(s + 1.5) : s - 1.; }
    }
    return tint(r, hot(g) ? s + 1. : s, d);
  }`,
  finish: `${palette}
  const int LINE[6] = int[6](7, 4, 5, 15, 16, 31);
  // The lines come in with soft sides. Split such a pixel into line and ground again and keep the stronger one, so nothing is ever blurred.
  vec3 finish(vec3 c, vec3 glow, vec2 px){
    ivec3 k = ivec3(c * 255. + .5) - ivec3(PAL[27] * 255. + .5); if (k.r == 0 && k.g == 0 && k.b > 0 && k.b < 5) return PAL[28 - min((k.b + int(uTime * 3.)) & 3, 2)];
    float m = 9.; vec3 b = c; for (int i = 0; i < 32; i++) { vec3 v = c - PAL[i]; float e = dot(v, v); if (e < m) { m = e; b = PAL[i]; } } if (m < 2e-5) return b; m = 9.;
    for (int j = 0; j < 6; j++) for (int i = 0; i < 32; i++) { vec3 a = PAL[i], v = PAL[LINE[j]] - a; float t = clamp(dot(c - a, v) / max(dot(v, v), 1e-6), 0., 1.); vec3 w = c - a - v * t; float e = dot(w, w); if (e < m) { m = e; b = t < .47 ? a : j == 0 && t < .7 ? PAL[5] : PAL[LINE[j]]; } }
    return b;
  }`,
};
