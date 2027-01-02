"use client";

import { useCallback, useMemo, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Head } from "@/components/admin/Head";
import { SecondStep } from "@/components/admin/SecondStep";
import { LENGTHS, type Length } from "@/lib/dashboard/overview/days";
import { createStatsApi } from "@/lib/dashboard/overview/stats-api";
import { loadArrivals, loadDays } from "@/lib/plantai-admin";
import { Errors } from "./Errors";
import { Income } from "./Income";
import { People } from "./People";
import { Sources } from "./Sources";
import { Stores } from "./Stores";
import { Today } from "./Today";
import { Totals } from "./Totals";
import { Trends } from "./Trends";
import { useReading } from "./use-reading";

/** How the app and the website are doing. */
export function Overview() {
  const { step } = useAccess();
  const [length, setLength] = useState<Length>(28);
  return (
    <>
      <Head>
        <h1>Overview</h1>
        <p>Plant AI and the website</p>
        {step === "open" && (
          <div className="ad-segments ad-head-tools" role="group" aria-label="Time">
            {LENGTHS.map((one) => (
              <button key={one} type="button" aria-pressed={one === length} onClick={() => setLength(one)}>
                {one} days
              </button>
            ))}
          </div>
        )}
      </Head>
      <SecondStep what="the numbers of the app">
        <Numbers length={length} />
      </SecondStep>
    </>
  );
}

function Numbers({ length }: { length: Length }) {
  const { server } = useAccess();
  const api = useMemo(() => createStatsApi(server), [server]);
  const arrivalsNow = useCallback(() => loadArrivals(length), [length]);
  const days = useReading("days", loadDays);
  const arrivals = useReading(`arrivals-${length}`, arrivalsNow);
  const numbers = useReading("numbers", api.numbers);
  const subscriptions = useReading("subscriptions", api.subscriptions);
  const problems = useReading("problems", api.problems);
  const milestones = useReading("milestones", api.milestones);

  return (
    <div className="ad-in ad-cards">
      <Trends loaded={days} length={length} />
      <Sources loaded={arrivals} length={length} />
      <People loaded={numbers} />
      <Today loaded={numbers} />
      <Income loaded={subscriptions} />
      <Errors loaded={problems} />
      <Totals loaded={milestones} onShow={api.show} />
      <Stores />
    </div>
  );
}
