interface RailProps {
  label: string;
  steps: readonly string[];
  /** What stands on the keys, if it is not the name of the step. */
  caps?: readonly string[];
  className?: string;
}

/** The steps of a part that stays in place, as keys. The one that is on is down. See components/site/progress.ts. */
export function Rail({ label, steps, caps, className = "" }: RailProps) {
  return (
    <nav className={`rail ${className}`} aria-label={label}>
      <ol>
        {steps.map((step, i) => (
          <li key={i}>
            <button type="button" data-go={+(i / steps.length).toFixed(4)} aria-current={i === 0 ? "step" : undefined} aria-label={caps && `${caps[i]}: ${step}`}>
              {caps?.[i] ?? step}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
