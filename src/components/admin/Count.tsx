"use client";

import { useEffect, useRef, useState } from "react";

const COUNT_MS = 900;
/** The numbers that have counted since the page was loaded. Each does it once. */
const counted = new Set<string>();

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

interface CountProps {
  /** Tells this number from others. */
  name: string;
  value: number;
  /** Where it begins: what it was when the owner was here before. */
  from?: number;
}

/** A number that runs up to its value, once. When it changes later, it goes on from where it was. */
export function Count({ name, value, from = 0 }: CountProps) {
  const [shown, setShown] = useState(() => (counted.has(name) ? value : from));
  const now = useRef(shown);

  useEffect(() => {
    const isStill = !document.documentElement.classList.contains("motion");
    const start = now.current;
    const begun = performance.now();
    let frame = requestAnimationFrame(function run(time) {
      const t = isStill ? 1 : Math.min(1, Math.max(0, (time - begun) / COUNT_MS));
      now.current = Math.round(start + (value - start) * easeOut(t));
      setShown(now.current);
      if (t < 1) frame = requestAnimationFrame(run);
      else counted.add(name);
    });
    return () => cancelAnimationFrame(frame);
  }, [name, value]);

  return (
    <span className="ad-count">
      <span aria-hidden="true">{shown.toLocaleString("en-US")}</span>
      <span className="only-read">{value.toLocaleString("en-US")}</span>
    </span>
  );
}
