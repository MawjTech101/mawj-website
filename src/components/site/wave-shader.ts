/**
 * The wave of Mawj, drawn by one fragment shader: one long, calm swell across the whole width.
 *
 * One swell runs through, slowly enough to be calm and fast enough to be seen: a crest crosses the screen in ten seconds.
 * The height depends on the width of the window, so the slopes stay gentle on a phone. `fill` lets a thin line swell into
 * the wave, `flood` lifts it over the screen. Above the water the picture is transparent, so the wave can wash over
 * whatever lies behind the canvas.
 */
export const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

export const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time, draw, fill, flood, mirror, calm, leaf;

float hash(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }

// Mawj is purple, Plant AI has the greens of its logo.
vec3 tone(vec3 purple, vec3 green) { return mix(purple, green, leaf); }

// One long swell that travels across the screen, wider than the screen itself. A second, slower one lets it breathe, so
// that no two waves are the same.
float swell(float x, float t, float behind) {
  float run = 0.5 + 0.5 * sin(x * 4.4 - t * mix(0.62, 0.50, behind) + 0.95 + behind * 0.75);
  float breath = 0.5 + 0.5 * sin(x * 2.1 + t * 0.34 + behind * 1.7);
  return mix(run, breath, 0.26);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float x = mirror > 0.5 ? 1.0 - uv.x : uv.x;
  float y = uv.y;
  float px = 1.0 / size.y;

  float sway = sin(time * 0.22);
  float rising = sin(min(flood * 1.2, 1.0) * 3.14159);
  float tall = 1.0 - smoothstep(0.5, 1.2, size.x / size.y);
  float level = mix(0.42, mix(0.185 + 0.06 * tall, 0.66, calm), fill) + flood * 1.25;
  float height = min(0.155, 0.145 * size.x / size.y) * mix(0.10, 1.0, fill) * (1.0 + 0.04 * sway + 0.25 * rising);

  vec3 night = vec3(0.039, 0.027, 0.063);
  vec4 sum = vec4(0.0);   // premultiplied, from the back to the front
  float lines = 0.0;      // what stays when the water has run out

  for (int i = 0; i < 2; i++) {
    float front = float(i);
    float surface = level + height * swell(x, time, 1.0 - front) + (1.0 - front) * 0.045 * fill;

    float depth = surface - y;
    float under = max(depth, 0.0);
    float body = smoothstep(-px, px * 1.5, depth);

    // Light gathers along the crest and goes out slowly below it.
    float light = exp(-under * 9.0);
    float glow = exp(-under * 3.4);
    vec3 color = mix(tone(vec3(0.135, 0.035, 0.300), vec3(0.006, 0.170, 0.115)), tone(vec3(0.400, 0.120, 0.790), vec3(0.055, 0.370, 0.235)), glow);
    color = mix(color, tone(vec3(0.640, 0.330, 0.975), vec3(0.480, 0.760, 0.340)), light * mix(0.35, 0.80, front));
    color += tone(vec3(0.80, 0.62, 1.00), vec3(0.76, 0.95, 0.58)) * exp(-abs(depth) / (px * 2.6 + 0.0022)) * mix(0.16, 0.52, front);

    // A few soft lines follow the surface into the deep.
    float row = 0.5 + 0.5 * cos(6.28318 * (log(1.0 + under * 6.0) * 3.2 - time * 0.055));
    float line = row * row * row * row * row * row * smoothstep(0.02, 0.14, depth);
    color += tone(vec3(0.60, 0.32, 0.95), vec3(0.42, 0.75, 0.40)) * line * front * 0.085 * exp(-under * 1.4);
    lines = line * front;

    float alpha = body * fill * mix(0.55, 1.0, front);
    // Before the water is there, only its edge is.
    float edge = exp(-abs(depth) / (px * 1.2)) * (1.0 - fill) * mix(0.45, 1.0, front);
    float halo = exp(-max(-depth, 0.0) * 12.0) * (1.0 - body) * mix(0.16, 0.04, calm) * fill * front;

    sum = vec4(color * alpha, alpha) + sum * (1.0 - alpha);
    sum += vec4(vec3(0.80, 0.60, 1.0) * edge, edge * 0.9);
    sum += vec4(tone(vec3(0.52, 0.20, 0.95), vec3(0.40, 0.72, 0.32)) * halo, halo * 0.55);
  }

  // The flood runs out into the dark of the next part. A trace of the lines stays, on the side without text.
  vec3 trace = vec3(0.30, 0.14, 0.50) * lines * 0.22 * smoothstep(0.50, 1.0, x) * smoothstep(1.0, 0.2, y);
  sum.rgb = mix(sum.rgb, (night + trace) * sum.a, smoothstep(0.66, 1.0, flood));
  // At the end of a page the water goes down into the footer.
  sum.rgb = mix(sum.rgb, night * sum.a, calm * (1.0 - smoothstep(0.0, 0.36, y)));

  // The line is drawn from the start of the text to its end.
  float tip = draw * 1.15;
  sum *= mix(1.0 - smoothstep(tip - 0.12, tip, x), 1.0, fill);

  sum.rgb += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 128.0 * sum.a;
  gl_FragColor = clamp(sum, 0.0, 1.0);
}
`;
