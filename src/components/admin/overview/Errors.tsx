"use client";

import { useState } from "react";
import { Failed } from "@/components/admin/Failed";
import type { Problem } from "@/lib/dashboard/overview/stats-api";
import { problemFacts, statsProblem } from "@/lib/dashboard/overview/texts";
import { Card } from "./Card";
import { Connect } from "./Connect";
import { isConnected, type Loaded } from "./use-reading";

const STEPS = [
  'In Sentry, open Settings > Custom Integrations and make a new internal integration, with the one permission "Issue & Event: Read". Copy its token.',
  "In Supabase, open Edge Functions > Secrets. Save the token as SENTRY_STATS_TOKEN.",
];

/** As many as fit next to the other cards of the row. */
const FIRST = 3;

/** The errors that Sentry has seen in the last 14 days. */
export function Errors({ loaded }: { loaded: Loaded<Problem[]> }) {
  const { reading, error, load } = loaded;
  return (
    <Card id="errors" title="Errors in the app" note="Last 14 days" width={4}>
      {error !== undefined && !reading && <Failed text={statsProblem(error, "Sentry")} onRetry={load} />}
      {reading && !isConnected(reading) && <Connect service="Sentry" steps={STEPS} />}
      {isConnected(reading) && reading.answer.length === 0 && <p className="ad-none">None.</p>}
      {isConnected(reading) && reading.answer.length > 0 && <Problems problems={reading.answer} />}
    </Card>
  );
}

function Problems({ problems }: { problems: Problem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ul className="ad-problems" id="errors-list">
        {(isOpen ? problems : problems.slice(0, FIRST)).map((problem) => (
          <li key={`${problem.title}-${problem.url}`}>
            {problem.url === null ? (
              <strong>{problem.title}</strong>
            ) : (
              <a href={problem.url} target="_blank" rel="noreferrer">
                {problem.title}
              </a>
            )}
            <small>{problemFacts(problem).join(". ")}</small>
          </li>
        ))}
      </ul>
      {problems.length > FIRST && (
        <button
          type="button"
          className="ad-small ad-problems-more"
          aria-expanded={isOpen}
          aria-controls="errors-list"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Show fewer" : `Show all ${problems.length}`}
        </button>
      )}
    </>
  );
}
