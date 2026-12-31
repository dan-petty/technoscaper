// Deferred line renderer. One geometry pass writes tone, normal, id and depth; a style then "draws" the
// picture from those buffers, so every scene works in every style.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LIB, HEAT } from './glsl.js';
import { inkMap } from './labels.js';
import { source, step, nearer, hold } from './wheel.js';
import { touch } from './touch.js';
import { toward } from './phone.js';

T.ColorManagement.enabled = false;
export const KIND = { solid: 0, cut: 1, glass: 2, ground: 3, water: 4, signal: 5, screen: 6, heat: 7 };
export const ISO = Math.acos(1 / Math.sqrt(3)); // true isometric polar angle
const TOP = 1e-3; // straight from above; at zero a camera has no direction to turn to
/** The axes of a camera in the world: right, up and to the reader, as the columns of a matrix. */
export const axes = (az, pol) => { const [s, c, S, C] = [Math.sin(az), Math.cos(az), Math.sin(pol), Math.cos(pol)]; return new T.Matrix3().set(c, -s * C, s * S, 0, S, C, -s, -c * C, c * S); };
/** So many signs can stand in one picture. */
const SPOTS = 32;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const LAYER = { solid: 0, cast: 1, line: 2, letter: 3 }; // letter: written in the pixels of the screen, over a picture with big pixels

