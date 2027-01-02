import { numberText } from "@/lib/dashboard/overview/texts";

interface MeterProps {
  label: string;
  value: number;
  most: number;
  isWarning?: boolean;
}

/** How much of something is used or reached. */
export function Meter({ label, value, most, isWarning }: MeterProps) {
  return (
    <div className="ad-meter" data-warning={isWarning || undefined}>
      <p>
        <span>{label}</span>
        <span>
          <strong>{numberText(value)}</strong> of {numberText(most)}
        </span>
      </p>
      <div aria-hidden="true">
        <span style={{ inlineSize: `${Math.min(1, value / Math.max(1, most)) * 100}%` }} />
      </div>
    </div>
  );
}
