import type { CSSProperties } from "react";

interface LitProps {
  /** Paragraphs. Every word lights up at its own moment between from and until. */
  lines: string[];
  from: number;
  until: number;
}

/** Text that lights up word by word with the scroll. Without motion it is simply there. */
export function Lit({ lines, from, until }: LitProps) {
  const total = lines.reduce((sum, line) => sum + line.split(" ").length, 0);
  const before = lines.map((_, i) => lines.slice(0, i).reduce((sum, line) => sum + line.split(" ").length, 0));
  return lines.map((line, i) => (
    <p key={line}>
      {line.split(" ").map((word, j) => {
        const at = from + ((before[i] + j) / total) * (until - from);
        return (
          <span key={j} className="lit" style={{ "--at": at.toFixed(4) } as CSSProperties}>
            {word}{" "}
          </span>
        );
      })}
    </p>
  ));
}
