import type { ReactNode } from "react";

/** The signs of the dashboard: one line weight, on a field of 20. */
const ICONS = {
  overview: <path d="M3 16.5V10M7.7 16.5v-13M12.3 16.5v-5M17 16.5v-9" />,
  testers: (
    <>
      <circle cx="7.5" cy="6.5" r="3" />
      <path d="M2 16.5c.4-3 2.6-4.6 5.5-4.6s5.1 1.6 5.5 4.6M13 3.9a3 3 0 0 1 0 5.2M15 12.2c1.7.7 2.7 2.2 3 4.3" />
    </>
  ),
  codes: <path d="M2.5 5.5h15v3a1.5 1.5 0 0 0 0 3v3h-15v-3a1.5 1.5 0 0 0 0-3zM12 5.5v1.5M12 9.25v1.5M12 13v1.5" />,
  texts: <path d="M4 5.5V4h12v1.5M10 4v12M7.5 16h5" />,
  blog: <path d="M4 16.5l.8-3.5L13.5 4.3a1.4 1.4 0 0 1 2 0l.7.7a1.4 1.4 0 0 1 0 2L7.5 15.7z" />,
  out: <path d="M8 3.5H4v13h4M12.5 6.5L16 10l-3.5 3.5M16 10H8" />,
  away: <path d="M7.5 4.5h-3v11h11v-3M11 4h5v5M16 4l-7 7" />,
  menu: <path d="M3 6.5h14M3 13.5h14" />,
  close: <path d="M5 5l10 10M15 5L5 15" />,
  up: <path d="M10 15.5v-11M5.5 9L10 4.5 14.5 9" />,
  down: <path d="M10 4.5v11M5.5 11l4.5 4.5 4.5-4.5" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
