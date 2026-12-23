import { TONES } from "./colour";
import { FACE_V, FRONT_Z, LIP_V, PROFILE_H, PROFILE_W, ROWS, SWELLS } from "./wave";

export const MAX_RIPPLES = 8;
export const MAX_POPS = 6;
/** Texels per row in a shape texture; each key uses two. */
export const SHAPE_TEX_W = 128;
/** Size and colour of a key share one number: no key is larger than this. */
export const TONE_STEP = 4;

const f = (n: number) => n.toFixed(4);

const SWELL_GLSL = SWELLS.map(
  ([du, dv, w, a]) =>
    `p = ${f(du)} * u + ${f(dv)} * v + ${f(w)} * uTime; h += ${f(a)} * vec3(sin(p), ${f(du)} * cos(p), ${f(dv)} * cos(p));`,
).join("\n  ");

/** Sky gradient plus sun, in display space. Fog dissolves into exactly this. */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uSkyTop;
uniform vec3 uSkyLow;
uniform vec3 uSunColor;
uniform vec4 uSun; // screen x, screen y, radius, strength
uniform vec2 uResolution;
vec3 skyAt(vec2 px) {
  vec2 uv = px / uResolution;
  vec3 c = mix(uSkyLow, uSkyTop, smoothstep(0.38, 1.05, uv.y));
  vec2 d = (uv - uSun.xy) * vec2(uResolution.x / uResolution.y, 1.0);
  float g = exp(-dot(d, d) / (uSun.z * uSun.z));
  return mix(c, uSunColor, clamp(g * uSun.w, 0.0, 1.0));
}`;

/** Everything that decides where a key sits. Shared by colour and shadow passes. */
export const SEAT_GLSL = /* glsl */ `
precision highp sampler2D;
uniform float uTime, uCols, uFlyerRows, uCurl, uPeel, uPeelWidth, uAmp, uFlow, uCalm, uMirror;
uniform sampler2D uProfile;
uniform vec4 uRipples[${MAX_RIPPLES}]; // u, v, start, strength
uniform vec2 uPops[${MAX_POPS}];       // instance id, start
uniform vec4 uPointer;                 // u, v, strength, -
uniform vec2 uHot; // instance ids of the two lit keys
uniform float uHotLift;
uniform sampler2D uFromA, uFromB, uToA, uToB;
uniform float uFromN, uToN, uFromBend, uToBend, uMix;
uniform mat4 uFromM, uToM;
attribute vec4 aRand;

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; return fract(p * (p + p)); }
float curlAt(float u) {
  float t = clamp((u - (uPeel - uPeelWidth)) / (2.0 * uPeelWidth), 0.0, 1.0);
  return clamp(uCurl * t * t * (3.0 - 2.0 * t) * (1.0 + 0.035 * sin(u * 0.31 + uTime * 0.6)), 0.0, 1.0);
}
vec3 profileAt(float v, float a) {
  vec2 q = vec2(clamp(v * 4.0, 0.0, ${f(PROFILE_W - 1.001)}), min(a * ${f(PROFILE_H - 1)}, ${f(PROFILE_H - 1.001)}));
  ivec2 i = ivec2(q); vec2 k = q - vec2(i);
  vec3 a0 = mix(texelFetch(uProfile, i, 0).xyz, texelFetch(uProfile, i + ivec2(1, 0), 0).xyz, k.x);
  vec3 a1 = mix(texelFetch(uProfile, i + ivec2(0, 1), 0).xyz, texelFetch(uProfile, i + ivec2(1, 1), 0).xyz, k.x);
  return mix(a0, a1, k.y);
}
vec3 swell(float u, float v) {
  vec3 h = vec3(0.0); float p;
  ${SWELL_GLSL}
  return h;
}

struct Key { vec3 p; mat3 r; float s; };
struct Sea { float a, v, h, ripple, press; };

