import type { ReactNode } from "react";

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Simple signs in one line, so that they belong together. */
const SIGNS: Record<string, ReactNode> = {
  instagram: (
    <g {...LINE}>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.1" cy="6.9" r="0.6" fill="currentColor" />
    </g>
  ),
  tiktok: <path {...LINE} strokeWidth={2.6} d="M13.2 3v12.2a3.9 3.9 0 1 1-3.9-3.9M13.2 3.2c.4 2.9 2.5 4.9 5.6 5.1" />,
  youtube: (
    <>
      <rect {...LINE} x="2.5" y="5" width="19" height="14" rx="4.5" />
      <path fill="currentColor" d="m10.2 9 5.1 3-5.1 3z" />
    </>
  ),
  linkedin: (
    <g {...LINE}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 11v5.5M8 7.6v.1M12 16.5V11M12 13.4c0-1.5 1-2.4 2.2-2.4s2 .8 2 2.3v3.2" />
    </g>
  ),
};

/** A place that is new in the dashboard has no sign yet, so it shows its first letter. */
export function PlaceIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      {SIGNS[name.trim().toLowerCase()] ?? (
        <text x="12" y="18" textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor">
          {name.trim().charAt(0)}
        </text>
      )}
    </svg>
  );
}
