"use client";

import { useEffect, useRef } from "react";
import { progressOf } from "./progress";
import { FRAGMENT, VERTEX } from "./wave-shader";

const MAX_PIXEL_RATIO = 1.5;
const MIN_SCALE = 0.45;
/** Slower than this on average, and the picture gets fewer pixels. */
const SLOW_FRAME_MS = 22;
const FRAMES_TO_JUDGE = 24;

const DRAW_MS = 1300;
const SWELL_AFTER_MS = 1200;
const SWELL_MS = 1600;
const SWELL_AGAIN_MS = 700;

/** How far below the window a calm wave gets ready. */
const NEAR = "100% 0px";

const UNIFORMS = ["size", "time", "draw", "fill", "flood", "mirror", "calm", "leaf"] as const;
type Uniform = (typeof UNIFORMS)[number];

interface WaveProps {
  /**
   * "rise": the opening, then the flood with the scroll. "rest": the same wave, only breathing.
   * "calm": the water at the end of a page, its canvas reaches into the part above.
   */
  kind: "rise" | "rest" | "calm";
  /** Share of the pinned scroll in which the wave floods the screen. */
  floodUntil?: number;
  /** Purple is Mawj, "leaf" is Plant AI. */
  tone?: "mawj" | "leaf";
  className?: string;
}

function build(gl: WebGLRenderingContext): Record<Uniform, WebGLUniformLocation | null> | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<
    Uniform,
    WebGLUniformLocation | null
  >;
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeInOut = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** The wave. It only works while it is on the screen, and stands still for people who asked for less motion. */
export function Wave({ kind, floodUntil = 1, tone = "mawj", className }: WaveProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (kind === "rise" || kind === "rest") return start(canvas, { kind, floodUntil, tone });

    // A wave at the end of a page costs nothing until it is near.
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        stop = start(canvas, { kind, floodUntil, tone });
      },
      { rootMargin: NEAR },
    );
    near.observe(canvas);
    return () => {
      near.disconnect();
      stop?.();
    };
  }, [kind, floodUntil, tone]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

function start(canvas: HTMLCanvasElement, { kind, floodUntil, tone }: Required<Omit<WaveProps, "className">>) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  const at = gl && build(gl);
  if (!gl || !at) return;

  const still = !document.documentElement.classList.contains("motion");
  const again = document.documentElement.classList.contains("seen");
  const pin = canvas.closest("[data-pin]");
  const begun = performance.now();
  let scale = 1;
  let frame = 0;
  let visible = false;
  let last = 0;
  let frames = 0;
  let spent = 0;

  const fit = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO) * scale;
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(at.size, width, height);
  };

  const paint = (now: number) => {
    const age = now - begun;
    const opening = kind === "rise" && !still && !again;
    const fill = opening
      ? easeInOut((age - SWELL_AFTER_MS) / SWELL_MS)
      : kind === "rise" && !still
        ? easeOut(age / SWELL_AGAIN_MS)
        : 1;
    const flood = kind === "rise" && pin && !still ? Math.min(1, progressOf(pin) / floodUntil) : 0;
    gl.uniform1f(at.time, still ? 7 : 7 + age / 1000);
    gl.uniform1f(at.draw, opening ? easeInOut(age / DRAW_MS) : 1);
    gl.uniform1f(at.fill, fill);
    gl.uniform1f(at.flood, flood);
    gl.uniform1f(at.mirror, document.documentElement.dir === "rtl" ? 1 : 0);
    gl.uniform1f(at.calm, kind === "calm" ? 1 : 0);
    gl.uniform1f(at.leaf, tone === "leaf" ? 1 : 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const took = now - last;
    last = now;
    if (took < 200) {
      frames += 1;
      spent += took;
    }
    if (frames === FRAMES_TO_JUDGE) {
      if (spent / frames > SLOW_FRAME_MS && scale > MIN_SCALE) {
        scale = Math.max(MIN_SCALE, scale * 0.75);
        fit();
      }
      frames = 0;
      spent = 0;
    }
    paint(now);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!visible || document.hidden) return;
    if (still) paint(performance.now());
    else frame = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    fit();
    paint(performance.now());
  });
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });

  fit();
  paint(performance.now());
  canvas.dataset.ready = "";
  resize.observe(canvas);
  watch.observe(canvas);
  document.addEventListener("visibilitychange", run);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    watch.disconnect();
    document.removeEventListener("visibilitychange", run);
  };
}