Key seaSeat(float u, float row, out Sea sea) {
  float v = mod(row + uFlow, ${f(ROWS)});
  float along = u * uMirror;
  float a = curlAt(along);
  float bend = (1.3 * sin(along * 0.16) + 0.6 * sin(along * 0.37 + 1.7)) * a;
  vec3 pr = profileAt(v + bend, a);
  float s = sin(pr.z), c = cos(pr.z);
  vec3 n = vec3(0.0, c, s), tu = vec3(1.0, 0.0, 0.0), tv = vec3(0.0, s, -c);

  vec3 sw = swell(u, v) * uAmp;
  float ripple = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age > 5.0) continue;
    vec2 d = vec2(u, v) - r.xy;
    float dist = length(d) + 1e-3;
    float ring = dist - age * 13.0;
    float env = r.w * exp(-ring * ring * 0.09) * exp(-age * 0.75) / (1.0 + dist * 0.03);
    float wave = cos(ring * 0.85);
    sw.x += env * wave;
    float slope = env * (-0.85 * sin(ring * 0.85) - 0.18 * ring * wave);
    sw.yz += slope * d / dist;
    ripple += env * max(0.0, wave);
  }
  vec2 pd = vec2(u, v) - uPointer.xy;
  float press = uPointer.z * exp(-dot(pd, pd) * 0.55);
  sw.x -= press * 0.42;
  sw.x += (aRand.x - 0.5) * 0.07;

  Key k;
  k.p = vec3(u, pr.x, ${f(FRONT_Z)} - (pr.y - bend)) + n * sw.x;
  vec3 n2 = normalize(n - tu * sw.y - tv * sw.z);
  vec3 r2 = normalize(tu + n * sw.y);
  k.r = mat3(r2, n2, cross(r2, n2));
  k.s = smoothstep(0.0, 1.5, v) * smoothstep(${f(ROWS)}, ${f(ROWS - 2)}, v);
  sea = Sea(a, v, sw.x, ripple, press);
  return k;
}

mat3 quatMat(vec4 q) {
  vec3 a = q.xyz * 2.0; vec3 xx = q.xxx * a, yy = q.yyz * a.yzz, w = q.www * a;
  return mat3(1.0 - yy.x - yy.z, xx.y + w.z, xx.z - w.y,
              xx.y - w.z, 1.0 - xx.x - yy.z, yy.y + w.x,
              xx.z + w.y, yy.y - w.x, 1.0 - xx.x - yy.x);
}
Key shapeSeat(sampler2D ta, sampler2D tb, float bend, mat4 m, int i, out float tone) {
  ivec2 at = ivec2((i * 2) % ${SHAPE_TEX_W}, (i * 2) / ${SHAPE_TEX_W});
  vec4 a = texelFetch(ta, at, 0), qa = texelFetch(ta, at + ivec2(1, 0), 0);
  if (bend > 0.001) {
    vec4 b = texelFetch(tb, at, 0), qb = texelFetch(tb, at + ivec2(1, 0), 0);
    a.xyz = mix(a.xyz, b.xyz, bend);
    qa = normalize(mix(qa, dot(qa, qb) < 0.0 ? -qb : qb, bend));
  }
  tone = floor(a.w / ${f(TONE_STEP)} + 0.001);
  Key k;
  k.s = a.w - tone * ${f(TONE_STEP)};
  k.p = (m * vec4(a.xyz, 1.0)).xyz;
  k.r = mat3(m) * quatMat(qa);
  float ms = length(m[0].xyz);
  k.r /= ms; k.s *= ms;
  return k;
}
mat3 axisSpin(vec3 k, float t) {
  float s = sin(t), c = cos(t), o = 1.0 - c;
  return mat3(o*k.x*k.x + c, o*k.x*k.y + k.z*s, o*k.x*k.z - k.y*s,
              o*k.x*k.y - k.z*s, o*k.y*k.y + c, o*k.y*k.z + k.x*s,
              o*k.x*k.z + k.y*s, o*k.y*k.z - k.x*s, o*k.z*k.z + c);
}

struct Placed { vec3 p; mat3 r; float s; Sea sea; float toneA, toneB, e; float hot; float pop; };

