// Shared shader library: read the buffers, find the edges, and lay down ink (hatch, stipple, dither).
export const LIB = `
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D t0, t1, t2, t3, tDepth, tAO; uniform vec2 uRes, uNearFar, uAnchor; uniform mat4 uInvVP;
uniform float uPx, uPxW, uSil, uPart, uCrease, uCreaseCos, uJump, uPhoto, uTime, uAoR; uniform vec3 uLight, uView, uRight, uUp; uniform sampler2D tHot; uniform mat3 uLevel;
uniform vec3 uHeat[7], uBlank[2], uQuiet, uRimC[2]; uniform float uOnly, uRim, uOpen; // heat maps: colors of the classes, of no value and of the classes that are not lit, colors of an outline, class that is lit (-1: all), width of an outline in css pixels, least light on the ground between the plates
#ifndef PLATE
#define PLATE .95
#endif

#define SOLID 0
#define CUT 1
#define GLASS 2
#define GROUND 3
#define WATER 4
#define SIGNAL 5
#define SCREEN 6
#define HEAT 7

// tone: 0 black .. 1 white, set by the model. ndl: -1..1. sun: 0 shadow .. 1 lit. n, w: world normal and position.
// z: distance along the view, world units. ao: 1 open .. 0 closed. bg: no geometry here.
// rgb: satellite or air photo of the ground when photo > 0. night: 1 where the photo shows the lights of the night side. elev: metres above sea level, below -20000 when unknown.
// heat: class of a country on a heat map, 1 to 7, 0 without a value, -1 on everything else. wall: the side of its plate.
struct G { bool bg; float tone, ndl, sun, z, ao, id, photo, night, elev; int kind, accent, heat; bool mark, wall; vec3 n, w, rgb; }; // mark: accent 4 is accent 1 on a thing the reader looks for; a style without colors gives it one
// 0..1 each. sil: outer contour and big depth steps. part: border between two parts. crease: fold inside a part.
struct E { float sil, part, crease; };

// True on the part under the pointer.
bool lit(float id){ int i = int(id + .5); return texelFetch(tHot, ivec2(i & 255, i >> 8), 0).r > .5; } // tHot: one point for each id
// A country of a heat map gets an outline and keeps its color.
#define hot(g) (g.heat < 0 && lit(g.id))
// A country of another class than the one that is lit.
bool quiet(G g){ return uOnly >= 0. && g.heat >= 0 && abs(uOnly - float(g.heat)) > .5; }

float idAt(ivec2 p){ vec2 v = texelFetch(t2, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).rg * 255.; return floor(v.x + .5) * 256. + floor(v.y + .5); }
float zAt(ivec2 p){ return mix(uNearFar.x, uNearFar.y, texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).r); }
bool signAt(ivec2 p){ return (int(texelFetch(t2, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).b * 255. + .5) & 64) != 0; } // a model that turns to the reader
vec3 nAt(ivec2 p){ return texelFetch(t1, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).xyz; }
vec3 worldAt(vec2 px, float d01){ vec4 w = uInvVP * vec4(px / uRes * 2. - 1., d01 * 2. - 1., 1.); return w.xyz / w.w; }

// A country of a heat map is a plain body for the styles. Its top always faces the light, so that one class has one color all over the globe.
void plateau(inout G g){
  g.heat = -1; g.wall = false; if (g.kind != HEAT) return; int h = int(g.tone * 15. + .5); g.heat = h & 7; g.wall = h > 7; g.kind = SOLID; g.tone = PLATE; g.photo = 0.; g.night = 0.; if (!g.wall) { g.n = vec3(0., 1., 0.); g.ndl = .8; g.sun = 1.; }
}
G sampleG(vec2 px){
  ivec2 p = ivec2(px); vec4 a = texelFetch(t0, p, 0); G g; g.id = idAt(p); g.bg = g.id < .5;
  g.tone = a.r; g.ndl = a.g * 2. - 1.; g.sun = a.b; int k = int(a.a * 255. + .5); g.kind = k >> 4; g.accent = k & 15; g.mark = g.accent == 4; if (g.mark) g.accent = 1;
  vec4 nn = texelFetch(t1, p, 0); g.elev = nn.w; vec4 ph = texelFetch(t3, p, 0); g.rgb = ph.rgb; g.photo = step(.5, ph.a) * uPhoto; g.night = step(.5, ph.a) * (1. - ph.a) * 2.5;
  // With a photo, its brightness becomes the tone, so that each style draws the real ground with its own ink.
  if (g.photo > 0. && g.kind != HEAT) { float l = dot(g.rgb, vec3(.3, .59, .11)); g.tone = mix(g.tone, clamp((l - .08) * 1.55, .04, 1.), g.photo); }
  g.n = signAt(p) ? uLevel * nn.xyz : nn.xyz; plateau(g); float d = texelFetch(tDepth, p, 0).r; g.z = mix(uNearFar.x, uNearFar.y, d); g.w = worldAt(px, d);
  vec2 h = 1. / uRes; g.ao = .25 * (texture(tAO, (px + vec2(1.5, .5) * 2.) * h).r + texture(tAO, (px + vec2(-.5, 1.5) * 2.) * h).r + texture(tAO, (px + vec2(-1.5, -.5) * 2.) * h).r + texture(tAO, (px + vec2(.5, -1.5) * 2.) * h).r);
  g.ao = max(g.ao, g.heat >= 0 && !g.wall ? .86 : uOpen); // a low plate between high ones keeps its color
  return g;
}

const vec2 RING[8] = vec2[8](vec2(1,0), vec2(-1,0), vec2(0,1), vec2(0,-1), vec2(.7071,.7071), vec2(-.7071,-.7071), vec2(.7071,-.7071), vec2(-.7071,.7071));
ivec2 off(vec2 px, vec2 d, float r){ vec2 q = d * max(r, 1.); return ivec2(floor(px + q)); }
// Line weight follows depth: uSil is the width of a contour, uPart and uCrease are thinner (all in buffer pixels).
// A small object with the hint "plain" gets one thin outline, drawn on one side only, and no folds: it does not clot into a blob.
bool plainAt(ivec2 p){ return texelFetch(t2, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).b > .5; }
vec2 tagAt(ivec2 p){ vec3 v = texelFetch(t2, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).rgb; return vec2(floor(v.x * 255. + .5) * 256. + floor(v.y * 255. + .5), v.z); } // id, plain
E edges(vec2 px, G g){
  E e = E(0., 0., 0.); float rs = uSil * .5, rp = uPart * .5, rc = uCrease * .5, r = max(rs, 1.) / uPxW; bool plain = plainAt(ivec2(px)); if (plain) rp *= .6;
  if (!plain) for (int i = 0; i < 8; i += 2) {
    ivec2 a = off(px, RING[i], rs), b = off(px, RING[i + 1], rs); vec2 A = tagAt(a), B = tagAt(b); if (max(A.y, B.y) > .5) continue;
    if ((A.x < .5) != g.bg || (B.x < .5) != g.bg) { e.sil = 1.; break; }
    if (!g.bg && abs(zAt(a) + zAt(b) - 2. * g.z) > uJump * r * 2.) { e.sil = 1.; break; }
  }
  if (g.bg) return e;
  for (int i = 0; i < 8; i++) {
    ivec2 a = off(px, RING[i], rp), b = off(px, RING[i], rc); vec2 A = tagAt(a), B = a == b ? A : tagAt(b);
    if (A.x != g.id && (A.y > .5 ? plain && A.x < g.id : true)) e.part = 1.;
    if (!plain && e.crease < .5 && B.x == g.id && dot(nAt(b), g.n) < uCreaseCos) e.crease = 1.;
  }
  return e;
}

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0., s = .5; for (int i = 0; i < 4; i++) { a += s * vnoise(p); p = p * 2.03 + 17.; s *= .5; } return a; }
float bayer(vec2 p){ ivec2 q = ivec2(mod(p, 8.)); int v = 0; for (int i = 0; i < 3; i++) { int x = (q.x >> i) & 1, y = (q.y >> i) & 1; v = v * 4 + ((x ^ y) * 2 + y); } return (float(v) + .5) / 64.; }

// Screen patterns are anchored to the world origin, so they do not slide when the view pans.
vec2 anchored(vec2 px){ return (px - uAnchor) / uPx; } // css pixels
// Ink coverage of round dots at jittered places. dark: 0 no ink .. 1 full. cell: css pixels between dots.
float stipple(vec2 px, float dark, float cell){
  if (dark <= .01) return 0.; vec2 q = anchored(px) / cell, c = floor(q); float ink = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 k = c + vec2(x, y), r = hash2(k); float rad = mix(.16, .78, dark) * step(hash(k + 7.7), min(1., dark * 1.7)); float d = length(q - k - .5 - (r - .5) * .85); ink = max(ink, smoothstep(rad + .5 / (cell * uPx), rad - .5 / (cell * uPx), d) * step(.01, rad)); }
  return ink;
}
// Ink coverage of parallel lines. s: position across the lines in css pixels. Line width grows with dark.
float hatch(float s, float dark, float gap){ float w = gap * clamp(dark, 0., 1.); if (w < .15) return 0.; float d = abs(fract(s / gap) - .5) * gap; return smoothstep(w * .5 + .5 / uPx, w * .5 - .5 / uPx, d); }
// Screen direction of hatching that follows the surface: lines of equal height on walls, along the slope on tops.
float across(G g, vec3 axis){ return dot(g.w, axis) * uPxW / uPx; } // css pixels along a world axis

float occlusion(vec2 px){
  ivec2 p = ivec2(px); if (idAt(p) < .5) return 1.; vec3 n = nAt(p), w = worldAt(px, texelFetch(tDepth, p, 0).r);
  float R = uAoR, rp = clamp(R * uPxW, 6., 160. * uPx), rot = hash(floor(px * .5)) * 6.2832, o = 0.;
  for (int i = 0; i < 16; i++) { float f = (float(i) + .5) / 16., a = rot + f * 6.2832 * 3.; vec2 q = px + vec2(cos(a), sin(a)) * f * rp; ivec2 k = ivec2(q); if (idAt(k) < .5) continue; vec3 v = worldAt(q, texelFetch(tDepth, clamp(k, ivec2(0), ivec2(uRes) - 1), 0).r) - w; float d = length(v); o += max(0., dot(n, v) / max(d, 1e-6) - .08) * smoothstep(R * 1.6, 0., d); }
  return clamp(1. - o / 16. * 2.6, 0., 1.);
}
`;
/** The last step for a heat map, after the paint of a style: the color of the class, the classes that are not lit, and the outline of a country. */
export const HEAT = `
// The class of the plate at a pixel, or -1.
int classAt(ivec2 p){ vec4 a = texelFetch(t0, clamp(p, ivec2(0), ivec2(uRes) - 1), 0); return int(a.a * 255. + .5) >> 4 == HEAT ? int(a.r * 15. + .5) & 7 : -1; }
// What gets an outline: 2 a country by itself, 1 all countries of the class that is lit.
int rank(float id, int k){ return lit(id) ? 2 : uOnly >= 0. && k == int(uOnly + .5) ? 1 : 0; }
vec3 heat(G g, vec3 c, vec2 px){
  if (g.heat >= 0) {
    vec2 q = anchored(px); vec3 h = quiet(g) ? uQuiet : g.heat > 0 ? uHeat[g.heat - 1] : mix(uBlank[0], uBlank[1], g.wall ? .5 : hatch(q.x + q.y, .26, 6.)); c = heatOn(c, g.wall ? h * .7 : h, g, px);
  }
  if (uRim > 0.) { // an outline of two lines, light and dark, so that it shows on every color; the inner line is the one that stands out from the plate
    int own = rank(g.id, g.heat), k = g.heat, most = own; bool rim = false; for (int i = 0; i < 8; i++) { ivec2 p = off(px, RING[i], uRim * uPx); int j = classAt(p), r = rank(idAt(p), j); if (r != own) rim = true; if (r > most) { most = r; k = j; } }
    if (rim) { bool in_ = most == own; vec3 h = k > 0 ? uHeat[k - 1] : uBlank[0]; bool up = dot(h, vec3(.3, .59, .11)) < .5, ink = dot(uRimC[1], vec3(1.)) > dot(uRimC[0], vec3(1.)); c = uRimC[up == in_ == ink ? 1 : 0]; }
  }
  return c;
}
`;
