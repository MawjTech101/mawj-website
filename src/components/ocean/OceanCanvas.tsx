"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/lang";
import type { OceanEngine } from "./engine";

const FONT_VARIABLES = ["--font-latin", "--font-arabic"];

/** The typefaces of the page as one list, for the letters on the keys. */
async function loadFonts(): Promise<string> {
  const style = getComputedStyle(document.documentElement);
  const families = [...FONT_VARIABLES.map((name) => style.getPropertyValue(name).trim()).filter(Boolean), "sans-serif"].join(", ");
  await Promise.all(["MAWJ", "موج"].map((text) => document.fonts.load(`700 40px ${families}`, text))).catch(() => []);
  return families;
}

/**
 * One canvas for the whole website, behind the page. It outlives a change of the page, so the keys fly from one picture
 * to the next. It starts on the first page that has a section with data-shot, see page.ts.
 */
export function OceanCanvas({ lang }: { lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<OceanEngine | null>(null);
  const started = useRef(false);
  const isGone = useRef(false);
  const [state, setState] = useState<"loading" | "live" | "still">("loading");
  const pathname = usePathname();

  useEffect(() => {
    const start = async () => {
      const { OceanEngine, canRunOcean } = await import("./engine");
      if (!canRunOcean()) return setState("still");
      const font = await loadFonts();
      if (isGone.current || !canvas.current) return;
      engine.current = new OceanEngine(canvas.current, font, (isThere) => setState(isThere ? "live" : "still"));
      engine.current.setLocale(lang === "ar");
      await engine.current.start();
      if (!isGone.current) setState("live");
    };

    // The new page has to stand before it can be measured.
    const frame = requestAnimationFrame(() => {
      engine.current?.collect();
      if (started.current || !document.querySelector("main [data-shot]")) return;
      started.current = true;
      start().catch((error: unknown) => {
        console.error("[ocean] shows the still picture instead", error);
        if (!isGone.current) setState("still");
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, lang]);

  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      engine.current?.dispose();
      engine.current = null;
      started.current = false;
    };
  }, []);

  return (
    <div aria-hidden="true" className="ocean" data-state={state}>
      <canvas ref={canvas} />
    </div>
  );
}