Placed placeKey() {
  float id = float(gl_InstanceID);
  float col = mod(id, uCols), row = floor(id / uCols);
  float u = col - (uCols - 1.0) * 0.5;
  Placed o; Sea sea;
  Key k = seaSeat(u, row, sea);
  o.toneA = -1.0; o.toneB = -1.0; o.e = 0.0; o.hot = 0.0; o.pop = 0.0;

  float formRow = mod(row + floor(uFlow), ${f(ROWS)}) - (${f(ROWS)} - uFlyerRows);
  if (formRow >= 0.0) {
    float fi = formRow * uCols + col;
    bool inA = fi < uFromN, inB = fi < uToN;
    if (inA || inB) {
      Key ka = k, kb = k;
      if (inA) ka = shapeSeat(uFromA, uFromB, uFromBend, uFromM, int(fi), o.toneA);
      if (inB) kb = shapeSeat(uToA, uToB, uToBend, uToM, int(fi), o.toneB);
      float n = max(inA ? uFromN : 0.0, inB ? uToN : 0.0);
      float delay = 0.62 * fi / n + 0.38 * aRand.y;
      float e = clamp(uMix * 1.75 - delay * 0.75, 0.0, 1.0);
      o.e = e = e * e * (3.0 - 2.0 * e);
      float air = sin(3.14159 * e) * (1.0 - uCalm);
      k.p = mix(ka.p, kb.p, e);
      k.p += air * vec3((aRand.z - 0.5) * 14.0, 2.0 + aRand.w * 7.0, (aRand.x - 0.5) * 9.0);
      k.s = mix(ka.s, kb.s, e);
      mat3 r = ka.r * (1.0 - e) + kb.r * e;
      vec3 y = normalize(r[1] + 1e-4), x = normalize(cross(y, r[2] + vec3(1e-4, 0.0, 0.0)));
      k.r = mat3(x, y, cross(x, y));
      if (air > 0.001) {
        vec3 ax = normalize(aRand.xyz - 0.5);
        k.r = axisSpin(ax, 6.28318 * e * (1.0 + floor(aRand.w * 2.0))) * k.r;
      }
    }
  }

  bool first = abs(id - uHot.x) < 0.5;
  if (first || abs(id - uHot.y) < 0.5) {
    o.hot = 1.0;
    k.p.y += uHotLift * (0.75 + 0.25 * sin(uTime * 2.4 + (first ? 0.0 : 2.2)));
  }
  for (int i = 0; i < ${MAX_POPS}; i++) {
    float age = uTime - uPops[i].y;
    if (abs(uPops[i].x - id) > 0.5 || age > 1.1 || age < 0.0) continue;
    float t = age / 1.1;
    float hop = 4.0 * t * (1.0 - t);
    k.p += k.r[1] * hop * 4.2;
    k.s *= 1.0 + hop * 1.1;
    k.r = k.r * axisSpin(vec3(1.0, 0.0, 0.0), 6.28318 * smoothstep(0.0, 1.0, t));
    o.pop = 1.0 - t * t;
  }
  o.p = k.p; o.r = k.r; o.s = k.s; o.sea = sea;
  return o;
}`;

export const COLOR_PARS = /* glsl */ `
uniform vec3 uDeep, uBody, uLight, uFoam, uAccent;
uniform vec3 uFromPal[${TONES}], uToPal[${TONES}];
uniform float uNight;
attribute float aGlyph;
varying vec3 vCol;
varying vec3 vInk;
varying vec4 vCap;   // local x, local z, top mask, height in cap
varying vec3 vMisc;  // glow, ambient occlusion, legend strength
flat varying float vGlyph;

