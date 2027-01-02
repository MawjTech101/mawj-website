import { Failed } from "@/components/admin/Failed";
import type { Numbers } from "@/lib/dashboard/overview/stats-api";
import { numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { Bars } from "./Bars";
import { Card } from "./Card";
import { Facts } from "./Facts";
import { isConnected, type Loaded } from "./use-reading";

/** Who has the app now, and with which plan. */
export function People({ loaded }: { loaded: Loaded<Numbers> }) {
  const numbers = isConnected(loaded.reading) ? loaded.reading.answer : undefined;
  return (
    <Card id="people" title="People in the app" note="Everybody who has opened it, as it is now" width={6}>
      {!numbers && loaded.error !== undefined && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {numbers && <Plans {...numbers} />}
    </Card>
  );
}

function Plans({ people, plans, plants, photos }: Numbers) {
  return (
    <>
      <p className="ad-figure-line">
        <strong>{numberText(people.accounts + people.guests)}</strong>
        {numberText(people.accounts)} with an account, {numberText(people.guests)} as a guest
      </p>
      <Bars
        headings={["Plan", "People"]}
        bars={[
          { name: "Free", values: [plans.free] },
          { name: "Free trial", values: [plans.trial] },
          { name: "Premium, paid", values: [plans.subscription] },
          { name: "Premium, a gift", values: [plans.gift] },
          ...(plans.test > 0 ? [{ name: "Test purchases", values: [plans.test] }] : []),
        ]}
      />
      <Facts
        facts={[
          { label: "Plants in their gardens", value: numberText(plants) },
          { label: "Photos of them", value: numberText(photos) },
        ]}
      />
    </>
  );
}
