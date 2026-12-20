import Image from "next/image";
import type { CSSProperties } from "react";
import { GOAL } from "@/lib/dashboard/people";

/** One phone for each tester that Google wants: in the test, invited, or a place that is still free. */
export function Twelve({ joined, invited }: { joined: number; invited: number }) {
  return (
    <div className="ad-twelve" aria-hidden="true">
      {Array.from({ length: GOAL }, (_, i) => (
        <span
          key={i}
          className="ad-seat"
          data-at={i < joined ? "joined" : i < joined + invited ? "invited" : undefined}
          style={{ "--i": i } as CSSProperties}
        >
          {i < joined && <Image src="/plantai/screen-today.webp" alt="" width={828} height={1639} sizes="64px" loading="eager" />}
        </span>
      ))}
    </div>
  );
}
