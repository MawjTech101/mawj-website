"use client";

import { motion } from "framer-motion";

interface WaveBackgroundProps {
  className?: string;
  light?: boolean;
}

export function WaveBackground({ className = "", light = false }: WaveBackgroundProps) {
  // Thin elegant diagonal lines — gentle S-curves flowing bottom-left to top-right
  const lines: { d: string; opacity: number }[] = [];
  const count = 30;

  for (let i = 0; i < count; i++) {
    // Each line starts from the left/bottom edge and flows to the right/top
    const startX = -400 + i * 80;
    const startY = 900 + i * 20;

    // Gentle cubic bezier curves creating smooth diagonal flow
    const d = [
      `M${startX},${startY}`,
      `C${startX + 200},${startY - 180} ${startX + 350},${startY - 250} ${startX + 500},${startY - 380}`,
      `C${startX + 650},${startY - 510} ${startX + 750},${startY - 550} ${startX + 900},${startY - 650}`,
      `C${startX + 1050},${startY - 750} ${startX + 1150},${startY - 800} ${startX + 1350},${startY - 900}`,
      `C${startX + 1550},${startY - 1000} ${startX + 1700},${startY - 1050} ${startX + 1900},${startY - 1100}`,
    ].join(" ");

    // Center lines more visible, edges fade
    const center = count / 2;
    const dist = Math.abs(i - center) / center;
    const opacity = light
      ? 0.12 + 0.2 * (1 - dist)
      : 0.08 + 0.18 * (1 - dist);

    lines.push({ d, opacity });
  }

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <motion.svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        initial={{ x: 0, y: 0 }}
        animate={{ x: [0, -6, 0, 4, 0], y: [0, 3, 0, -2, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      >
        {lines.map((line, i) => (
          <path
            key={i}
            d={line.d}
            stroke="#A855F7"
            strokeWidth="1.2"
            opacity={line.opacity}
            fill="none"
          />
        ))}
      </motion.svg>
    </div>
  );
}
