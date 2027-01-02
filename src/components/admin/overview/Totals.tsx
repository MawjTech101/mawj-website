"use client";

import { useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Failed } from "@/components/admin/Failed";
import { useCopy } from "@/components/admin/use-copy";
import type { Milestone, Reading } from "@/lib/dashboard/overview/stats-api";
import { copyLine, milestoneLabel, milestoneNote, numberText, statsProblem, switchProblem } from "@/lib/dashboard/overview/texts";
import { Card } from "./Card";
import { isConnected, type Loaded } from "./use-reading";

const APP = "Plant AI";

interface TotalsProps {
  loaded: Loaded<Milestone[]>;
  /** The switch "Show in the app"; gives the numbers after it. */
  onShow: (what: string, isShown: boolean) => Promise<Reading<Milestone[]>>;
}

/** What people have done with the app since its first day. The app can show each number, and each is a line for a post. */
export function Totals({ loaded, onShow }: TotalsProps) {
  const { say } = useAccess();
  const { copied, copy } = useCopy();
  const [isTurning, setIsTurning] = useState(false);
  const all = (isConnected(loaded.reading) ? loaded.reading.answer : []).filter(({ what }) => milestoneLabel(what));

  const turn = async (what: string, isShown: boolean) => {
    if (isTurning) return;
    setIsTurning(true);
    try {
      loaded.show(await onShow(what, isShown));
    } catch (e) {
      say(switchProblem(e));
    }
    setIsTurning(false);
  };
  const take = async (line: string) => {
    if (!(await copy(line))) say("Copying did not work.");
  };

  return (
    <Card id="totals" title="Since the first day" note="The app shows a number from 10 on, rounded down" width={8}>
      {loaded.error !== undefined && all.length === 0 && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {all.length > 0 && (
        <table className="ad-totals">
          <thead>
            <tr>
              <th scope="col">Number</th>
              <th scope="col">Total</th>
              <th scope="col">Last 30 days</th>
              <th scope="col">Show in the app</th>
              <th scope="col">
                <span className="only-read">For a post</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {all.map((milestone) => {
              const { what, total, last30Days, isShown } = milestone;
              const label = milestoneLabel(what);
              const line = copyLine(milestone, APP);
              return (
                <tr key={what}>
                  <th scope="row" title={milestoneNote(what) ?? undefined}>
                    {label}
                  </th>
                  <td>{numberText(total)}</td>
                  <td>{numberText(last30Days)}</td>
                  <td>
                    <input
                      type="checkbox"
                      role="switch"
                      className="ad-switch"
                      aria-label={`Show in the app: ${label}`}
                      checked={isShown}
                      aria-disabled={isTurning || undefined}
                      onChange={(event) => void turn(what, event.target.checked)}
                    />
                  </td>
                  <td>
                    {line && (
                      <button type="button" className="ad-small" title={line} aria-label={`Copy: ${line}`} onClick={() => void take(line)}>
                        {copied === line ? "Copied" : "Copy for a post"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Card>
  );
}
