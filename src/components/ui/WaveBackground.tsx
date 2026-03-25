"use client";

import { motion } from "framer-motion";

interface WaveBackgroundProps {
  className?: string;
}

export function WaveBackground({ className = "" }: WaveBackgroundProps) {
  // Generate parallel diagonal wave lines with varying opacity
  const lines = Array.from({ length: 14 }, (_, i) => {
    const offset = i * 55 - 200;
    const opacity = Math.max(0.06, 0.35 - i * 0.02);
    const strokeWidth = 1.5 - i * 0.03;

    // Each line is a diagonal flowing wave
    const d = `M${offset - 100},${-80 + i * 10}
      C${offset + 100},${40 + i * 8} ${offset + 200},${-20 + i * 12} ${offset + 400},${100 + i * 6}
      C${offset + 600},${220 + i * 4} ${offset + 500},${140 + i * 10} ${offset + 800},${280 + i * 5}
      C${offset + 1100},${420 + i * 3} ${offset + 900},${340 + i * 8} ${offset + 1200},${460 + i * 4}
      C${offset + 1500},${580 + i * 3} ${offset + 1300},${500 + i * 6} ${offset + 1600},${640 + i * 3}`;

    return { d, opacity, strokeWidth, offset };
  });

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <motion.svg
        viewBox="0 0 1440 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        initial={{ x: 0, y: 0 }}
        animate={{ x: [0, -15, 0, 10, 0], y: [0, 8, 0, -5, 0] }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {lines.map((line, i) => (
          <path
            key={i}
            d={line.d}
            stroke="#9D10FF"
            strokeWidth={line.strokeWidth}
            opacity={line.opacity}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </motion.svg>
    </div>
  );
}