const gVert = `
in float aId; in float aTone;
#ifdef MAP
out vec3 vO;
#endif
uniform float uId, uTone, uInst; uniform float uLift;
#ifdef SIGN
in float aSpot; uniform vec4 uSpot[SPOTS]; uniform vec3 uLamp; uniform mat3 uPose; flat out vec3 vLamp;
#endif
out vec3 vN; out vec3 vW; flat out float vId; flat out float vTone;
void main(){
  float inst = 0.;
  #ifdef SIGN
  // uPose turns the model as the camera of a diagram sees it, and then it goes with this camera. uSpot: its place in the world and its size.
  mat3 turn = transpose(mat3(viewMatrix)) * uPose; vec4 s = uSpot[int(aSpot + .5)], w = vec4(s.xyz + turn * position * s.w, 1.); vN = turn * normal; vLamp = turn * uLamp;
  #else
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = m * instanceMatrix; inst = float(gl_InstanceID) * uInst;
  #endif
  vec4 w = m * vec4(position, 1.); vN = transpose(inverse(mat3(m))) * normal;
  #endif
  #ifdef MAP
  vO = w.xyz;
  #endif
  vW = w.xyz;
  vId = uId + aId + inst; vTone = uTone + aTone;
  gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z += uLift * projectionMatrix[2][2]; // lift: drawn as if it stood this much closer to the reader, in the same place of the picture
}`;
const gFrag = `
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; layout(location=3) out vec4 o3;
#ifdef MAP
uniform sampler2D tMap, tNight, tHigh; uniform float uNight; uniform vec4 uMap; uniform vec2 uHigh; // map: mode (1 globe, 2 plan), half width, half depth, detail level; high: strength (0 none), step
in vec3 vO;
vec2 place(vec3 p){ if (uMap.x < 1.5) { vec3 q = normalize(p); return vec2(atan(q.x, q.z) / 6.2831853 + .5, .5 - asin(clamp(q.y, -1., 1.)) / 3.14159265); } return vec2(p.x / uMap.y, p.z / uMap.z) * .5 + .5; }
#endif
uniform float uKind, uAccent, uPlain, uEra, uShadowTexel, uShadowBias; uniform vec3 uLight; uniform mat4 uShadowM; uniform sampler2D tShadow;
in vec3 vN; in vec3 vW; flat in float vId; flat in float vTone;
#ifdef SIGN
flat in vec3 vLamp;
#endif
float lit(vec3 n){
  vec4 p = uShadowM * vec4(vW + n * uShadowBias, 1.); vec3 q = p.xyz * .5 + .5;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  float s = 0.;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1) - .5, float(i >> 1) - .5); s += step(q.z - .0006, texture(tShadow, q.xy + o * uShadowTexel).r); }
  return s * .25;
}
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float elev = -32000.; o3 = vec4(0.);
  #ifdef MAP
  vec2 uv = place(vO); o3 = vec4(textureLod(tMap, uv, uMap.w).rgb, 1.);
  if (uNight > 0.) { float k = smoothstep(.05, -.2, dot(normalize(vO), uLight)); o3 = vec4(mix(o3.rgb, textureLod(tNight, uv, uMap.w).rgb, k), 1. - .4 * k); } // the lights of the cities come on where the sun is down
  if (uHigh.x > 0.) { // relief from the height map: finer than the mesh
    elev = textureLod(tHigh, uv, 0.).r; vec2 d = vec2(uHigh.y, 0.); vec2 g = vec2(textureLod(tHigh, uv + d.xy, 0.).r - textureLod(tHigh, uv - d.xy, 0.).r, textureLod(tHigh, uv + d.yx * 2., 0.).r - textureLod(tHigh, uv - d.yx * 2., 0.).r) * uHigh.x;
    if (uMap.x < 1.5) { vec3 e = normalize(vec3(n.z, 0., -n.x) + 1e-5), s = cross(e, n); n = normalize(n - e * g.x / max(.15, length(n.xz)) - s * g.y); }
  }
  #endif
  #ifdef SIGN
  float ndl = dot(n, vLamp), sun = step(0., ndl), flag = 64.; // the light of a sign turns with the reader
  #else
  float ndl = dot(n, uLight), sun = ndl > 0. ? uPlain > .5 ? 1. : lit(n) : 0., flag = 0.;
  #endif
  float own = floor(vTone / 2.); /* a painted model: its colors are in its tones, see paint() */ o0 = vec4(clamp(vTone - own * 2., 0., 1.), ndl * .5 + .5, sun, (uKind * 16. + uAccent + own) / 255.);
  o1 = vec4(n, elev);
  float id = mod(vId, 65535.) + 1.;
  o2 = vec4(floor(id / 256.) / 255., mod(id, 256.) / 255., (uPlain * 128. + flag + uEra) / 255., 1.);
}`;
const quadVert = `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const lineVert = `
in vec3 aA; in vec3 aB; in vec2 aD;
uniform vec2 uRes; uniform float uWidth, uExtra;
out float vD; out float vY; out float vHw;
void main(){
  vec4 a = projectionMatrix * modelViewMatrix * vec4(aA, 1.), b = projectionMatrix * modelViewMatrix * vec4(aB, 1.);
  vec2 pa = a.xy * uRes * .5, pb = b.xy * uRes * .5, d = pb - pa; float len = length(d);
  d = len > 1e-4 ? d / len : vec2(1., 0.);
  float hw = uWidth * .5 + .75 + uExtra, cap = uWidth * .35;
  vec2 p = mix(pa, pb, position.x) + vec2(-d.y, d.x) * position.y * hw + d * (position.x * 2. - 1.) * cap;
  vD = mix(aD.x, aD.y, position.x); vY = position.y * hw; vHw = uWidth * .5;
  gl_Position = vec4(p / (uRes * .5), mix(a.z, b.z, position.x), 1.);
}`;
const lineFrag = `
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o;
uniform sampler2D tDepth; uniform vec2 uRes, uDash; uniform vec3 uColor, uPulseColor; uniform vec4 uPulse, uForm; uniform uvec4 uCode;
uniform float uAlpha, uHidden, uPxW, uTime, uBias, uRound, uHard, uEdgeW; uniform vec3 uEdgeColor;
in float vD; in float vY; in float vHw;
// A line code: 32 symbols of four bits each in uCode, p pixels long. 6: heights 0 to 15. 7: the two parts of a point of 16-QAM, 0 to 3 each, on a carrier.
int sym(float i){ int k = int(mod(i, 32.)); return int((uCode[k >> 3] >> uint((k & 7) * 4)) & 15u); }
float wave(float t, float p, bool carrier){
  float i = floor(t / p), e = clamp(4. / p, .2, .5), m = smoothstep(0., e, t / p - i); int a = sym(i - 1.), b = sym(i);
  if (!carrier) return mix(float(a), float(b), m) / 7.5 - 1.;
  vec2 q = mix(vec2(a & 3, a >> 2), vec2(b & 3, b >> 2), m) / 1.5 - 1.; float k = t * 12.5663706 / p; return (q.x * cos(k) - q.y * sin(k)) * .7071;
}
// Distance in pixels from the ink of the line form. s: along the line, y: across, h: half width, p: length of one repeat, w: stroke.
float form(float s, float y, float h, float p, float w){
  int f = int(uForm.x + .5); float k = 6.2831853 / max(p, 1.), a = (h - w * .5);
  if (f == 1) return abs(abs(y) - a) - w * .5;                                                              // coax: a tube with an empty middle
  if (f == 2) { float u = sin(s * k) * a, d = sqrt(1. + pow(cos(s * k) * a * k, 2.)); return min(abs(y - u), abs(y + u)) / d - w * .5; } // twisted pair
  if (f == 3) { float t = s - uTime * uForm.w, u = sin(t * k) * a, d = sqrt(1. + pow(cos(t * k) * a * k, 2.)); return abs(y - u) / d - w * .5; } // a travelling wave
  if (f == 4) { float t = mod(s - uTime * uForm.w, p) - p * .5, R = h * 1.25; return max(abs(length(vec2(t + R * .8, y)) - R) - w * .5, abs(y) - h); } // wavefronts, as from a dish
  if (f == 5) return min(abs(y) - w * .5, abs(abs(y) - a) - w * .5);                                         // three conductors
  if (f > 5) { float t = s - uTime * uForm.w, u = wave(t, p, f == 7) * a, g = (wave(t + .5, p, f == 7) - wave(t - .5, p, f == 7)) * a; return abs(y - u) / sqrt(1. + g * g) - w * .5; } // a line code
  return abs(y) - h;
}
void main(){
  float s = vD * uPxW, h = vHw, d = form(s, vY, h, uForm.y, max(uForm.z, 1.)); // s: distance along the line in pixels
  float a = (uHard > .5 ? (uForm.x < .5 ? float(vY > -h && vY <= h) : step(d, .25)) : clamp(.5 - d, 0., 1.)) * uAlpha; vec3 c = uColor; // hard: whole pixels for the pixel style
  float z = texture(tDepth, gl_FragCoord.xy / uRes).r;
  bool hid = gl_FragCoord.z - uBias > z;
  vec2 dash = uDash; if (hid && dash.y <= 0.) dash = vec2(3., 4.) * min(vHw, 2.) * 2.;
  bool gap = dash.y > 0. && mod(s, dash.x + dash.y) > dash.x;
  if (uPulse.x > 0.) {                                   // travelling pulse: every, length, speed, tail
    float p = mod(s - uTime * uPulse.z, uPulse.x);
    if (p < uPulse.y) { float k = uPulse.w > 0. ? pow(p / uPulse.y, uPulse.w) : 1.; if (uForm.x > .5) a = max(a, clamp(uForm.z + .5 - abs(vY), 0., 1.) * uAlpha); c = mix(c, uPulseColor, k); gap = gap && k < .1; a = min(1., a * (1. + k)); }
  }
  if (uForm.x < 5.5 && uCode.z > 0u) {                   // a message in cells: uCode.xy bits, z count, w cell size in pixels
    int n = int(uCode.z), i = int(mod(floor((s - uTime * uForm.w) / float(uCode.w)), float(n))); uint word = i < 32 ? uCode.x : uCode.y; if (((word >> uint(i & 31)) & 1u) == 1u) { c = uPulseColor; a = max(a, clamp(h * (uForm.x > .5 ? .5 : 1.6) + .5 - abs(vY), 0., 1.)); gap = false; }
  }
  if (uRound > 0. && uDash.y > 0. && !hid) { float per = uDash.x + uDash.y, along = (mod(s, per) - per * .5) / max(length(vec2(dFdx(s), dFdy(s))), 1e-3); a = clamp(vHw + .5 - length(vec2(along, vY)), 0., 1.) * uAlpha; gap = false; }
  if (gap) discard;
  if (uEdgeW > 0. && d > -uEdgeW) c = uEdgeColor;
  if (hid) a *= uHidden;
  if (a < .004) discard;
  o = vec4(c, a);
}`;

const uniformsOf = list => Object.fromEntries(Object.entries(list || {}).map(([k, v]) => [k, { value: typeof v === 'string' ? new T.Color(v) : Array.isArray(v) ? (v.length === 2 ? new T.Vector2(...v) : v.length === 3 ? V(...v) : new T.Vector4(...v)) : v }]));
/** The night side of a globe in a drawn style: `night: { tint, amount, lamp }`. The lamps are the real lights of the cities. */
const DUSK = 'if (g.night > 0.) { c = mix(c, uDusk, uDuskA * g.night); c = mix(c, uLamp, g.night * smoothstep(.2, .42, dot(g.rgb, vec3(.3, .59, .11)))); }';
const declare = list => Object.entries(list || {}).map(([k, v]) => `uniform ${typeof v === 'number' ? 'float' : typeof v === 'string' ? 'vec3' : 'vec' + v.length} ${k};`).join('\n') + '\n';
/** Heat maps: `heat: { ramp, blank, quiet, body, on }` of a style. The style paints a plate as a plain body of the tone `body`; then `on` puts the color of its class (h) under the ink. Without `on` the color multiplies the picture, which is right for ink on light paper. */
const heatBody = q => `#define PLATE ${(q.heat?.body ?? .95).toFixed(3)}\n`, heatOn = q => (q.heat?.on || 'vec3 heatOn(vec3 c, vec3 h, G g, vec2 px){ return c * h; }') + HEAT;
const heatSet = q => ({ uHeat: { value: (q.heat?.ramp || Array(7).fill('#888888')).map(c => new T.Color(c)) }, uBlank: { value: (q.heat?.blank || ['#888888', '#444444']).map(c => new T.Color(c)) }, uQuiet: { value: new T.Color(q.heat?.quiet || '#888888') }, uRimC: { value: [new T.Color(q.css.paper), new T.Color(q.css.ink)] } });
const quad = new T.PlaneGeometry(2, 2);
function pass(frag, uniforms, more) {
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: quadVert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...more });
  const mesh = new T.Mesh(quad, m); mesh.frustumCulled = false; const s = new T.Scene(); s.add(mesh);
  return { m, s, u: uniforms };
}
/** A picture in several techniques is painted in tiles of so many pixels. Each painter gets only the tiles that hold its age: the full screen for each painter takes many times longer. */
const TILE = 32, tileVert = era => `uniform sampler2D tAges; uniform ivec2 uTiles; uniform vec2 uRes; out vec2 vUv;
  void main(){ vec2 at = position.xy * .5 + .5; vUv = at; gl_Position = vec4(position.xy, 0., 1.); if (uTiles.x == 0) return; /* not measured yet: all of the picture */
    ivec2 c = ivec2(gl_InstanceID % uTiles.x, gl_InstanceID / uTiles.x); if ((int(texelFetch(tAges, c, 0).r * 255. + .5) >> ${era} & 1) == 0) { gl_Position = vec4(2., 2., 2., 1.); return; }
    vUv = min((vec2(c) + at) * ${TILE}. / uRes, 1.); gl_Position = vec4(vUv * 2. - 1., 0., 1.); }`;
