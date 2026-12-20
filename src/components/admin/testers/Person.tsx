"use client";

import { useId, type CSSProperties } from "react";
import { useAccess } from "@/components/admin/access";
import { STATIONS, isSince } from "@/lib/dashboard/people";
import { dayText } from "@/lib/dashboard/visits";
import type { Status, Tester } from "@/lib/testers";
import { PhoneShape } from "./PhoneShape";

const LANGUAGES: Record<string, string> = { en: "English", ar: "Arabic" };
const NEXT: Partial<Record<Status, { status: Status; label: string }>> = {
  new: { status: "invited", label: "Mark as invited" },
  invited: { status: "joined", label: "Mark as joined" },
};

interface PersonProps {
  tester: Tester;
  /** On the way to another station: forwards or back. */
  leaving: "on" | "back" | undefined;
  onMove: (status: Status) => void;
  onDelete: () => void;
}

/** One person: who, with which phone, since when, and the next step. */
export function Person({ tester, leaving, onMove, onDelete }: PersonProps) {
  const { before } = useAccess();
  const id = useId();
  const next = NEXT[tester.status];
  const others = STATIONS.filter(({ status }) => status !== tester.status && status !== next?.status);
  const since = new Date(tester.createdAt);
  const anchor = { "--menu": `--menu-${id.replace(/\W/g, "")}` } as CSSProperties;

  return (
    <li className="ad-person" data-leaving={leaving} style={anchor}>
      <div className="ad-person-in">
        <PhoneShape platform={tester.platform} />
        <div className="ad-person-who">
          <p>{tester.email}</p>
          <small>
            {isSince(tester, before) && <b>New</b>}
            {LANGUAGES[tester.language] ?? tester.language}, since{" "}
            <time dateTime={tester.createdAt} title={since.toLocaleString("en-GB")}>
              {dayText(since, new Date())}
            </time>
          </small>
        </div>
        {next && (
          <button type="button" className="ad-next" aria-label={`${next.label}: ${tester.email}`} onClick={() => onMove(next.status)}>
            {next.label}
          </button>
        )}
        <button type="button" className="ad-dots" popoverTarget={id} aria-label={`More about ${tester.email}`}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="10" r="1.6" />
            <circle cx="10" cy="10" r="1.6" />
            <circle cx="16" cy="10" r="1.6" />
          </svg>
        </button>
        <div id={id} className="ad-menu" popover="auto">
          {others.map(({ status, name }) => (
            <button key={status} type="button" popoverTarget={id} popoverTargetAction="hide" onClick={() => onMove(status)}>
              Move to {name}
            </button>
          ))}
          <button type="button" className="ad-menu-danger" popoverTarget={id} popoverTargetAction="hide" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
