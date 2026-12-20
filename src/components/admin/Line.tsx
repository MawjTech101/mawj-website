"use client";

import type { ReactNode } from "react";
import { useAccess } from "./access";
import { useCopy } from "./use-copy";

interface LineProps {
  /** Large, and exactly what is copied. Null when there is nothing to take along yet. */
  text: string | null;
  /** What stands there instead. */
  empty?: string;
  /** What is copied, when it is more than what stands there. */
  copies?: string;
  action: string;
  onTaken?: () => void;
  children?: ReactNode;
}

/** Something to take along: a line for others, an address, a new code. It stands on water. */
export function Line({ text, empty, copies = text ?? "", action, onTaken, children }: LineProps) {
  const { say } = useAccess();
  const { copied, copy } = useCopy();
  const take = async () => {
    if (await copy(copies)) onTaken?.();
    else say("Copying did not work. Mark the text and copy it by hand.");
  };

  return (
    <div className="ad-line" data-empty={text === null || undefined}>
      <svg className="ad-line-swell" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 400V236C110 190 210 168 320 182 470 200 610 268 800 214V400Z" />
        <path d="M0 400V296C150 322 260 330 390 296 540 256 660 250 800 300V400Z" />
      </svg>
      <p key={text} className="ad-line-text">
        {text ?? empty}
      </p>
      <div className="ad-line-tools">
        {text !== null && (
          <button type="button" className="button" onClick={take}>
            {copied === undefined ? action : "Copied"}
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