vec3 seaColor(Placed k, float u) {
  Sea s = k.sea;
  float h = clamp(s.h / (uAmp + 0.25) * 0.55 + 0.5, 0.0, 1.0);
  vec3 c = mix(uDeep, uBody, smoothstep(0.08, 0.55, h));
  c = mix(c, uLight, smoothstep(0.6, 1.0, h) * 0.75);
  c = mix(c, uFoam, step(0.955, h * 0.93 + aRand.z * 0.13));

  // On the breaker: dark trough, bright face, white lip, and streaks up the face.
  float face = clamp((s.v - ${f(FACE_V[0])}) / ${f(FACE_V[1] - FACE_V[0])}, 0.0, 1.0);
  float on = smoothstep(0.12, 0.5, s.a);
  float strand = hash11(floor(u + 300.0));
  float strand2 = hash11(floor(u * 0.5 + 77.0));
  vec3 w = mix(uDeep, uBody, smoothstep(0.05, 0.5, face));
  w = mix(w, uLight, smoothstep(0.55, 0.95, face) * 0.85);
  float inWave = smoothstep(${f(FACE_V[0] - 3)}, ${f(FACE_V[0] + 5)}, s.v) * smoothstep(92.0, 74.0, s.v);
  float streak = step(0.66, strand) * smoothstep(0.12 + strand2 * 0.4, 0.55 + strand2 * 0.3, face);
  w = mix(w, uFoam, streak * 0.9);
  float back = smoothstep(${f(LIP_V)}, 80.0, s.v);
  w = mix(w, mix(uBody, uDeep, back), step(${f(LIP_V)}, s.v) * 0.9);
  float reach = abs(s.v - ${f(LIP_V)}) - 1.5 - (strand * 5.0 + strand2 * 6.0) * (s.v > ${f(LIP_V)} ? 1.5 : 0.75) - aRand.y * 2.0;
  w = mix(w, uFoam, 1.0 - smoothstep(-0.5, 0.5, reach));
  c = mix(c, w, on * inWave);

  c = mix(c, uFoam, clamp(s.ripple * 0.55, 0.0, 0.8) * (1.0 - uNight));
  c = mix(c, uAccent, clamp(s.press * 1.2, 0.0, 1.0));
  return c * (0.93 + aRand.x * 0.14);
}`;

export const COLOR_BODY = /* glsl */ `
  float seaU = mod(float(gl_InstanceID), uCols) - (uCols - 1.0) * 0.5;
  vec3 sc = seaColor(K, seaU);
  vec3 ca = K.toneA < 0.0 ? sc : uFromPal[int(K.toneA)];
  vec3 cb = K.toneB < 0.0 ? sc : uToPal[int(K.toneB)];
  vCol = mix(ca, cb, K.e) * (0.95 + aRand.w * 0.1);
  vCol = mix(vCol, uAccent, max(K.hot, K.pop));
  float lum = dot(vCol, vec3(0.3, 0.55, 0.15));
  vInk = lum > 0.42 ? uDeep * 0.8 + 0.02 : mix(vCol, uFoam, 0.78);
  float shape = max(K.toneA >= 0.0 ? 1.0 - K.e : 0.0, K.toneB >= 0.0 ? K.e : 0.0);
  vCap = vec4(position.xz, step(0.7, normal.y) * step(0.41, position.y), position.y);
  vMisc.x = (K.sea.ripple * 1.1 + K.sea.press * 0.8) * (1.0 - shape) + K.pop + K.hot * 0.35;
  vMisc.y = mix(mix(0.30, 0.62, shape), 1.0, smoothstep(0.0, 0.46, position.y));
  vMisc.z = 1.0;
  vGlyph = aGlyph;
`;

export const FRAG_PARS = /* glsl */ `
uniform sampler2D uLegends;
uniform vec3 uGlow;
uniform float uNight;
varying vec3 vCol;
varying vec3 vInk;
varying vec4 vCap;
varying vec3 vMisc;
flat varying float vGlyph;
float legendMask() {
  vec2 q = (vCap.xy + vec2(0.0, 0.03)) / 0.7 + 0.5;
  if (vCap.z < 0.99 || q.x < 0.02 || q.y < 0.02 || q.x > 0.98 || q.y > 0.98) return 0.0;
  vec2 cell = vec2(mod(vGlyph, 8.0), floor(vGlyph / 8.0));
  return texture2D(uLegends, vec2(cell.x + q.x, 8.0 - cell.y - q.y) / 8.0).r;
}`;

/** Screen-space sky fog, applied after tone mapping so it matches the backdrop. */
export const FOG_PARS = /* glsl */ `
uniform float uFog;
uniform vec2 uFogRange;
varying float vDist;
`;
export const FOG_APPLY = /* glsl */ `
  float fogAmount = 1.0 - exp(-pow(max(0.0, vDist - uFogRange.x) * uFog, 2.0));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, skyAt(gl_FragCoord.xy), clamp(fogAmount, 0.0, 1.0));
`;
