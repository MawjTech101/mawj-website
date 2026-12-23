import * as THREE from "three";
import { FOG_APPLY, FOG_PARS, SKY_GLSL } from "./shaders";

export type Uniforms = Record<string, THREE.IUniform>;

/** Lets a stock three.js material dissolve into our painted sky. */
export function dissolveIntoSky(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying float vDist;")
    .replace("#include <fog_vertex>", "vDist = length(mvPosition.xyz);");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>\n${SKY_GLSL}\n${FOG_PARS}`)
    .replace("#include <fog_fragment>", FOG_APPLY);
}

const CAP_VERTEX = /* glsl */ `
varying vec3 vCap;
varying float vTop;
`;

/**
 * Plastic for the one-off keys (floating letters, giant Enter). The legend is
 * projected straight down onto the dished top, so any glyph works on any cap.
 */
export function capMaterial(shared: Uniforms, own: Uniforms): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, own);
    dissolveIntoSky(shader);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${CAP_VERTEX}`)
      .replace("#include <begin_vertex>", "vec3 transformed = position;\nvCap = position;\nvTop = step(0.7, normal.y) * step(0.4, position.y);");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nuniform sampler2D uLegend; uniform vec4 uLegendBox; uniform vec3 uCap; uniform vec3 uInk; uniform float uLit;\nvarying vec3 vCap; varying float vTop;`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
        vec2 lq = (vCap.xz - uLegendBox.xy) / uLegendBox.zw + 0.5;
        float legend = vTop > 0.99 && all(greaterThan(lq, vec2(0.0))) && all(lessThan(lq, vec2(1.0)))
          ? texture2D(uLegend, vec2(lq.x, 1.0 - lq.y)).r : 0.0;
        diffuseColor.rgb = mix(uCap, uInk, legend);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance += uCap * uLit * (0.35 + 0.65 * smoothstep(0.5, 0.0, vCap.y));",
      );
  };
  return material;
}

/** Draws one or two lines of legend text to a square texture. */
export function legendTexture(font: string, draw: (ctx: CanvasRenderingContext2D, size: number, font: string) => void) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  const paint = (next: typeof draw) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    next(ctx, size, font);
    texture.needsUpdate = true;
  };
  paint(draw);
  return { texture, paint };
}
