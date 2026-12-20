import Link from "next/link";
import { useAccess } from "@/components/admin/access";
import { Count } from "@/components/admin/Count";
import { useCopy } from "@/components/admin/use-copy";
import { GOAL, at, isSince } from "@/lib/dashboard/people";
import { sinceText } from "@/lib/dashboard/visits";
import { JOIN_PAGE } from "@/lib/site";
import type { Tester } from "@/lib/testers";

/** What only the numbers behind the second step know. */
export interface ToLook {
  people: { guests: number; accounts: number; new: number };
  reports: number;
  problems: number;
}

interface StatementProps {
  testers: Tester[] | undefined;
  hasFailed: boolean;
  toLook: ToLook | undefined;
}

/** The first thing to know, said in sentences: how many, what is new since the last time, what waits. */
export function Statement({ testers, hasFailed, toLook }: StatementProps) {
  const { before } = useAccess();
  if (!testers) return hasFailed ? <p className="ad-statement">The list of testers did not load.</p> : null;
  return (
    <div className="ad-statement">
      {testers.length === 0 ? <NobodyYet /> : <People all={testers} before={before} />}
      {toLook && <App {...toLook} />}
    </div>
  );
}

function NobodyYet() {
  const { copied, copy } = useCopy();
  return (
    <p>
      Nobody has signed up for the test yet.{" "}
      <button type="button" onClick={() => void copy(JOIN_PAGE)}>
        {copied ? "Copied" : "Copy the link"}
      </button>{" "}
      and send it to people who like plants.
    </p>
  );
}

function People({ all, before }: { all: Tester[]; before: Date | null }) {
  const news = all.filter((tester) => isSince(tester, before)).length;
  const waiting = at(all, "new").length;
  const joined = at(all, "joined", "android").length;
  return (
    <p>
      <Count name="people" value={all.length} from={all.length - news} /> {all.length === 1 ? "person wants" : "people want"} to
      test Plant AI
      {news > 0 && before && (
        <>
          , <b>{news} more</b> since {sinceText(before, new Date())}
        </>
      )}
      .{" "}
      {waiting > 0 && (
        <Link href="/admin/testers">
          <Count name="waiting" value={waiting} /> can be invited now.
        </Link>
      )}{" "}
      {joined >= GOAL ? `All ${GOAL} on Android are in.` : `${joined} of ${GOAL} on Android ${joined === 1 ? "is" : "are"} in.`}
    </p>
  );
}

function App({ people, reports, problems }: ToLook) {
  const total = people.accounts + people.guests;
  return (
    <p>
      {total === 0 ? (
        "Nobody has opened the app yet."
      ) : (
        <>
          <Count name="app" value={total} from={Math.max(0, total - people.new)} /> {total === 1 ? "person uses" : "people use"} the
          app
          {people.new > 0 && people.new < total && (
            <>
              , <b>{people.new} new</b> in 7 days
            </>
          )}
          .
        </>
      )}{" "}
      {reports > 0 && (
        <>
          <a href="#now">
            <Count name="reports" value={reports} /> {reports === 1 ? "answer was" : "answers were"} reported as wrong.
          </a>{" "}
        </>
      )}
      {problems > 0 && (
        <a href="#problems">
          <Count name="problems" value={problems} /> {problems === 1 ? "error is" : "errors are"} open.
        </a>
      )}
    </p>
  );
}