function tiled(era, frag, uniforms) {
  const g = new T.InstancedBufferGeometry(); g.index = quad.index; for (const k in quad.attributes) g.setAttribute(k, quad.attributes[k]); g.instanceCount = 1;
  const p = pass(frag, { ...uniforms, tAges: { value: null }, uTiles: { value: new T.Vector2() } }, { vertexShader: tileVert(era) }); p.s.children[0].geometry = g; return Object.assign(p, { g });
}
const cam0 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
// Big pixels: each one gets the surface that covers most of it, not the one that happens to lie under its middle. So small parts
// become clean spots and not noise. The background counts less, so that a thin mast stays. uK: fine samples along a side.
const MOST = `precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D t0, t1, t2, t3, tDepth; uniform int uK;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; layout(location=3) out vec4 o3;
void main(){
  ivec2 b = ivec2(gl_FragCoord.xy) * uK; int n = uK * uK, best = 0; vec2 id[9]; vec3 nn[9]; float top = -1.;
  for (int i = 0; i < n; i++) { ivec2 p = b + ivec2(i % uK, i / uK); id[i] = texelFetch(t2, p, 0).rg; nn[i] = texelFetch(t1, p, 0).xyz; }
  #define same(i, j) (id[i] == id[j] && (id[i] == vec2(0.) || dot(nn[i], nn[j]) > .86))
  for (int i = 0; i < n; i++) { float c = 0.; for (int j = 0; j < n; j++) if (same(i, j)) c += 1.; if (id[i] == vec2(0.)) c *= .6; vec2 m = vec2(i % uK, i / uK) - .5 * float(uK - 1); c -= .02 * dot(m, m); if (c > top) { top = c; best = i; } }
  ivec2 q = b + ivec2(best % uK, best / uK); vec4 a0 = vec4(0.), a3 = vec4(0.); vec3 s = vec3(0.); float k = 0.;
  for (int j = 0; j < n; j++) if (same(best, j)) { ivec2 p = b + ivec2(j % uK, j / uK); a0 += texelFetch(t0, p, 0); a3 += texelFetch(t3, p, 0); s += nn[j]; k += 1.; }
  vec4 r0 = texelFetch(t0, q, 0), r1 = texelFetch(t1, q, 0); o0 = vec4(r0.r, a0.gb / k, r0.a); o1 = vec4(s / k, r1.w); o2 = texelFetch(t2, q, 0); o3 = vec4(a3.rgb / k, texelFetch(t3, q, 0).a); gl_FragDepth = texelFetch(tDepth, q, 0).r;
}`;

/** Lines with a pixel width. role: a key of style.roles, or 'guide': a construction line, weaker than everything that has a meaning of its own. Points are in the space of the parent object. */
export class Links extends T.Mesh {
  constructor(paths = [], role = 'ink', opt = {}) {
    super(new T.InstancedBufferGeometry(), null);
    const g = this.geometry; g.index = new T.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3));
    g.boundingBox = new T.Box3(); // lines have no body: they must not count when an object is measured
    this.role = role; this.opt = opt; this.isLinks = true; this.frustumCulled = false; this.layers.set(LAYER.line);
    this.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
      uniforms: { tDepth: { value: null }, uRes: { value: new T.Vector2() }, uDash: { value: new T.Vector2() }, uColor: { value: new T.Color() }, uPulseColor: { value: new T.Color() }, uPulse: { value: new T.Vector4() }, uWidth: { value: 1 }, uAlpha: { value: 1 }, uHidden: { value: 0 }, uPxW: { value: 1 }, uTime: { value: 0 }, uBias: { value: 0 }, uForm: { value: new T.Vector4() }, uCode: { value: [0, 0, 0, 0] }, uExtra: { value: 0 }, uRound: { value: 0 }, uHard: { value: 0 }, uEdgeW: { value: 0 }, uEdgeColor: { value: new T.Color() } } });
    this.set(paths);
  }
  /** paths: array of polylines; a polyline is an array of Vector3 or [x,y,z]. Its `from` is the length at its start, for the dashes. */
  set(paths) {
    const A = [], B = [], D = [], v = p => (p.isVector3 ? [p.x, p.y, p.z] : p);
    for (const path of paths) { let d = path.from || 0; for (let i = 1; i < path.length; i++) { const a = v(path[i - 1]), b = v(path[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); A.push(...a); B.push(...b); D.push(d, d + l); d += l; } }
    const g = this.geometry, put = (n, arr, k) => { const at = g.getAttribute(n); if (at && at.array.length === arr.length) { at.array.set(arr); at.needsUpdate = true; } else g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(arr), k)); };
    if (g.instanceCount !== D.length / 2 && g.getAttribute('aA')) { g.dispose(); }
    put('aA', A, 3); put('aB', B, 3); put('aD', D, 2); g.instanceCount = D.length / 2; this.visible = D.length > 0;
    return this;
  }
}

/** The pace of everything that flows: pulses, waves and messages. One clock for all, so their speeds stay true to each other. */
const FLOW = .25;

