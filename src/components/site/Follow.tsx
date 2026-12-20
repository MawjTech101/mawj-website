"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { follow } from "./progress";

const SEEN = "mawj-opening-seen";

/** Runs before the first paint: motion only for people who did not ask for less, the opening once per visit. */
export const BEFORE_PAINT = `(function(){var c=document.documentElement.classList;
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)c.add("motion");
try{if(sessionStorage.getItem("${SEEN}"))c.add("seen")}catch(e){}})()`;

/** Connects the pinned parts of a page with the scroll. */
export function Follow() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      // Private mode without storage: the opening plays again, nothing else.
    }
    const root = document.documentElement.classList;
    const stop = root.contains("motion") ? follow(document) : undefined;
    return () => {
      stop?.();
      // Coming back to the home page inside the same visit: no second opening.
      root.add("seen");
    };
  }, [pathname]);

  return null;
}
