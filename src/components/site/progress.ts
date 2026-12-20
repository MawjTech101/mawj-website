"use client";

/**
 * One small engine for everything that follows the scroll.
 *
 * Every element with data-pin gets --p, from 0 (its top meets the top of the window) to 1 (its end meets the end of
 * the window). The value glides after the scroll, so a mouse wheel does not stutter. The scroll itself stays native.
 */
const GLIDE_MS = 90;
const SETTLED = 0.0004;
/** Share of the pinned scroll that a step needs to come in. */
const ARRIVED = 0.062;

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

/** Where an element lies inside another one, without the transforms that are on it right now. */
function place(element: HTMLElement, inside: Element) {
  let x = 0;
  let y = 0;
  for (let at: HTMLElement | null = element; at && at !== inside; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y };
}

/**
 * A picture that fills the window and lands in a frame: --s, --dx and --dy say how small it gets and how far it goes.
 * [data-land] is the picture, the photo inside [data-slot] the frame, both inside the same pin.
 */
function measureLanding(pin: HTMLElement) {
  const picture = pin.querySelector<HTMLElement>("[data-land]");
  const slot = pin.querySelector<HTMLElement>("[data-slot] .sc-photo");
  const stage = picture?.offsetParent;
  if (!picture || !slot || !stage) return;
  const frame = place(slot, stage);
  picture.style.setProperty("--s", (slot.offsetWidth / picture.offsetWidth).toFixed(5));
  picture.style.setProperty("--dx", (frame.x + slot.offsetWidth / 2 - stage.clientWidth / 2).toFixed(1));
  picture.style.setProperty("--dy", (frame.y + slot.offsetHeight / 2 - stage.clientHeight / 2).toFixed(1));
}

/** Marks the step that is on the screen, for the eye and for a screen reader. */
function markStep(pin: HTMLElement, value: number) {
  const steps = Array.from(pin.querySelectorAll<HTMLElement>("[data-go]"));
  const current = steps.findLastIndex((step) => value >= Number(step.dataset.go) - 0.012);
  steps.forEach((step, i) => {
    if (i === Math.max(0, current)) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  });
}

function scrollToProgress(inside: HTMLElement, progress: number) {
  const pin = inside.closest<HTMLElement>("[data-pin]");
  if (!pin) return;
  const travel = pin.offsetHeight - window.innerHeight;
  window.scrollTo({ top: window.scrollY + pin.getBoundingClientRect().top + travel * progress, behavior: "smooth" });
}

const closest = (event: Event, selector: string) =>
  event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;

/** A tap on a step scrolls to it. A little further than its start, so that it has arrived. */
function goToStep(event: Event) {
  const step = closest(event, "[data-go]");
  if (step) scrollToProgress(step, Number(step.dataset.go) + ARRIVED);
}

/** The browser takes a pinned part for visible, whatever it shows. [data-seen-at] says where a link can be seen. */
function showFocused(event: Event) {
  const link = closest(event, "[data-seen-at]");
  if (link?.matches(":focus-visible")) scrollToProgress(link, Number(link.dataset.seenAt));
}

export function follow(root: ParentNode): () => void {
  const pins = Array.from(root.querySelectorAll<HTMLElement>("[data-pin]"));
  let frame = 0;
  let before = 0;

  const apply = (pin: HTMLElement, value: number) => {
    values.set(pin, value);
    pin.style.setProperty("--p", value.toFixed(4));
    markStep(pin, value);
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
  document.addEventListener("click", goToStep);
  document.addEventListener("focusin", showFocused);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", resized);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", goToStep);
    document.removeEventListener("focusin", showFocused);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", resized);
  };
}
