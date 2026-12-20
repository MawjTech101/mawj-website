import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAccess } from "./access";

interface HeadProps {
  children: ReactNode;
  /** What stands in the water, behind the wave. */
  inWater?: ReactNode;
}

/** What stands in the night above the paper: the first thing to know on this page. */
export function Head({ children, inWater }: HeadProps) {
  const { headPlace } = useAccess();
  return (
    headPlace &&
    createPortal(
      <>
        <div className="ad-arrive">{children}</div>
        {inWater}
      </>,
      headPlace,
    )
  );
}
