"use client";

import { useEffect } from "react";
import { countArrival } from "@/lib/plantai";
import { sourceOf, storeAddress, type Source } from "@/lib/source";

/** Only as long as the website is open in this window. Nothing is stored on the phone, and nothing says who it was. */
let from: Source | null = null;

/** Counts who comes by a link of ours, and who goes on to the store from there. Every link with data-store belongs to it. */
export function Arrival() {
  useEffect(() => {
    const arrived = from ? null : sourceOf(window.location.search);
    if (arrived) {
      from = arrived;
      void countArrival("visit", arrived);
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-store]");
      if (!link || !from) return;
      link.href = storeAddress(from);
      void countArrival("store", from);
    };
    // Before the browser follows the link.
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
