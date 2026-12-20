"use client";

import { useState } from "react";
import { STATUSES, type Status, type Tester } from "@/lib/testers";

export const STATUS_NAMES: Record<Status, string> = { new: "New", invited: "Invited", joined: "Joined" };

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

interface TesterRowProps {
  tester: Tester;
  onStatus: (tester: Tester, status: Status) => Promise<void>;
  onDelete: (tester: Tester) => Promise<void>;
}

export function TesterRow({ tester, onStatus, onDelete }: TesterRowProps) {
  /** "kept": the question was answered with no, and the keyboard goes back to where it came from. */
  const [question, setQuestion] = useState<"asked" | "kept">();
  const [pending, setPending] = useState<Status | "deleting">();

  const change = async (status: Status) => {
    if (pending) return;
    setPending(status);
    await onStatus(tester, status);
    setPending(undefined);
  };

  const deleteForGood = async () => {
    if (pending) return;
    setPending("deleting");
    await onDelete(tester);
    setPending(undefined);
  };

  return (
    <li className="ad-row" data-status={tester.status} aria-busy={pending ? true : undefined}>
      <p className="ad-email">{tester.email}</p>
      <p className="ad-date">
        <time dateTime={tester.createdAt}>{DAY.format(new Date(tester.createdAt))}</time>
      </p>
      {question === "asked" ? (
        <div className="ad-ask" role="group" aria-label={`Delete ${tester.email}?`}>
          <span>Delete for good?</span>
          <button type="button" className="ad-quiet" autoFocus onClick={() => setQuestion("kept")}>
            Keep
          </button>
          <button type="button" className="ad-delete" onClick={deleteForGood}>
            Delete
          </button>
        </div>
      ) : (
        <>
          <select
            aria-label={`Status of ${tester.email}`}
            value={pending && pending !== "deleting" ? pending : tester.status}
            onChange={(event) => change(event.target.value as Status)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_NAMES[status]}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="ad-quiet"
            aria-label={`Delete ${tester.email}`}
            autoFocus={question === "kept"}
            onClick={() => setQuestion("asked")}
          >
            Delete
          </button>
        </>
      )}
    </li>
  );
}
