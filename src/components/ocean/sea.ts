import * as THREE from "three";
import { COLOR_BODY, COLOR_PARS, FOG_APPLY, FOG_PARS, FRAG_PARS, SEAT_GLSL, SHAPE_TEX_W, SKY_GLSL, TONE_STEP } from "./shaders";
import { SHAPES, type ShapeName } from "./shapes";
import { dissolveIntoSky, type Uniforms } from "./sky-material";
import { ROWS } from "./wave";

export const LEGENDS_PER_ROW = 12;
const LEGEND_ROWS = 4;
const RARE_LEGENDS = 8;
const RARE_CHANCE = 0.015;

interface Sea {
  keys: THREE.Mesh;
  plate: THREE.Mesh;
}

/** The water: every key in one draw call, lying on a plate that bends with it. */
export function createSea(cap: THREE.BufferGeometry, cols: number, shadows: boolean, uniforms: Uniforms): Sea {
  const n = cols * ROWS;
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = cap.index;
  geometry.setAttribute("position", cap.getAttribute("position"));
  geometry.setAttribute("normal", cap.getAttribute("normal"));
  geometry.instanceCount = n;

  const rand = new Float32Array(n * 4).map(() => Math.random());
  const glyphs = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols);
    // Nearest row is the bottom of a keyboard, so letters stack the right way up.
    const line = LEGEND_ROWS - 1 - (row % LEGEND_ROWS);
    glyphs[i] = line * LEGENDS_PER_ROW + ((i % cols) % LEGENDS_PER_ROW);
    if (rand[i * 4 + 3] > 1 - RARE_CHANCE) glyphs[i] = LEGEND_ROWS * LEGENDS_PER_ROW + Math.floor(rand[i * 4] * RARE_LEGENDS);
  }
  geometry.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
  geometry.setAttribute("aGlyph", new THREE.InstancedBufferAttribute(glyphs, 1));

  const keys = new THREE.Mesh(geometry, keyMaterial(uniforms));
  keys.customDepthMaterial = keyDepthMaterial(uniforms);
  keys.frustumCulled = false;
  keys.castShadow = keys.receiveShadow = shadows;
  return { keys, plate: createPlate(cols, uniforms) };
}

function keyMaterial(uniforms: Uniforms): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.44, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    dissolveIntoSky(shader);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${SEAT_GLSL}\n${COLOR_PARS}`)
      .replace("#include <beginnormal_vertex>", "Placed K = placeKey();\nvec3 objectNormal = K.r * normal;")
      .replace("#include <begin_vertex>", `vec3 transformed = K.p + K.r * (position * K.s);\n${COLOR_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_PARS}`)
      .replace("#include <color_fragment>", "float leg = legendMask();\ndiffuseColor.rgb = mix(vCol, vInk, leg * 0.92);")
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `
        totalEmissiveRadiance += uGlow * leg * uNight * 0.75;
        totalEmissiveRadiance += mix(uGlow, vec3(1.0, 0.9, 1.0), clamp(vMisc.x * 0.6, 0.0, 1.0)) * vMisc.x * uNight * 1.5;
        totalEmissiveRadiance += vCol * max(0.0, vMisc.x) * (1.0 - uNight) * 0.12;`,
      )
      .replace(
        "#include <aomap_fragment>",
        "reflectedLight.indirectDiffuse *= vMisc.y; reflectedLight.indirectSpecular *= vMisc.y; reflectedLight.directDiffuse *= mix(vMisc.y, 1.0, 0.45);",
      );
  };
  return material;
}

function keyDepthMaterial(uniforms: Uniforms): THREE.MeshDepthMaterial {
  const depth = new THREE.MeshDepthMaterial();
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${SEAT_GLSL}`)
      .replace("#include <begin_vertex>", "Placed K = placeKey();\nvec3 transformed = K.p + K.r * (position * K.s);");
  };
  return depth;
}

/** A dark sheet just under the keys, so no sky leaks through the gaps. */
function createPlate(cols: number, uniforms: Uniforms): THREE.Mesh {
  const wide = cols + 1;
  const deep = ROWS;
  const seats = new Float32Array(wide * deep * 3);
  for (let r = 0; r < deep; r++) {
    for (let c = 0; c < wide; c++) seats.set([c - cols / 2, r + 0.5, 0], (r * wide + c) * 3);
  }
  const index: number[] = [];
  for (let r = 0; r < deep - 1; r++) {
    for (let c = 0; c < wide - 1; c++) {
      const a = r * wide + c;
      index.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seats, 3));
  geometry.setIndex(index);

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${SEAT_GLSL}
      varying float vDist; varying float vSeatV;
      void main() {
        Sea sea;
        Key k = seaSeat(position.x, position.y - uFlow + ${ROWS.toFixed(1)}, sea);
        vSeatV = position.y;
        vec4 mv = viewMatrix * vec4(k.p - k.r[1] * 0.03, 1.0);
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${SKY_GLSL}
      ${FOG_PARS}
      uniform vec3 uDeep, uBody; uniform float uNight;
      varying float vSeatV;
      void main() {
        gl_FragColor = vec4(mix(uDeep, uBody, 0.12) * mix(0.55, 0.9, uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${FOG_APPLY}
      }`,
  });
  const plate = new THREE.Mesh(geometry, material);
  plate.frustumCulled = false;
  return plate;
}

export interface ShapeData {
  open: THREE.DataTexture;
  bent: THREE.DataTexture;
  count: number;
  /** The finger that each key belongs to, counted from 1. Only the glove has any. */
  limbs: Uint8Array;
}

interface ShapeMeta {
  range: number;
  scaleRange: number;
}

const VALUES_PER_KEY = 9;
/** The last value of a key is its colour, and ten for every finger. */
const LIMB_STEP = 10;

async function readShape(url: string, meta: ShapeMeta, signal: AbortSignal): Promise<{ texture: THREE.DataTexture; count: number; limbs: Uint8Array }> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Could not load ${url}: ${res.status}`);
  const raw = new Int16Array(await res.arrayBuffer());
  const count = raw.length / VALUES_PER_KEY;
  const height = Math.ceil((count * 2) / SHAPE_TEX_W);
  const data = new Float32Array(SHAPE_TEX_W * height * 4);
  const limbs = new Uint8Array(count);
  const unit = 1 / 32767;
  for (let i = 0; i < count; i++) {
    const o = i * VALUES_PER_KEY;
    for (let c = 0; c < 3; c++) data[i * 8 + c] = raw[o + c] * unit * meta.range;
    data[i * 8 + 3] = raw[o + 3] * unit * meta.scaleRange + (raw[o + 8] % LIMB_STEP) * TONE_STEP;
    limbs[i] = Math.floor(raw[o + 8] / LIMB_STEP);
    for (let c = 0; c < 4; c++) data[i * 8 + 4 + c] = raw[o + 4 + c] * unit;
  }
  const texture = new THREE.DataTexture(data, SHAPE_TEX_W, height, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  return { texture, count, limbs };
}

/** Loads every shape Blender packed for us, in the order they are met. */
export async function loadShapes(
  base: string,
  meta: ShapeMeta,
  signal: AbortSignal,
  onShape: (name: ShapeName, data: ShapeData) => void,
): Promise<void> {
  await Promise.all(
    (Object.keys(SHAPES) as ShapeName[]).map(async (name) => {
      const files = SHAPES[name].files.filter((f): f is string => !!f);
      const [open, bent = open] = await Promise.all(files.map((f) => readShape(`${base}/${f}.bin`, meta, signal)));
      onShape(name, { open: open.texture, bent: bent.texture, count: open.count, limbs: open.limbs });
    }),
  );
}
