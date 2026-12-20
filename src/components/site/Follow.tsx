"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { follow } from "./progress";

/** Runs before the first paint: motion only for people who did not ask for less. */
export const BEFORE_PAINT = `(function(){var c=document.documentElement.classList;c.add("js");
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)c.add("motion")})()`;

/** Connects the pinned parts of a page with the scroll. */
export function Follow() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement.classList;
    const stop = root.contains("motion") ? follow(document) : undefined;
    return () => {
      stop?.();
      // The opening belongs to loading the page. Coming back to the home page by a link: no second one.
      root.add("seen");
    };
  }, [pathname]);

  return null;
}
