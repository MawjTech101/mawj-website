import { Failed } from "@/components/admin/Failed";
import type { Subscriptions as Answer } from "@/lib/dashboard/overview/stats-api";
import { amountText, numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { Connect } from "./Connect";
import { isConnected, type Loaded } from "./use-reading";

const STEPS = [
  "In RevenueCat, open Project settings > API keys and make a new secret key: version V2, with the one permission charts_metrics:overview:read.",
  "In Supabase, open Edge Functions > Secrets. Save the key as REVENUECAT_STATS_KEY.",
  "Save the id of the project as REVENUECAT_PROJECT_ID. It stands in the address of the project in RevenueCat.",
];

/** What RevenueCat knows about money. */
export function Subscriptions({ loaded }: { loaded: Loaded<Answer> }) {
  const { reading, error, load } = loaded;
  return (
    <section aria-labelledby="money">
      <h2 id="money">Income</h2>
      {error !== undefined && !reading && <Failed text={statsProblem(error, "RevenueCat")} onRetry={load} />}
      {reading && !isConnected(reading) && <Connect text="Connect RevenueCat, and what the app earns stands here." steps={STEPS} />}
      {isConnected(reading) && <Figures {...reading.answer} />}
    </section>
  );
}

function Figures({ active_subscriptions, active_trials, revenue, mrr, currency }: Answer) {
  const rest = [
    ["Each month", amountText(mrr, currency)],
    ["People who pay", numberText(active_subscriptions)],
    ["In the free trial", numberText(active_trials)],
  ];
  return (
    <>
      <p className="ad-income">
        <strong>{amountText(revenue, currency)}</strong> in the last 28 days, before the stores take their share
      </p>
      <dl className="ad-rows">
        {rest.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
