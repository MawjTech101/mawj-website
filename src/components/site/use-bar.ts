import { useEffect, useRef, useState } from "react";

const FOLD_AFTER_PX = 80;
/** The middle of the bar, from the top of the window. What lies there decides whether the bar is light or dark. */
const BAR_MIDDLE_PX = 44;

/** Parts with a light ground carry data-ground="light". Later parts lie above earlier ones, so the last one counts. */
function isOnLight(): boolean {
  const under = Array.from(document.querySelectorAll<HTMLElement>("[data-ground]")).findLast((part) => {
    const box = part.getBoundingClientRect();
    return box.top <= BAR_MIDDLE_PX && box.bottom > BAR_MIDDLE_PX;
  });
  return under?.dataset.ground === "light";
}

/** What the scroll does to the bar: the logo folds to its symbol, and the glass takes the tone of the part below it. */
export function useGround(path: string) {
  const [folded, setFolded] = useState(false);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const look = () => {
      setFolded(window.scrollY > FOLD_AFTER_PX);
      setLight(isOnLight());
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    return () => {
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
    };
  }, [path]);

  return { folded, light };
}

/** The menu of the bar on a phone. Escape closes it and leads back to its button. */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return { open, setOpen, toggle };
}
