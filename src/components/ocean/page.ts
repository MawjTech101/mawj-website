import { SHOTS } from "./shots";

/**
 * What the page tells the sea. All of it stands in the HTML, so the pages stay plain server components:
 *
 * data-shot="night"        the shot that plays behind this section
 * data-words="WEB,APP"     words that the keyboard types, one after the other while the section passes
 * data-holds="F1,F2"       keys that it holds down in the same way
 * data-steps="6"           how many steps the shot has, if it needs to know
 * data-word="WEB"          the word that it types while somebody points at this element
 * data-key="Enter"         the link that this key opens, on the real keyboard and on the one in the sea
 */

interface Section {
  el: HTMLElement;
  name: string;
  steps: number;
  words: string[];
  holds: string[];
}

export interface Moment {
  name: string;
  /** How far the section has passed, 0 to 1. */
  p: number;
  steps: number;
}

export interface Reading {
  current: Moment;
  /** The section that is coming in from below, and how much of the window it has. */
  next: (Moment & { t: number }) | null;
  word: string | null;
  hold: string | null;
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const listOf = (text: string | undefined) => (text ? text.split(",") : []);
const at = (list: string[], p: number): string | null => list[Math.min(list.length - 1, Math.floor(p * list.length))] ?? null;

export class Page {
  private sections: Section[] = [];
  private pointed: string | null = null;

  constructor(signal: AbortSignal) {
    const point = (event: Event) => {
      this.pointed = event.target instanceof Element ? (event.target.closest<HTMLElement>("[data-word]")?.dataset.word ?? null) : null;
    };
    document.addEventListener("pointerover", point, { signal, passive: true });
    document.addEventListener("focusin", point, { signal });
    document.addEventListener("focusout", () => (this.pointed = null), { signal });
  }

  /** Reads which sections are on the page. Call it after every navigation. */
  collect() {
    this.pointed = null;
    this.sections = Array.from(document.querySelectorAll<HTMLElement>("main [data-shot]"))
      .map((el) => ({ el, name: el.dataset.shot ?? "", steps: Number(el.dataset.steps ?? 1), words: listOf(el.dataset.words), holds: listOf(el.dataset.holds) }))
      .filter(({ name }) => name in SHOTS);
  }

  /** Where the scroll is, or null while no section with a shot is in the window. */
  read(): Reading | null {
    const height = window.innerHeight;
    let current: (Moment & { section: Section }) | null = null;
    let next: (Moment & { t: number; section: Section }) | null = null;
    for (const section of this.sections) {
      const box = section.el.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= height) continue;
      const p = clamp01(-box.top / Math.max(1, box.height - height));
      const moment = { name: section.name, steps: section.steps, p, section };
      if (!current) current = moment;
      else next = { ...moment, t: clamp01((height - box.top) / height) };
    }
    if (!current) return null;
    const main = next && next.t > 0.5 ? next : current;
    return { current, next, word: this.pointed ?? at(main.section.words, main.p), hold: at(main.section.holds, main.p) };
  }

  /** The link that a key stands for, if its section fills the window. */
  linkOf(key: string): HTMLElement | null {
    const height = window.innerHeight;
    return (
      Array.from(document.querySelectorAll<HTMLElement>("main [data-key]")).find((link) => {
        const box = link.dataset.key === key ? link.closest("[data-shot]")?.getBoundingClientRect() : undefined;
        return box && box.top < height * 0.4 && box.bottom > height * 0.6;
      }) ?? null
    );
  }
}
