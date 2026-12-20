import type { CSSProperties } from "react";

interface RailProps {
  label: string;
  steps: { name: string; at: number }[];
  /** Where the part ends, as a share of its pinned scroll. The line is full there. */
  end: number;
}

/** Where you are in a pinned part and how much is left. A step can be tapped, see components/site/progress.ts. */
export function Rail({ label, steps, end }: RailProps) {
  return (
    <nav className="rail" aria-label={label} style={{ "--start": steps[0].at, "--end": end } as CSSProperties}>
      <ol>
        {steps.map((step, i) => (
          <li key={step.name} style={{ "--at": step.at, "--x": (step.at - steps[0].at) / (end - steps[0].at) } as CSSProperties}>
            <button type="button" data-go={step.at} aria-current={i === 0 ? "step" : undefined}>
              {step.name}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
