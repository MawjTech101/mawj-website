import { Failed } from "@/components/admin/Failed";
import type { Problem } from "@/lib/dashboard/overview/stats-api";
import { problemFacts, statsProblem } from "@/lib/dashboard/overview/texts";
import { Connect } from "./Connect";
import { isConnected, type Loaded } from "./use-reading";

const STEPS = [
  'In Sentry, open Settings > Custom Integrations and make a new internal integration, with the one permission "Issue & Event: Read". Copy its token.',
  "In Supabase, open Edge Functions > Secrets. Save the token as SENTRY_STATS_TOKEN.",
];

/** The errors that Sentry has seen in the last 14 days. */
export function Problems({ loaded }: { loaded: Loaded<Problem[]> }) {
  const { reading, error, load } = loaded;
  return (
    <section id="problems" aria-labelledby="problems-title">
      <h2 id="problems-title">Errors in the app</h2>
      {error !== undefined && !reading && <Failed text={statsProblem(error, "Sentry")} onRetry={load} />}
      {reading && !isConnected(reading) && <Connect text="Connect Sentry, and what went wrong in the app stands here." steps={STEPS} />}
      {isConnected(reading) && reading.answer.length === 0 && <p>None in the last 14 days.</p>}
      {isConnected(reading) && reading.answer.length > 0 && (
        <ul className="ad-problems">
          {reading.answer.map((problem) => (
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
      )}
    </section>
  );
}
