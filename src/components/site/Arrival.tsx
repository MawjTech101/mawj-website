"use client";

import { useEffect } from "react";
import { countArrival } from "@/lib/plantai";
import { isNewVisit, sourceOf, storeAddress, withSource, type Source } from "@/lib/source";

/** Only as long as the website is open in this window. Nothing is stored on the phone, and nothing says who it was. */
let from: Source | null = null;
let wentToStore = false;

const wayOfLoading = () => performance.getEntriesByType("navigation").map((entry) => (entry as PerformanceNavigationTiming).type)[0];

function onClick(event: MouseEvent) {
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-store], a[hreflang]");
  if (!link || !from) return;
  if (!link.matches("[data-store]")) {
    // The other language is a document of its own, which has to learn it again.
    link.href = withSource(link.pathname, from);
    return;
  }
  link.href = storeAddress(from);
  if (wentToStore) return;
  wentToStore = true;
  void countArrival("store", from);
}

/** Counts who comes by a link of ours, and who goes on to the store from there. Every link with data-store belongs to it. */
export function Arrival() {
  useEffect(() => {
    const { search } = window.location;
    const arrived = from ? null : sourceOf(search);
    if (arrived) {
      from = arrived;
      if (isNewVisit(search, wayOfLoading())) void countArrival("visit", arrived);
    }
    // Before the browser follows the link.
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
