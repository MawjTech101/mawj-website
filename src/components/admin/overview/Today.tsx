import { Failed } from "@/components/admin/Failed";
import type { Numbers } from "@/lib/dashboard/overview/stats-api";
import { numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { Card } from "./Card";
import { Facts } from "./Facts";
import { Meter } from "./Meter";
import { isConnected, type Loaded } from "./use-reading";

/** What has a limit, and what may need the owner. */
export function Today({ loaded }: { loaded: Loaded<Numbers> }) {
  const numbers = isConnected(loaded.reading) ? loaded.reading.answer : undefined;
  return (
    <Card id="today" title="Today" note="Since midnight UTC" width={4}>
      {!numbers && loaded.error !== undefined && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {numbers && (
        <>
          <Meter
            label="Free scans"
            value={numbers.free_scans.today}
            most={numbers.free_scans.stop}
            isWarning={numbers.free_scans.today >= numbers.free_scans.warning}
          />
          <Facts
            facts={[
              { label: "Photos refused", value: numberText(numbers.refused_photos_today) },
              { label: "Answers reported as wrong", value: numberText(numbers.reports), isWarning: numbers.reports > 0 },
            ]}
          />
        </>
      )}
    </Card>
  );
}
