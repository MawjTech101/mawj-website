"use client";

/**
 * One small engine for everything that follows the scroll.
 *
 * Every element with data-pin gets --p, from 0 (its top meets the top of the window) to 1 (its end meets the end of
 * the window). The value glides after the scroll, so a mouse wheel does not stutter. The scroll itself stays native.
 */
const GLIDE_MS = 90;
const SETTLED = 0.0004;

const values = new WeakMap<Element, number>();

function target(element: Element): number {
  const box = element.getBoundingClientRect();
  const travel = box.height - window.innerHeight;
  if (travel <= 0) return box.top < 0 ? 1 : 0;
  return Math.min(1, Math.max(0, -box.top / travel));
}

export function progressOf(element: Element): number {
  return values.get(element) ?? 0;
}

/**
 * A picture that fills the window and lands in a frame: --s, --dx and --dy say how small it gets and how far it goes.
 * [data-land] is the picture, [data-slot] the frame, both inside the same pin.
 */
function measureLanding(pin: HTMLElement) {
  const picture = pin.querySelector<HTMLElement>("[data-land]");
  const slot = pin.querySelector<HTMLElement>("[data-slot]");
  const stage = picture?.offsetParent;
  if (!picture || !slot || !stage) return;
  const frame = slot.getBoundingClientRect();
  const around = stage.getBoundingClientRect();
  picture.style.setProperty("--s", (frame.width / picture.offsetWidth).toFixed(5));
  picture.style.setProperty("--dx", (frame.left + frame.width / 2 - around.left - around.width / 2).toFixed(1));
  picture.style.setProperty("--dy", (frame.top + frame.height / 2 - around.top - around.height / 2).toFixed(1));
}

export function follow(root: ParentNode): () => void {
  const pins = Array.from(root.querySelectorAll<HTMLElement>("[data-pin]"));
  let frame = 0;
  let before = 0;

  const apply = (pin: HTMLElement, value: number) => {
    values.set(pin, value);
    pin.style.setProperty("--p", value.toFixed(4));
  };

  const tick = (now: number) => {
    const share = 1 - Math.exp(-Math.min(now - before, 64) / GLIDE_MS);
    before = now;
    let moving = false;
    for (const pin of pins) {
      const goal = target(pin);
      const value = progressOf(pin);
      const rest = goal - value;
      if (rest === 0) continue;
      const settled = Math.abs(rest) < SETTLED;
      apply(pin, settled ? goal : value + rest * share);
      if (!settled) moving = true;
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const resized = () => {
    pins.forEach(measureLanding);
    wake();
  };

  // A reload in the middle of the page starts where it is, without a chase.
  pins.forEach(measureLanding);
  pins.forEach((pin) => apply(pin, target(pin)));
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", resized);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", resized);
  };
}
