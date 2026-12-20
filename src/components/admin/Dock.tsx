import type { ReactNode } from "react";

/** The lower edge while something is being written: how things stand, and the way to save it. */
export function Dock({ state, children }: { state: string; children: ReactNode }) {
  return (
    <div className="ad-dock">
      <p role="status">{state}</p>
      {children}
    </div>
  );
}
