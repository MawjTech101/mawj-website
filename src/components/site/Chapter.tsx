import type { CSSProperties, ReactNode } from "react";

interface ChapterProps {
  /** The picture of the sea behind this part, see components/ocean/shots.ts. */
  shot: string;
  /** Whether the sky behind the text is light or dark. */
  ground: "light" | "dark";
  /** How long the part stays in place, in heights of the window. */
  length?: number;
  className?: string;
  id?: string;
  /** Words that the keyboard types, and keys that it holds down, one after the other. */
  words?: readonly string[];
  holds?: readonly string[];
  /** How many steps the picture has, for a shot that needs to know. */
  steps?: number;
  labelledBy?: string;
  children?: ReactNode;
}

/** A part of a page that stays in place while the sea behind it changes with the scroll. */
export function Chapter({ shot, ground, length = 1, className = "", id, words, holds, steps, labelledBy, children }: ChapterProps) {
  return (
    <section
      id={id}
      className={`chapter ${className}`}
      data-shot={shot}
      data-words={words?.join(",")}
      data-holds={holds?.join(",")}
      data-steps={steps}
      data-ground={ground}
      data-pin=""
      aria-labelledby={labelledBy}
      style={{ "--length": length } as CSSProperties}
    >
      <div className="chapter-pin">{children}</div>
    </section>
  );
}

/** When step `i` of `count` comes, and when it makes room for the next one. For `.steps` and `.pieces`. */
export function during(i: number, count: number): CSSProperties {
  return { "--from": +(i / count).toFixed(4), "--until": +((i + 1) / count).toFixed(4) } as CSSProperties;
}
