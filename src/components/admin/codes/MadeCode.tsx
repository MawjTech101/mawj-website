"use client";

import Link from "next/link";
import { useState } from "react";
import { Line } from "@/components/admin/Line";
import { useCopy } from "@/components/admin/use-copy";
import { useLeaveGuard } from "@/components/admin/use-leave-guard";
import { codeMessage } from "@/lib/dashboard/offers/texts";

/** The new code, once. The server does not have it any more, so leaving without taking it along asks first. */
export function MadeCode({ code }: { code: string }) {
  const [isTaken, setIsTaken] = useState(false);
  const { copied, copy } = useCopy();
  const dialog = useLeaveGuard(!isTaken, {
    title: "Leave without the code?",
    text: "You have not copied it, and it is not shown again. You would have to make a new one.",
    confirm: "Leave",
    cancel: "Stay",
  });

  return (
    // Marked and copied by hand is copied as well.
    <div className="ad-in ad-made" onCopy={() => setIsTaken(true)}>
      <Line text={code} copies={codeMessage(code, "Plant AI")} action="Copy a message for them" onTaken={() => setIsTaken(true)}>
        <button
          type="button"
          className="ad-line-quiet"
          onClick={async () => {
            if (await copy(code)) setIsTaken(true);
          }}
        >
          {copied === undefined ? "Copy only the code" : "Copied"}
        </button>
      </Line>
      <p className="ad-aside">The message says: {codeMessage(code, "Plant AI")}</p>
      <div className="ad-form-tools">
        <Link className="button" href="/admin/codes">
          Done
        </Link>
      </div>
      {dialog}
    </div>
  );
}
