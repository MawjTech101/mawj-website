"use client";

import type { ReactNode } from "react";
import { useAccess } from "./access";
import { useCopy } from "./use-copy";

interface LineProps {
  /** Large, and exactly what is copied. */
  text: string;
  /** What is copied, when it is more than what stands there. */
  copies?: string;
  action: string;
  onTaken?: () => void;
  children?: ReactNode;
}

/** Something to take along: an address, a new code. */
export function Line({ text, copies = text, action, onTaken, children }: LineProps) {
  const { say } = useAccess();
  const { copied, copy } = useCopy();
  const take = async () => {
    if (await copy(copies)) onTaken?.();
    else say("Copying did not work. Mark the text and copy it by hand.");
  };

  return (
    <div className="ad-line">
      <p className="ad-line-text">{text}</p>
      <div className="ad-line-tools">
        <button type="button" className="button" onClick={take}>
          {copied === undefined ? action : "Copied"}
        </button>
        {children}
      </div>
    </div>
  );
}
