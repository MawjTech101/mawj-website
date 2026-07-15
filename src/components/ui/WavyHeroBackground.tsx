"use client";

import { useRef, useEffect, useCallback } from "react";
import { createNoise3D } from "simplex-noise";

export function WavyHeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const noise3D = createNoise3D();
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const LINE_COUNT = 18;
    const SEGMENTS = 60;
    const SPEED = 0.00025;

    // Throttle to ~30fps for performance
    let lastFrame = 0;
    const FRAME_INTERVAL = 33; // ~30fps

    // Diagonal angle — matching wavy.svg flow direction
    const ANGLE = Math.PI * 0.77;
    const DIR_X = Math.cos(ANGLE);
    const DIR_Y = Math.sin(ANGLE);
    const PERP_X = -DIR_Y;
    const PERP_Y = DIR_X;

    const loop = (timestamp: number) => {
      // Throttle framerate
      if (timestamp - lastFrame < FRAME_INTERVAL) {
        animRef.current = requestAnimationFrame(loop);
        return;
      }
      lastFrame = timestamp;

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const t = timestamp * SPEED;

      ctx.clearRect(0, 0, w, h);

      const diag = Math.sqrt(w * w + h * h);
      const totalSpread = diag * 1.0;
      const cx = w * 0.5;
      const cy = h * 0.5;

      for (let i = 0; i < LINE_COUNT; i++) {
        const progress = i / (LINE_COUNT - 1);

        // Perpendicular offset — pack waves denser in the top-right
        // Use a slight power curve so they cluster toward high progress values
        const mapped = Math.pow(progress, 0.85);
        const perpOffset = (mapped - 0.5) * totalSpread;

        // Opacity: bottom-left dark, top-right bright
        const opacity = 0.06 + progress * 0.44;

        // Thickness: 2-3.5px, thicker in the middle
        const midFactor = Math.sin(progress * Math.PI);
        const lineWidth = 3.5 + midFactor * 3.0;

        // Per-line unique seeds
        const seed1 = i * 1.7 + 0.3;
        const seed2 = i * 0.8 + 2.1;
        const seed3 = i * 1.3 + 4.7;
        const speedMult = 0.6 + progress * 0.5;

        const points: [number, number][] = [];

        for (let s = 0; s <= SEGMENTS; s++) {
          const segT = s / SEGMENTS;
          const along = (segT - 0.5) * diag * 1.5;

          const bx = cx + DIR_X * along + PERP_X * perpOffset;
          const by = cy + DIR_Y * along + PERP_Y * perpOffset;

          // --- Multiple harmonics for organic S-curves ---

          // Primary wave — large flowing S-curves
          const phase1 = (along / 250) * Math.PI * 2;
          const wave1 =
            Math.sin(phase1 + t * speedMult + seed1) * 35;

          // Secondary wave — different frequency for variation
          const phase2 = (along / 400) * Math.PI * 2;
          const wave2 =
            Math.sin(phase2 + t * speedMult * 0.7 + seed2) * 22;

          // Tertiary — tight ripples
          const phase3 = (along / 150) * Math.PI * 2;
          const wave3 =
            Math.sin(phase3 + t * speedMult * 1.3 + seed3) * 10;

          // Noise-modulated amplitude — makes some sections wavy, others calmer
          const ampMod =
            0.6 +
            0.4 *
              noise3D(
                bx * 0.001,
                by * 0.001,
                t * 0.15 + i * 0.1
              );

          // Combine all displacements
          const totalDisp = (wave1 + wave2 + wave3) * ampMod;

          // Additional noise for hand-drawn feel
          const noiseDisp =
            noise3D(bx * 0.003, by * 0.003, t * 0.2 + i * 0.2) * 12;

          const px = bx + PERP_X * (totalDisp + noiseDisp);
          const py = by + PERP_Y * (totalDisp + noiseDisp);

          points.push([px, py]);
        }

        // --- Gradient: bright top-right → transparent bottom-left ---
        const gradient = ctx.createLinearGradient(w, 0, 0, h);
        gradient.addColorStop(0, `rgba(168, 85, 247, ${opacity})`);
        gradient.addColorStop(0.3, `rgba(168, 85, 247, ${opacity * 0.8})`);
        gradient.addColorStop(0.6, `rgba(130, 25, 210, ${opacity * 0.4})`);
        gradient.addColorStop(0.85, `rgba(113, 48, 158, ${opacity * 0.1})`);
        gradient.addColorStop(1, `rgba(113, 48, 158, 0)`);

        ctx.beginPath();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.moveTo(points[0][0], points[0][1]);
        for (let j = 1; j < points.length - 1; j++) {
          const cpx = (points[j][0] + points[j + 1][0]) / 2;
          const cpy = (points[j][1] + points[j + 1][1]) / 2;
          ctx.quadraticCurveTo(points[j][0], points[j][1], cpx, cpy);
        }
        const last = points[points.length - 1];
        ctx.lineTo(last[0], last[1]);
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(loop);
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      loop(0);
    } else {
      animRef.current = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(animRef.current);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const cleanup = draw();
    return () => cleanup?.();
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
