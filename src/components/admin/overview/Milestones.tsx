"use client";

import { useState, type CSSProperties } from "react";
import { useAccess } from "@/components/admin/access";
import { Count } from "@/components/admin/Count";
import { Failed } from "@/components/admin/Failed";
import { Line } from "@/components/admin/Line";
import type { Milestone, Reading } from "@/lib/dashboard/overview/stats-api";
import {
  copyLine,
  milestoneLabel,
  milestoneNote,
  numberText,
  statsProblem,
  switchNote,
  switchProblem,
} from "@/lib/dashboard/overview/texts";
import { isConnected, type Loaded } from "./use-reading";

const APP = "Plant AI";

interface MilestonesProps {
  loaded: Loaded<Milestone[]>;
  /** The switch "Show in the app"; gives the numbers after it. */
  onShow: (what: string, isShown: boolean) => Promise<Reading<Milestone[]>>;
}

/** What people have done with the app since its first day. Each number is also a line to show to others. */
export function Milestones({ loaded, onShow }: MilestonesProps) {
  const { say } = useAccess();
  const [chosen, setChosen] = useState<string>();
  const [isTurning, setIsTurning] = useState(false);
  const all = (isConnected(loaded.reading) ? loaded.reading.answer : []).filter(({ what }) => milestoneLabel(what));
  const now = all.find(({ what }) => what === chosen) ?? all[0];

  const turn = async (isShown: boolean) => {
    setIsTurning(true);
    try {
      loaded.show(await onShow(now.what, isShown));
    } catch (e) {
      say(switchProblem(e));
    }
    setIsTurning(false);
  };

  return (
    <section aria-labelledby="so-far">
      <h2 id="so-far">Since the first day</h2>
      {loaded.error !== undefined && !now && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {now && (
        <div className="ad-miles">
          {all.map((milestone, i) => (
            <button
              key={milestone.what}
              type="button"
              className="ad-mile"
              aria-pressed={milestone === now}
              style={{ "--i": i } as CSSProperties}
              onClick={() => setChosen(milestone.what)}
            >
              <Count name={milestone.what} value={milestone.total} from={milestone.total - milestone.last30Days} />
              <span>{milestoneLabel(milestone.what)}</span>
              {milestone.last30Days > 0 && <small>{numberText(milestone.last30Days)} in 30 days</small>}
            </button>
          ))}
          <div className="ad-mile-line" style={{ "--i": all.indexOf(now) } as CSSProperties}>
            <Line text={copyLine(now, APP)} empty="With the first ten, a line for Instagram stands here" action="Copy the line">
              <label className="ad-switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={now.isShown}
                  aria-disabled={isTurning || undefined}
                  onChange={(event) => !isTurning && void turn(event.target.checked)}
                />
                Show in the app
              </label>
            </Line>
            <p className="ad-aside">{[switchNote(now), milestoneNote(now.what)].filter(Boolean).join(" ")}</p>
          </div>
        </div>
      )}
    </section>
  );
}
