import { Failed } from "@/components/admin/Failed";
import type { Subscriptions } from "@/lib/dashboard/overview/stats-api";
import { amountText, numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { Card } from "./Card";
import { Connect } from "./Connect";
import { Facts } from "./Facts";
import { isConnected, type Loaded } from "./use-reading";

const STEPS = [
  "In RevenueCat, open Project settings > API keys and make a new secret key: version V2, with the one permission charts_metrics:overview:read.",
  "In Supabase, open Edge Functions > Secrets. Save the key as REVENUECAT_STATS_KEY.",
  "Save the id of the project as REVENUECAT_PROJECT_ID. It stands in the address of the project in RevenueCat.",
];

/** What RevenueCat knows about money. */
export function Income({ loaded }: { loaded: Loaded<Subscriptions> }) {
  const { reading, error, load } = loaded;
  return (
    <Card id="income" title="Income" note="Last 28 days, before the stores take their share" width={4}>
      {error !== undefined && !reading && <Failed text={statsProblem(error, "RevenueCat")} onRetry={load} />}
      {reading && !isConnected(reading) && <Connect service="RevenueCat" steps={STEPS} />}
      {isConnected(reading) && <Figures {...reading.answer} />}
    </Card>
  );
}

function Figures({ active_subscriptions, active_trials, revenue, mrr, currency }: Subscriptions) {
  return (
    <>
      <p className="ad-figure-line">
        <strong>{amountText(revenue, currency)}</strong>
      </p>
      <Facts
        facts={[
          { label: "Each month", value: amountText(mrr, currency) },
          { label: "People who pay", value: numberText(active_subscriptions) },
          { label: "In the free trial", value: numberText(active_trials) },
        ]}
      />
    </>
  );
}
