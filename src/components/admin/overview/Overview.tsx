"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Head } from "@/components/admin/Head";
import { SecondStep } from "@/components/admin/SecondStep";
import { Edge } from "@/components/site/Edge";
import { createStatsApi } from "@/lib/dashboard/overview/stats-api";
import { loadArrivals } from "@/lib/plantai-admin";
import { From } from "./From";
import { Milestones } from "./Milestones";
import { Now } from "./Now";
import { Problems } from "./Problems";
import { Statement, type ToLook } from "./Statement";
import { Subscriptions } from "./Subscriptions";
import { isConnected, useReading } from "./use-reading";

/** How the app is doing, and what waits for the owner. */
export function Overview() {
  const { testers } = useAccess();
  const [toLook, setToLook] = useState<ToLook>();

  return (
    <>
      <Head>
        <h1 className="only-read">Overview</h1>
        <Statement testers={testers.all} hasFailed={testers.hasFailed} toLook={toLook} />
      </Head>
      <SecondStep what="the numbers of the app">
        <Numbers onLook={setToLook} />
      </SecondStep>
    </>
  );
}

function Numbers({ onLook }: { onLook: (toLook: ToLook) => void }) {
  const { server } = useAccess();
  const api = useMemo(() => createStatsApi(server), [server]);
  const milestones = useReading("milestones", api.milestones);
  const numbers = useReading("numbers", api.numbers);
  const subscriptions = useReading("subscriptions", api.subscriptions);
  const problems = useReading("problems", api.problems);
  const arrivals = useReading("arrivals", loadArrivals);

  const now = isConnected(numbers.reading) ? numbers.reading.answer : undefined;
  const open = isConnected(problems.reading) ? problems.reading.answer.length : 0;
  useEffect(() => {
    if (now) onLook({ people: now.people, reports: now.reports, problems: open });
  }, [now, open, onLook]);

  return (
    <>
      <div className="ad-in ad-parts">
        <Milestones loaded={milestones} onShow={api.show} />
        <Now loaded={numbers} />
        <From loaded={arrivals} />
      </div>
      <div className="ad-deep" data-ground="dark">
        <Edge />
        <div className="ad-in ad-two">
          <Subscriptions loaded={subscriptions} />
          <Problems loaded={problems} />
        </div>
      </div>
    </>
  );
}