export class Engine {
  constructor(canvas, { maxPixels = 7e6, check = false } = {}) {
    this.canvas = canvas; this.maxPixels = maxPixels;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.setPixelRatio(1);
    r.debug.checkShaderErrors = check; // the check waits for the graphics chip at the first use of each shader: only tests do it
    r.debug.onShaderError = (gl, p, vs, fs) => { const l = gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(p); console.error('SHADER ' + l); };
    this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100);
    this.ctl = new OrbitControls(this.cam, canvas);
    Object.assign(this.ctl, { enableDamping: true, dampingFactor: .12, zoomToCursor: true, maxPolarAngle: Math.PI * .495, minPolarAngle: .05 });
    this.ctl.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE };
    this.ctl.touches = { ONE: null, TWO: null }; touch(this, canvas, matchMedia('(prefers-reduced-motion: reduce)').matches); // the controls follow a finger late, and each pinch of theirs also turns the drawing
    this.ctl.addEventListener('change', () => this.touch()); this.steer(false);
    canvas.addEventListener('wheel', e => this.wheel(e), { passive: false, capture: true }); // before the controls see it
    if (!navigator.maxTouchPoints) for (const n of ['gesturestart', 'gesturechange']) canvas.addEventListener(n, e => { e.preventDefault(); if (n === 'gesturechange') this.closer(e.scale / this.pinched, e.offsetX, e.offsetY); this.pinched = e.scale || 1; }); // Safari on a Mac has its own events for a pinch
    this.light = V(-.45, .8, .35).normalize(); this.lamp = this.light.clone(); // light: the direction in use; lamp: the direction that the style asks for
    this.sun = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sun.layers.set(LAYER.cast);
    this.shadow = new T.WebGLRenderTarget(2048, 2048, { depthTexture: new T.DepthTexture(2048, 2048, T.UnsignedIntType) });
    this.shadowMat = new T.ShaderMaterial({ side: T.DoubleSide, glslVersion: T.GLSL3, vertexShader: `void main(){ mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
      m = m * instanceMatrix;
      #endif
      gl_Position = projectionMatrix * viewMatrix * m * vec4(position,1.); }`, fragmentShader: `out vec4 o; void main(){ o = vec4(1.); }` });
    this.gMat = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: gVert, fragmentShader: gFrag, side: T.DoubleSide,
      uniforms: { uId: { value: 0 }, uTone: { value: .5 }, uInst: { value: 0 }, uLift: { value: 0 }, uKind: { value: 0 }, uAccent: { value: 0 }, uPlain: { value: 0 }, uEra: { value: 0 }, uLight: { value: this.light }, uShadowM: { value: new T.Matrix4() }, tShadow: { value: this.shadow.depthTexture }, uShadowTexel: { value: 1 / 2048 }, uShadowBias: { value: 0 } } });
    // Second material for surfaces with imagery: { tex, mode: 'globe' | 'plan', half: [w, d], texels (per world unit), high: { tex, strength, step } }
    this.gMap = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: gVert, fragmentShader: gFrag, side: T.DoubleSide, defines: { MAP: 1 }, uniforms: { ...this.gMat.uniforms, tMap: { value: null }, tNight: { value: null }, uNight: { value: 0 }, tHigh: { value: null }, uMap: { value: new T.Vector4() }, uHigh: { value: new T.Vector2() } } });
    // Third material for signs: models that turn to the reader. userData.spots: a list of SPOTS places [x, y, z, size]; the vertex data aSpot says which one is its own.
    this.gSign = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: gVert, fragmentShader: gFrag, side: T.DoubleSide, defines: { SIGN: 1, SPOTS }, uniforms: { ...this.gMat.uniforms, uLamp: { value: this.lamp }, uPose: { value: new T.Matrix3() }, uSpot: { value: Array.from({ length: SPOTS }, () => new T.Vector4()) } } });
    this.made = new Map(); this.photo = 1; this.time = 0; this.w = this.h = 1; this.hot = []; this.names = [];
    this.u = { t0: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, uPhoto: { value: 1 }, tDepth: { value: null }, tAO: { value: null }, uRes: { value: new T.Vector2() }, uPx: { value: 1 }, uPxW: { value: 1 }, uInvVP: { value: new T.Matrix4() }, uNearFar: { value: new T.Vector2() }, uAnchor: { value: new T.Vector2() }, uLight: { value: this.light }, uView: { value: V() }, uRight: { value: V() }, uUp: { value: V() }, tHot: { value: new T.DataTexture(new Uint8Array(65536), 256, 256, T.RedFormat) }, uLevel: { value: new T.Matrix3() }, uTime: { value: 0 }, uSil: { value: 1 }, uPart: { value: 1 }, uCrease: { value: 1 }, uCreaseCos: { value: .8 }, uJump: { value: 5 }, uAoR: { value: 1 }, uOnly: { value: -1 }, uRim: { value: 0 }, uOpen: { value: 0 } };
    this.uLow = Object.fromEntries(Object.entries(this.u).map(([k, v]) => [k, { value: v.value?.clone && !['uLight', 'uView', 'uRight', 'uUp', 'uInvVP', 'uNearFar', 'uLevel', 'tHot'].includes(k) ? v.value.clone() : v.value }])); // the same scene in big pixels
    this.lay = pass(`precision highp float; uniform sampler2D t; in vec2 vUv; out vec4 o; void main(){ vec4 c = texture(t, vUv); if (c.a < .5) discard; o = c; }`, { t: { value: null } });
    this.ao = pass(LIB + `layout(location=0) out vec4 o; void main(){ o = vec4(occlusion(gl_FragCoord.xy * 2.)); }`, this.u);
    // Average color of a cell, and in alpha how much its pixels differ: that finds lines that are much thinner than a cell.
    this.sift = pass(`precision highp float; uniform sampler2D t; uniform vec2 uCell; in vec2 vUv; out vec4 o; void main(){ vec3 a = vec3(0.), lo = vec3(1.), hi = vec3(0.); for (int i = 0; i < 64; i++) { vec3 c = texture(t, vUv + ((vec2(i % 8, i / 8) + .5) / 8. - .5) * uCell).rgb; a += c / 64.; lo = min(lo, c); hi = max(hi, c); } vec3 d = hi - lo; o = vec4(a, max(d.r, max(d.g, d.b))); }`, { t: { value: null }, uCell: { value: new T.Vector2() } });
    this.most = pass(MOST, { t0: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, tDepth: { value: null }, uK: { value: 2 } }, { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth });
    this.ages = pass(LIB + `layout(location=0) out vec4 o; void main(){ ivec2 b = ivec2(gl_FragCoord.xy) * ${TILE}; int n = 0; for (int i = 0; i < ${TILE * TILE}; i++) { ivec2 p = b + ivec2(i % ${TILE}, i / ${TILE}); if (p.x >= int(uRes.x) || p.y >= int(uRes.y)) continue; n |= 1 << (int(texelFetch(t2, p, 0).b * 255. + .5) & 7); } o = vec4(float(n) / 255.); }`, { t2: { value: null }, uRes: { value: new T.Vector2() } }); // the ages in each tile, as bits
    this.copy = pass(`precision highp float; uniform sampler2D t; in vec2 vUv; out vec4 o; void main(){ o = texture(t, vUv); }`, { t: { value: null } });
  }
  /** The shader passes of a style. They are made once and kept, because it is slow to compile them. */
  passes(s) {
    const made = this.made.get(s); if (made) return made; const e = { sil: 1.6, part: .9, crease: .7, creaseCos: .8, jump: 5, ...s.edge }, u = { ...this.u, ...uniformsOf(s.uniforms), ...heatSet(s) }; let layers = null;
    if (s.ages) { // a picture in several techniques: each generation of technology is painted by the style of its time
      const own = q => { const z = { sil: 1.6, part: .9, crease: .7, creaseCos: .8, jump: 5, ...q.edge }, set = q.pixel ? this.uLow : this.u, v = { ...set }, k = q.pixel ? 1 : 0; Object.assign(v, { uSil: { value: 1 }, uPart: { value: 1 }, uCrease: { value: 1 }, uCreaseCos: { value: z.creaseCos }, uJump: { value: z.jump } }); return { z, v, low: k }; };
      layers = Object.entries(s.ages).map(([era, q]) => { const { z, v, low } = own(q); Object.assign(v, uniformsOf(q.uniforms), heatSet(q)); return { era: +era, z, v, low, pass: tiled(+era, heatBody(q) + LIB + declare(q.uniforms) + q.paint + heatOn(q) + `layout(location=0) out vec4 o; void main(){ vec2 px = gl_FragCoord.xy; ivec2 p = ivec2(px); if ((int(texelFetch(t2, p, 0).b * 255. + .5) & 63) != ${era} || idAt(p) < .5) discard; G g = sampleG(px); E e = ${q.ownEdges ? 'E(0., 0., 0.)' : 'edges(px, g)'}; o = vec4(heat(g, paint(g, e, px), px), 1.); }`, v) }; });
    }
    const dusk = s.night ? { uDusk: s.night.tint, uDuskA: s.night.amount, uLamp: s.night.lamp } : {}, decl = declare(s.uniforms) + declare(dusk); Object.assign(u, uniformsOf(dusk));
    const paint = pass(heatBody(s) + LIB + decl + s.paint + heatOn(s) + `layout(location=0) out vec4 o; void main(){ vec2 px = gl_FragCoord.xy; G g = sampleG(px); E e = ${s.ownEdges ? 'E(0., 0., 0.)' : 'edges(px, g)'}; vec3 c = heat(g, paint(g, e, px), px); ${s.night ? DUSK : ''} o = vec4(c, 1.); }`, u);
    const final = pass(LIB + decl + (s.finish || 'vec3 finish(vec3 c, vec3 glow, vec2 px){ return c; }') + `
      uniform sampler2D tInk; uniform float uGlow; in vec2 vUv; layout(location=0) out vec4 o;
      void main(){ vec3 c = texture(tInk, vUv).rgb, gl = vec3(0.);
        if (uGlow > 0.) { for (int i = 2; i < 7; i++) gl += textureLod(tInk, vUv, float(i)).rgb; gl *= uGlow * .2; }
        o = vec4(finish(c, gl, gl_FragCoord.xy), 1.); }`, { ...u, tInk: { value: null }, uGlow: { value: s.glow || 0 } });
    const all = { edge: e, paint, final, layers }; this.made.set(s, all); return all;
  }
  /** True if the browser compiles beside the page. Else the page stands still at the first use of each program. */
  get parallel() { return !!this.r.getContext().getExtension('KHR_parallel_shader_compile'); }
  warmed(s) { return !!this.made.get(s)?.ready; }
  /** Compile what the first picture in a style needs, while the page goes on. Without this the browser stands still, on some computers for seconds. */
  ready(s) { const p = this.passes(s); return (p.ready ??= this.basics().then(() => this.warm([p.paint, ...(p.layers ? [this.ages, ...p.layers.map(l => l.pass)] : []), p.final]))); }
  /** Compile passes and use each one once, on a single pixel: a graphics driver does the last part of its work at the first use. One at a time, so that the page can move in between. */
  async warm(list) {
    const r = this.r, dot = (this.dot ??= new T.WebGLRenderTarget(1, 1, { depthBuffer: false })); await Promise.all(list.map(q => r.compileAsync(q.s, cam0)));
    for (const q of list) { const was = r.getRenderTarget(); r.setRenderTarget(dot); r.render(q.s, cam0); r.setRenderTarget(was); r.getContext().flush(); await new Promise(f => setTimeout(f)); }
  }
  /** The passes and materials that every drawing uses. The small scene that holds them stays, so that their programs stay too. */
  basics() {
    return (this.common ??= (() => { const all = new T.Scene(); for (const m of [this.gMat, this.gMap, this.shadowMat]) all.add(new T.Mesh(quad, m), new T.InstancedMesh(quad, m, 1)); all.add(new T.Mesh(quad, this.gSign), new Links([[[0, 0, 0], [1, 0, 0]]])); this.kept = all; return Promise.all([this.r.compileAsync(all, cam0), this.warm([this.lay, this.ao, this.sift, this.copy])]); })());
  }
  setStyle(s) {
    const was = this.style?.pol ?? ISO; this.style = s; if (this.root && (s.pol ?? ISO) !== was && Math.abs(this.ctl.getPolarAngle() - was) < .02) this.place(this.ctl.getAzimuthalAngle(), s.pol ?? ISO);
    this.lamp.set(...(s.light || [-.45, .8, .35])).normalize(); this.light.copy(this.lamp); this.gSign.uniforms.uPose.value.copy(axes(Math.PI / 4, s.pol ?? ISO)).transpose(); const { edge, paint, final, layers } = this.passes(s); Object.assign(this, { edge, paint, final, layers });
    this.resize(true); this.touch();
  }
  /** Draw the surfaces of the scene into the buffers. fine: the larger buffers of a style with big pixels. */
  surfaces(to, fine) {
    const r = this.r; this.cam.layers.set(LAYER.solid); r.setRenderTarget(fine || to); r.setClearColor(0, 0); r.clear(); r.render(this.scene, this.cam); if (!fine) return;
    const u = this.most.u; [u.t0.value, u.t1.value, u.t2.value, u.t3.value] = fine.textures; u.tDepth.value = fine.depthTexture; u.uK.value = Math.round(fine.width / to.width); r.setRenderTarget(to); r.clear(); r.render(this.most.s, cam0);
  }
  /** sharp: pixels for each css pixel, for a picture that is saved; without it the screen decides. */
  resize(force, sharp) {
    const c = this.canvas, dpr = sharp || Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr));
    if (!force && w === this.bw && h === this.bh) return;
    if (w !== this.bw || h !== this.bh) this.r.setSize(w, h, false); /* this empties the canvas */ this.bw = w; this.bh = h; this.w = w / dpr; this.h = h / dpr; this.dpr = dpr; // w and h of the engine are css pixels, bw and bh are pixels of the screen
    const s = this.style; let big = s?.pixel; while (big && w * h > this.maxPixels * (big * dpr) ** 2) big++; /* a very large screen gets larger pixels, always whole ones */ let ss = big ? 1 / (big * dpr) : Math.max((s?.ss || 2) / Math.max(1, dpr * .75), s?.ssMin || 0);
    if (!big && w * h * ss * ss > this.maxPixels) ss = Math.sqrt(this.maxPixels / (w * h));
    this.ss = ss; const W = this.W = Math.round(w * ss), H = this.H = Math.round(h * ss), near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter };
    /* Two styles with the same size of picture share their buffers: it is slow to make them. */ const old = this.held || new Map(), held = (this.held = new Map()), hold = (name, w, h, make) => { const key = `${name} ${w} ${h}`, t = old.get(key) || make(); old.delete(key); held.set(key, t); return t; };
    const buffers = (name, W, H) => hold(name, W, H, () => { const t = new T.WebGLRenderTarget(W, H, { count: 4, ...near, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); t.textures[1].type = T.HalfFloatType; return t; }), finer = (name, W, H) => { const k = [3, 2].find(k => W * H * k * k < this.maxPixels * 1.3 && Math.max(W, H) * k <= this.r.capabilities.maxTextureSize); return k ? buffers(name, W * k, H * k) : null; }; // a slow graphics chip does without the finer buffers
    this.gb = buffers('gb', W, H); this.fine = s?.pixel ? finer('fine', W, H) : null;
    this.aoT = hold('ao', W, H, () => new T.WebGLRenderTarget(W >> 1 || 1, H >> 1 || 1, { depthBuffer: false }));
    this.ink = hold('ink', W, H, () => new T.WebGLRenderTarget(W, H, { depthBuffer: false, ...near }));
    this.out = hold(s?.pixel ? 'out-pixel' : 'out', W, H, () => new T.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: s?.pixel ? T.NearestFilter : T.LinearFilter }));
    this.gbLow = this.fineLow = this.inkLow = null; const k = Object.values(s?.ages || {}).find(q => q.pixel)?.pixel; if (k) {
      const lw = Math.round(w / k / dpr), lh = Math.round(h / k / dpr); this.gbLow = buffers('low', lw, lh); this.fineLow = finer('fine-low', lw, lh); this.inkLow = hold('ink-low', lw, lh, () => new T.WebGLRenderTarget(lw, lh, { depthBuffer: false, ...near })); }
    for (const t of old.values()) t.dispose();
    this.fit(); this.touch();
  }
  /** content: { root, view:{target,height,az,pol}, radius } */
  setContent(content) {
    if (this.root) { this.scene.remove(this.root); this.root.traverse(o => { o.geometry?.dispose(); if (o.isLinks) o.material.dispose(); const m = o.userData.map; for (const t of [m?.tex, m?.night, m?.high?.tex]) t?.dispose(); }); }
    this.u.uOnly.value = -1; this.u.uRim.value = this.u.uOpen.value = 0; this.anim = null; this.content = content; this.light.copy(this.lamp); this.root = content.root; this.scene.add(content.root); this.index(); this.steer(!!content.globe); this.home(true);
  }
  /** (Re)assign ids after meshes were added or removed. */
  index() {
    let id = 0; this.names = [];
    this.root.traverse(o => {
      if (o.isLinks || !o.isMesh) return;
      const d = o.userData, span = d.idSpan || (o.isInstancedMesh && d.eachId ? o.count : 1);
      d.id = id; this.names.push([id, id + span, o]); id += span; o.material = d.map ? this.gMap : d.spots ? this.gSign : this.gMat; o.layers.set(LAYER.solid); if (d.cast !== false) o.layers.enable(LAYER.cast);
      let era = 0; for (let q = o; q && !era; q = q.parent) era = q.userData.era || 0; // the generation of a part can sit on any parent
      o.onBeforeRender = (_r, _s, _c, _g, m) => { const u = m.uniforms; if (!u?.uId) return; u.uId.value = d.id; u.uTone.value = d.tone ?? .5; u.uKind.value = d.kind ?? 0; u.uAccent.value = d.accent ?? 0; u.uInst.value = d.eachId ? 1 : 0; u.uLift.value = d.lift || 0; u.uPlain.value = d.plain ? 1 : 0; u.uEra.value = era; if (d.spots) u.uSpot.value = d.spots; if (d.map && u.tMap) { const k = this.pickMap(d.map), dusk = this.content.sun && d.map.night; u.tMap.value = k; u.uNight.value = dusk ? 1 : 0; u.tNight.value = dusk || k; u.uMap.value.set(d.map.mode === 'globe' ? 1 : 2, d.map.half?.[0] || 1, d.map.half?.[1] || 1, Math.max(0, Math.log2((k.image?.width || 1) / (d.map.mode === 'globe' ? 2 * Math.PI : 2 * d.map.half[0]) / this.pxBuf))); const hi = d.map.high; u.tHigh.value = hi?.tex || k; u.uHigh.value.set(hi ? hi.strength : 0, hi?.step || 0); } m.uniformsNeedUpdate = true; };
    });
    this.touch();
  }
  home(now) {
    this.hand = false;
    const v = { az: Math.PI / 4, pol: this.style?.pol ?? ISO, target: [0, 0, 0], height: 10, ...this.content.view, ...(this.flat && !this.globe && this.above()) };
    this.view = { ...v, target: V(...v.target) }; this.radius = this.content.radius || v.height * 1.5; this.ctl.target.copy(this.view.target); this.cam.zoom = v.zoom || 1; this.place(v.az, v.pol); this.fit(); this.ctl.update(); this.touch();
  }
  /** The view straight from above, with the sides of the drawing parallel to the screen: { az, pol, target, height, aspect, plan: [width, depth] }. */
  above() {
    const b = new T.Box3(), one = new T.Box3(); this.root.updateMatrixWorld(true); this.root.traverseVisible(o => { if (o.isMesh && !o.isLinks && !b.containsBox(one.setFromObject(o))) b.union(one); }); if (b.isEmpty()) return {};
    const s = b.getSize(V(0, 0, 0)), w = s.x * 1.06 + .4, d = s.z * 1.06 + .4; return { az: d > 2.5 * w ? Math.PI / 2 : 0 /* a long row runs from left to right */, pol: TOP, target: b.getCenter(V(0, 0, 0)).toArray(), height: d, aspect: w / d, zoom: 1, plan: [w, d] };
  }
  /** From above a turned drawing needs another width and height. */
  frame() { const p = this.flat && this.view?.plan; if (!p) return; const az = this.looks()[0], c = Math.abs(Math.cos(az)), s = Math.abs(Math.sin(az)), h = p[1] * c + p[0] * s, w = p[0] * c + p[1] * s; if (Math.abs(h - this.view.height) < 1e-3) return; Object.assign(this.view, { height: h, aspect: w / h }); this.steady(() => this.fit()); }
  /** A globe turns under the pointer around its own middle. Any other drawing moves with the pointer and turns with the right button. */
  steer(globe) { const c = this.ctl; this.globe = globe; Object.assign(c, { enablePan: !globe, zoomToCursor: !globe, maxPolarAngle: globe ? Math.PI - .05 : Math.PI * .495, minZoom: globe ? .4 : 0, maxZoom: globe ? 60 : Infinity, rotateSpeed: 1 }); c.mouseButtons.LEFT = globe ? T.MOUSE.ROTATE : T.MOUSE.PAN; }
  /** Css pixels of one unit of the world. */
  scale() { const c = this.cam; return this.h * c.zoom / (c.top - c.bottom); }
  /** The angles of the view now. The controls know them only after the next frame, and one frame can have many events. */
  looks() { const { theta, phi } = new T.Spherical().setFromVector3(this.cam.position.clone().sub(this.ctl.target)); return [theta, phi]; }
  /** Turn by angles, as far as the controls allow. A flight goes on to its end, because a page may wait for it. */
  tilt(az, pol) { if (this.anim?.flight) return; const c = this.ctl, [a, p] = this.looks(); this.anim = null; this.place(a + az, Math.min(c.maxPolarAngle, Math.max(c.minPolarAngle, p + pol))); }
  /** Arrow keys: a small step to the 'left', 'right', 'up' or 'down'. */
  nudge(way) { const k = this.globe ? 60 / this.scale() : .12, v = way === 'up' || way === 'left' ? -k : k; if (/up|down/.test(way)) this.tilt(0, v); else this.tilt(v, 0); }
  /** Come closer by a factor. On a globe the place under the point x, y of the stage stays there. */
  closer(f, x, y) {
    if (this.anim?.flight) return; const c = this.cam, m = this.project(this.ctl.target), was = this.scale(); c.zoom = Math.min(this.ctl.maxZoom, Math.max(this.ctl.minZoom, c.zoom * f)); this.anim = null; this.touch(); if (!this.globe || x == null) return;
    const [az, pol] = this.looks(), to = hold((x - m.x) / was, (m.y - y) / was, was / this.scale(), az, pol); if (to) this.tilt(to[0], to[1]);
  }
  /** Move the view over the drawing by css pixels, to the right and down. */
  slip(dx, dy) { if (this.anim?.flight) return; const k = 1 / this.scale(), m = this.cam.matrixWorld.elements, v = V(m[0], m[1], m[2]).multiplyScalar(dx * k).add(V(m[4], m[5], m[6]).multiplyScalar(-dy * k)); this.anim = null; this.ctl.target.add(v); this.cam.position.add(v); this.touch(); }
  /** The same for a finger. The drawing cannot get lost: the view stays near it. */
  carry(dx, dy) { this.slip(dx, dy); if (!this.view || this.anim?.flight) return; const t = this.ctl.target, off = t.clone().sub(this.view.target), far = off.length() / this.radius; if (far > 1) { off.multiplyScalar(1 - 1 / far); t.sub(off); this.cam.position.sub(off); } }
  /** The place of the ground under x, y of the stage, or of the plane that faces the reader when the ground is seen from the side. */
  ground({ x, y }) { const c = this.cam; c.updateMatrixWorld(); const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), c); const flat = Math.abs(ray.ray.direction.y) > .25, n = flat ? V(0, 1, 0) : ray.ray.direction.clone(); return ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, flat ? this.view.target : this.ctl.target), V(0, 0, 0)); }
  /** Two fingers: come closer by f, turn and lean by angles. The place under `from` goes to `to`, in css pixels. */
  pinch(f, turn, from, to, lean = 0) {
    if (this.anim?.flight) return; const at = this.ground(from), c = this.cam; c.zoom = Math.min(this.ctl.maxZoom, Math.max(this.ctl.minZoom, .2, c.zoom * f)); if (turn || lean) { this.tilt(turn, lean); c.lookAt(this.ctl.target); } c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.anim = null; const p = at && this.project(at); this.carry(p ? p.x - to.x : from.x - to.x, p ? p.y - to.y : from.y - to.y);
  }
  /** Do something that changes the free room. A drawing that the visitor moved by hand stays where it is on the screen. */
  steady(change) {
    if (!this.hand || this.globe) return change(); const c = this.cam, put = () => { c.updateProjectionMatrix(); c.updateMatrixWorld(); }; put(); const was = this.scale(), p = this.project(this.ctl.target); change(); c.zoom *= was / this.scale(); put(); const q = this.project(this.ctl.target); this.slip(q.x - p.x, q.y - p.y);
  }
  /** The wheel and the trackpad. Two fingers that slide turn a globe and move a drawing with `slides`; sideways they turn any other drawing. A pinch or a mouse wheel comes closer. */
  wheel(e) {
    if (e.timeStamp - (this.rolled ?? -1e9) > 200) this.from = source(e); this.rolled = e.timeStamp; const from = e.deltaMode ? 'mouse' : e.ctrlKey || e.metaKey ? 'pinch' : this.from === 'pinch' ? source(e) : this.from, [dx, dy] = step(e), slide = from === 'pad' || (e.shiftKey && from !== 'pinch'), side = Math.abs(dx) > Math.abs(dy) || e.shiftKey;
    const moves = slide && this.content?.slides; if (!this.globe && !moves && !(slide && side)) return; e.preventDefault(); e.stopImmediatePropagation();
    if (!this.rolling) this.ctl.dispatchEvent({ type: 'start' }); clearTimeout(this.rolling); this.rolling = setTimeout(() => { this.rolling = 0; this.ctl.dispatchEvent({ type: 'end', wheel: true }); }, 180);
    if (moves) this.slip(...(e.shiftKey && !dx ? [dy, 0] : [dx, dy])); else if (!this.globe) this.tilt((dx || dy) * .005, 0); else if (!slide) this.closer(nearer(dy, from), e.offsetX, e.offsetY); else { const k = 1 / this.scale(); if (e.shiftKey) this.tilt((dx || dy) * k, 0); else this.tilt(dx * k, dy * k); }
  }
  place(az, pol) { const d = this.radius * 3, s = Math.sin(pol); this.cam.position.set(Math.sin(az) * s, Math.cos(pol), Math.cos(az) * s).multiplyScalar(d).add(this.ctl.target); this.cam.near = d - this.radius * 2.6; this.cam.far = d + this.radius * 2.6; this.touch(); }
  /** Turn the view to an azimuth, animated. */
  turn(delta) { if (this.anim?.flight) return; const from = this.ctl.getAzimuthalAngle(), az = this.view.az, to = this.globe ? from + delta / 2 : Math.round((from + delta - az) / (Math.PI / 2)) * (Math.PI / 2) + az, pol = this.ctl.getPolarAngle(), end = this.globe ? pol : this.flat ? TOP : this.style?.pol ?? ISO, t0 = performance.now(); this.anim = t => { const k = Math.min(1, (t - t0) / 420), e = 1 - (1 - k) ** 3; this.place(from + (to - from) * e, pol + (end - pol) * e); return k < 1; }; this.touch(); }
  /** Move the view: any of { az, pol, zoom, target } in ms. Resolves when it has arrived. */
  fly({ az, pol, zoom, target }, ms = 900) {
    const a0 = this.ctl.getAzimuthalAngle(), p0 = this.ctl.getPolarAngle(), z0 = this.cam.zoom, t0 = this.ctl.target.clone(), t1 = target || t0, turn = az == null ? 0 : Math.atan2(Math.sin(az - a0), Math.cos(az - a0)), at = performance.now();
    return new Promise(done => { this.anim = t => { const k = ms ? Math.min(1, (t - at) / ms) : 1, e = k * k * (3 - 2 * k); this.ctl.target.lerpVectors(t0, t1, e); if (zoom) this.cam.zoom = z0 * (zoom / z0) ** e; this.place(a0 + turn * e, p0 + ((pol ?? p0) - p0) * e); if (k >= 1) done(); return k < 1; }; this.anim.flight = true; this.touch(); });
  }
  /** Move the view over the drawing by css pixels, in ms. */
  pan(dx, dy, ms) { return this.fly({ target: this.over(dx, dy) }, ms); }
  /** The target of a view that stands css pixels to the right and down of this one. */
  over(dx, dy) { const k = 1 / this.scale(), m = this.cam.matrixWorld.elements; return this.ctl.target.clone().add(V(m[0], m[1], m[2]).multiplyScalar(dx * k)).add(V(m[4], m[5], m[6]).multiplyScalar(-dy * k)); }
  /** Bring the chosen things (`wish`) to the middle when a part of them is outside the free part of the picture. */
  reveal(ms) {
    const box = new T.Box3(), [r, b, t] = this.inset || [0, 0, 0]; for (const o of [this.wish || []].flat()) box.expandByObject(o); this.wish = null; if (this.globe || box.isEmpty()) return;
    const { min: a, max: z } = box, { dx, dy } = toward([0, 1, 2, 3, 4, 5, 6, 7].map(i => this.project(V(i & 1 ? z.x : a.x, i & 2 ? z.y : a.y, i & 4 ? z.z : a.z))), { l: 0, t, r: this.w - r, b: this.h - b }); if (dx || dy) return this.pan(dx, dy, ms);
  }
  /** World units per css pixel at which a drawing of this size fits into the free space. */
  need({ height, aspect = 1.35 }) { const { w, h, inset: [r, b, t, gap = 0] = [0, 0, 0] } = this; return Math.max(height / (h - b - t), height * aspect / (w - r - gap)); }
  /** Fit the view. inset: css pixels [right, bottom, top] that text or a panel covers, and a margin; the picture stands in the middle of the rest, with half the margin on each side. */
  fit() {
    if (!this.view) return; const { w, h, inset: [r, b, t] = [0, 0, 0] } = this, hh = this.need(this.view) * h / 2; Object.assign(this.cam, { top: hh, bottom: -hh, left: -hh * w / h, right: hh * w / h });
    if (r || b || t) this.cam.setViewOffset(w, h, r / 2, (b - t) / 2, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
  }
  touch() { this.dirty = true; }
  /** Styles shade a face by its height axis. A sign leans with the camera, so this turn sets its normals upright again. */
  level() { const [az, pol] = this.looks(); return axes(az, this.style.pol ?? ISO).multiply(axes(az, pol).transpose()); }
  render(dt = 0) {
    if (!this.root || !this.style) return; const r = this.r, u = this.u, c = this.cam;
    this.time += dt * FLOW; if (this.anim && !this.anim(performance.now())) this.anim = null; if (this.globe) this.ctl.rotateSpeed = this.canvas.clientHeight / (2 * Math.PI * this.scale()); // the ground follows the pointer
    this.ctl.update(); c.updateMatrixWorld(); c.updateProjectionMatrix(); this.scene.updateMatrixWorld();
    const pxW = this.H * c.zoom / (c.top - c.bottom), px = this.ss * this.dpr; // buffer pixels per world unit, per css pixel
    this.pxW = pxW / px; this.pxBuf = pxW;
    if (this.dirty) {
      this.dirty = false; if (this.content.sun) this.light.copy(this.content.sun()); /* the real sun, for a globe */ const R = this.radius, L = this.light, tgt = this.view.target;
      Object.assign(this.sun, { left: -R, right: R, top: R, bottom: -R, near: 0, far: R * 6 }); this.sun.position.copy(L).multiplyScalar(R * 3).add(tgt); this.sun.up.set(0, 1, .01); this.sun.lookAt(tgt); this.sun.updateMatrixWorld(); this.sun.updateProjectionMatrix();
      this.gMat.uniforms.uShadowM.value.multiplyMatrices(this.sun.projectionMatrix, this.sun.matrixWorldInverse); this.gMat.uniforms.uShadowBias.value = R / 700;
      this.scene.overrideMaterial = this.shadowMat; r.setRenderTarget(this.shadow); r.clear(); r.render(this.scene, this.sun); this.scene.overrideMaterial = null;
      this.surfaces(this.gb, this.fine);
      [u.t0.value, u.t1.value, u.t2.value, u.t3.value] = this.gb.textures; u.uPhoto.value = this.photo; u.tDepth.value = this.gb.depthTexture; u.uRes.value.set(this.W, this.H); u.uPx.value = px; u.uPxW.value = pxW;
      u.uInvVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).invert(); u.uNearFar.value.set(c.near, c.far);
      const o = V(0, 0, 0).project(c); u.uAnchor.value.set((o.x * .5 + .5) * this.W, (o.y * .5 + .5) * this.H);
      const m = c.matrixWorld.elements; u.uRight.value.set(m[0], m[1], m[2]); u.uUp.value.set(m[4], m[5], m[6]); u.uView.value.set(m[8], m[9], m[10]);
      const e = this.edge; u.uSil.value = e.sil * px; u.uPart.value = e.part * px; u.uCrease.value = e.crease * px; u.uCreaseCos.value = e.creaseCos; u.uJump.value = e.jump; u.uLevel.value.copy(this.level());
      u.tAO.value = null; u.uAoR.value = (this.style.aoRadius || .06) * this.view.height;
      if (this.style.ao) { r.setRenderTarget(this.aoT); r.render(this.ao.s, cam0); } else { r.setRenderTarget(this.aoT); r.setClearColor(0xffffff, 1); r.clear(); }
      u.tAO.value = this.aoT.texture; r.setRenderTarget(this.ink); r.render(this.paint.s, cam0); if (this.layers) this.paintAges(px);
    }
    u.uTime.value = this.time; r.setRenderTarget(this.out); this.copy.u.t.value = this.ink.texture; r.render(this.copy.s, cam0);
    let letters = false; const lines = o => { if (!o.isLinks) return; const own = this.style.pixel && o.role === 'letter', px = own ? this.dpr : this.ss * this.dpr, pxW = this.bh * c.zoom / (c.top - c.bottom) * (own ? 1 : this.H / this.bh); /* letters in big pixels cannot be read */ if (own) letters = true; o.layers.set(own ? LAYER.letter : LAYER.line); const s = { color: '#888', width: 1, alpha: 1, dash: [0, 0], hidden: 0, ...(this.style.roles[o.role] || (o.role === 'guide' ? { ...this.style.roles.assembly, width: 1, dash: [1.5, 5], alpha: .55, hidden: 0 } : this.style.roles.ink)), ...o.opt }, q = o.material.uniforms, p = s.pulse || [0, 0, 0]; q.tDepth.value = this.gb.depthTexture; q.uRes.value.set(own ? this.bw : this.W, own ? this.bh : this.H); q.uDash.value.set(s.dash[0] * px, s.dash[1] * px); q.uColor.value.set(s.color); q.uPulseColor.value.set(s.pulseColor || s.color); const few = Math.min(1, Math.max(.5, Math.min(this.w, this.h) / 700)); /* a small picture has short lines */ q.uPulse.value.set(p[0] * px * few, p[1] * px * few, p[2] * px * few, p[3] || 0); const w = s.wave, f = w ? [w.carrier ? 7 : 6, w.cell, w.stroke || 1.4, w.speed] : s.form || [0, 0, 0, 0], k = s.code; q.uForm.value.set(f[0], f[1] * px * few, f[2] * px * few, (k ? k.speed : f[3] || 0) * px * few); q.uCode.value = k ? [k.bits[0] >>> 0, k.bits[1] >>> 0, k.n, Math.max(1, Math.round(k.cell * px * few))] : w ? w.bits : [0, 0, 0, 0]; const wide = s.width > 2 ? Math.max(2, s.width * few) : s.width; q.uExtra.value = k ? wide * px : 0; q.uRound.value = s.round ? 1 : 0; q.uHard.value = this.style.pixel && !own ? 1 : 0; q.uEdgeW.value = (w || s.form || s.width < 4 || (this.style.pixel && wide - 2 * s.edgeWidth < 1) ? 0 : s.edgeWidth || 0) * px; if (s.edge) q.uEdgeColor.value.set(s.edge); q.uWidth.value = Math.max(1, wide * px); q.uAlpha.value = this.style.pixel && s.alpha >= .4 ? Math.max(s.alpha, .6) : s.alpha; /* a pixel has a line or not: keep the weak lines that carry a meaning */ q.uHidden.value = s.hidden; q.uPxW.value = pxW; q.uTime.value = this.time; q.uBias.value = this.radius * .0012 / (c.far - c.near); }; this.root.traverseVisible(lines);
    c.layers.set(LAYER.line); r.render(this.scene, c); c.layers.set(LAYER.solid);
    r.setRenderTarget(null); this.final.u.tInk.value = this.out.texture; r.render(this.final.s, cam0); if (letters) { c.layers.set(LAYER.letter); r.render(this.scene, c); c.layers.set(LAYER.solid); }
  }
  /** Paint each generation over the base picture. The big-pixel style gets its own small picture of the scene. */
  paintAges(px) {
    const r = this.r, u = this.u, c = this.cam, L = this.uLow, low = this.gbLow;
    if (low) {
      this.surfaces(low, this.fineLow); [L.t0.value, L.t1.value, L.t2.value, L.t3.value] = low.textures; L.tDepth.value = low.depthTexture; L.tAO.value = this.aoT.texture; L.uRes.value.set(low.width, low.height);
      const k = low.height / this.H; Object.assign(L.uPx, { value: 1 / (this.h / low.height) }); L.uPxW.value = u.uPxW.value * k; L.uAnchor.value.copy(u.uAnchor.value).multiplyScalar(k); for (const n of ['uPhoto', 'uAoR']) L[n].value = u[n].value; r.setRenderTarget(this.inkLow); r.setClearColor(0, 0); r.clear();
    }
    const tiles = (from, name) => { const w = Math.ceil(from.width / TILE), h = Math.ceil(from.height / TILE); let t = this[name]; if (!t) t = this[name] = new T.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); t.setSize(w, h); this.ages.u.t2.value = from.textures[2]; this.ages.u.uRes.value.set(from.width, from.height); r.setRenderTarget(t); r.render(this.ages.s, cam0); return t; }, fine = tiles(this.gb, 'tiles'), big = low && tiles(low, 'tilesLow');
    for (const l of this.layers) { const p = l.low ? L.uPx.value : px, v = l.v, t = l.low ? big : fine; l.pass.u.tAges.value = t.texture; l.pass.u.uTiles.value.set(t.width, t.height); l.pass.g.instanceCount = t.width * t.height; v.uSil.value = l.z.sil * p; v.uPart.value = l.z.part * p; v.uCrease.value = l.z.crease * p; r.setRenderTarget(l.low ? this.inkLow : this.ink); r.render(l.pass.s, cam0); }
    if (low) { this.lay.u.t.value = this.inkLow.texture; r.setRenderTarget(this.ink); r.render(this.lay.s, cam0); }
  }
  /** World position to css pixels of the canvas. */
  project(v) { const p = v.clone().project(this.cam); return { x: (p.x * .5 + .5) * this.w, y: (.5 - p.y * .5) * this.h, z: p.z }; }
  /** The point in the world at a css pixel and the depth that project() gives. */
  unproject(x, y, z) { return V(x / this.w * 2 - 1, 1 - y / this.h * 2, z).unproject(this.cam); }
  /** Id ranges of all meshes of an object. { mesh, at, n } is a part of a mesh: n ids from `at` on. An object with userData.stands, a list of such parts, stands for them. */
  idsOf(o) {
    const some = ({ mesh, at, n }) => { const b = this.names.find(x => x[2] === mesh); for (let q = mesh; q; q = q.parent) if (!q.visible) return []; return b ? [[b[0] + at, b[0] + at + n, mesh]] : []; }; if (o.mesh) return some(o);
    const mine = new Set(), more = []; o.traverseVisible(m => { if (m.isMesh && !m.isLinks) mine.add(m); if (m.userData.stands) more.push(...m.userData.stands.flatMap(some)); }); return [...this.names.filter(n => mine.has(n[2])), ...more];
  }
  /** The present picture in cells of a few css pixels: how much ink each has, lines included, and which object is there. calm: ids whose even surface counts as paper. Call it after render(). */
  inkMap(cell, calm, word) {
    const r = this.r, cols = Math.ceil(this.w / cell), rows = Math.ceil(this.h / cell), n = cols * rows * 4;
    if (this.few?.width !== cols || this.few.height !== rows) { this.few?.dispose(); this.few = new T.WebGLRenderTarget(cols, rows, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); }
    const read = (tex, by) => { const b = new Uint8Array(n), up = new Uint8Array(n); by.u.t.value = tex; by.u.uCell?.value.set(1 / cols, 1 / rows); r.setRenderTarget(this.few); r.render(by.s, cam0); r.readRenderTargetPixels(this.few, 0, 0, cols, rows, b); r.setRenderTarget(null); for (let y = 0; y < rows; y++) up.set(b.subarray(y * cols * 4, (y + 1) * cols * 4), (rows - 1 - y) * cols * 4); return up; };
    const rgb = read(this.out.texture, this.sift), raw = read(this.gb.textures[2], this.copy), id = new Uint16Array(cols * rows), many = new Map(); for (let i = 0; i < id.length; i++) id[i] = raw[i * 4] * 256 + raw[i * 4 + 1];
    // The page color is the most common color along the border of the picture.
    const add = i => { const k = (rgb[i * 4] >> 2) << 12 | (rgb[i * 4 + 1] >> 2) << 6 | rgb[i * 4 + 2] >> 2, m = many.get(k) || { n: 0, i }; m.n++; many.set(k, m); }; for (let x = 0; x < cols; x++) { add(x); add((rows - 1) * cols + x); } for (let y = 0; y < rows; y++) { add(y * cols); add(y * cols + cols - 1); }
    const { i } = [...many.values()].reduce((a, b) => (b.n > a.n ? b : a)); return inkMap({ cols, rows, cell, rgb, id, calm, word, busy: k => rgb[k * 4 + 3], paper: rgb.slice(i * 4, i * 4 + 3) });
  }
  /** The mesh under a css pixel, or null. */
  pick(x, y) {
    const X = Math.floor(x * this.dpr * this.ss), Y = this.H - 1 - Math.floor(y * this.dpr * this.ss); if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) return null;
    const b = new Uint8Array(4); this.r.readRenderTargetPixels(this.gb, X, Y, 1, 1, b, undefined, 2); const id = b[0] * 256 + b[1] - 1; if (id < 0) return null;
    const hit = this.names.find(([a, z]) => id >= a && id < z); return hit ? { mesh: hit[2], index: id - hit[0], id } : null;
  }
  /** All things within r css pixels of a point, the closest first: small signs need no exact aim. */
  around(x, y, r) {
    const k = this.dpr * this.ss, n = Math.ceil(r * k), cx = Math.floor(x * k), cy = this.H - 1 - Math.floor(y * k), x0 = Math.max(0, cx - n), y0 = Math.max(0, cy - n), w = Math.min(this.W, cx + n + 1) - x0, h = Math.min(this.H, cy + n + 1) - y0; if (w < 1 || h < 1) return [];
    const b = new Uint8Array(w * h * 4), far = new Map(); this.r.readRenderTargetPixels(this.gb, x0, y0, w, h, b, undefined, 2);
    for (let i = 0; i < w * h; i++) { const id = b[i * 4] * 256 + b[i * 4 + 1] - 1; if (id < 0) continue; const d = Math.hypot(x0 + i % w - cx, y0 + Math.floor(i / w) - cy); if (d <= n && d < (far.get(id) ?? Infinity)) far.set(id, d); }
    return [...far].sort((p, q) => p[1] - q[1]).map(([id]) => { const hit = this.names.find(([a, z]) => id >= a && id < z); return hit && { mesh: hit[2], index: id - hit[0], id }; }).filter(Boolean);
  }
  /** Imagery can have a day and a night version. With a real sun both show, each on its own side; without it a dark style takes the night. */
  pickMap(m) { return (!this.content.sun && this.style?.scheme === 'dark' && this.style.map !== 'day' && m.night) || m.tex; }
  /** Highlight an object, a list of objects, or null: styles read this through hot(g). */
  highlight(o) { this.glow([o || []].flat().flatMap(x => this.idsOf(x)).map(([a, z]) => [a + 1, z + 1])); }
  /** The same for ranges of numbers [first, last + 1], such as one country of a map. */
  glow(s) {
    if (String(s) === String(this.hot)) return;
    const t = this.u.tHot.value, d = t.image.data; for (const [a, z] of this.hot) d.fill(0, a, z); for (const [a, z] of s) d.fill(255, a, z); for (const [a, z, m] of this.names) if (m.userData.swells) d.fill(0, a + 1, z + 1); /* these get wider and keep their color */ t.needsUpdate = true; this.hot = s; this.touch();
  }
}
