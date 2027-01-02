"use client";

import { useState } from "react";
import { Failed } from "@/components/admin/Failed";
import { Icon } from "@/components/admin/icons";
import { METRICS, changeOf, periodOf, shortDay, type Change, type Days, type Length, type Metric } from "@/lib/dashboard/overview/days";
import { numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { Chart } from "./Chart";
import { isConnected, type Loaded } from "./use-reading";

const TEXTS: Record<Metric, { label: string; note: string }> = {
  visit: { label: "Website visits", note: "People who came to the website by one of your links" },
  store: { label: "To the App Store", note: "Website visitors who went on to the App Store" },
  people: { label: "New people", note: "People who scanned a plant or made an account for the first time" },
  plants_identified: { label: "Plants identified", note: "Photos in which the app found a plant and named it" },
  plants_saved: { label: "Plants added", note: "Plants that people kept in the app" },
  problems_found: { label: "Problems found", note: "Diagnoses in which the plant was not healthy" },
  doctor_answers: { label: "Doctor answers", note: "Answers that Plant Doctor gave" },
};

/** The big chart, and above it every number that it can show. */
export function Trends({ loaded, length }: { loaded: Loaded<Days>; length: Length }) {
  const [metric, setMetric] = useState<Metric>("people");
  const days = isConnected(loaded.reading) ? loaded.reading.answer : undefined;

  if (!days) {
    return (
      <section className="ad-card ad-trends" data-width={12} aria-label="Day by day">
        {loaded.error === undefined ? <div className="ad-trends-waiting" /> : <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      </section>
    );
  }
  const { last, series } = days;
  const period = periodOf(series[metric], last, length);
  const { label, note } = TEXTS[metric];
  const { since } = series[metric];

  return (
    <section className="ad-card ad-trends" data-width={12} aria-label="Day by day">
      <div className="ad-metrics" role="group" aria-label="What the chart shows">
        {METRICS.map((one) => {
          const its = periodOf(series[one], last, length);
          return (
            <button key={one} type="button" aria-pressed={one === metric} onClick={() => setMetric(one)}>
              <span>{TEXTS[one].label}</span>
              <strong>{numberText(its.total)}</strong>
              <ChangeMark change={changeOf(its)} length={length} />
            </button>
          );
        })}
      </div>
      <div className="ad-trends-head">
        <p>{note}</p>
        <p className="ad-legend">
          <span data-line="now">Last {length} days</span>
          {period.before && <span data-line="before">The {length} days before</span>}
          {!period.before && since && <span>Counted since {shortDay(since)}</span>}
        </p>
      </div>
      <Chart label={label} period={period} length={length} last={last} />
    </section>
  );
}

const WAYS = { up: "more", down: "fewer" } as const;

function ChangeMark({ change, length }: { change: Change | null; length: Length }) {
  if (!change) return <small aria-hidden="true">&nbsp;</small>;
  const { way, text } = change;
  if (way === "same") return <small>No change</small>;
  return (
    <small data-way={way}>
      <Icon name={way} size={14} />
      {text}
      <span className="only-read">
        {" "}
        {WAYS[way]} than in the {length} days before
      </span>
    </small>
  );
}
