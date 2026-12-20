import { Failed } from "@/components/admin/Failed";
import type { Numbers } from "@/lib/dashboard/overview/stats-api";
import { numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { isConnected, type Loaded } from "./use-reading";

interface Fact {
  label: string;
  value: number;
  note?: string;
  isWarning?: boolean;
}

const TIME = new Intl.DateTimeFormat("en-GB", { timeStyle: "short" });

function groupsOf(n: Numbers): { title: string; facts: Fact[] }[] {
  const { today, warning, stop } = n.free_scans;
  const isMany = today >= warning;
  return [
    {
      title: "People",
      facts: [
        { label: "With an account", value: n.people.accounts },
        { label: "As a guest", value: n.people.guests },
        { label: "New in 7 days", value: n.people.new },
      ],
    },
    {
      title: "Plans",
      facts: [
        { label: "Free", value: n.plans.free },
        { label: "Trial", value: n.plans.trial },
        { label: "Premium, paid", value: n.plans.subscription },
        { label: "Premium, a gift", value: n.plans.gift },
        ...(n.plans.test > 0 ? [{ label: "Test purchases", value: n.plans.test }] : []),
      ],
    },
    {
      title: "This month",
      facts: [
        { label: "Plants identified", value: n.month.identified },
        { label: "Diagnoses", value: n.month.diagnosed },
        { label: "Answers of Plant Doctor", value: n.month.answers },
      ],
    },
    {
      title: "Saved in the app",
      facts: [
        { label: "Plants", value: n.plants },
        { label: "Photos", value: n.photos },
      ],
    },
    {
      title: "Worth a look",
      facts: [
        {
          label: "Free scans today",
          value: today,
          note: isMany
            ? `More than your warning, ${numberText(warning)}. They stop at ${numberText(stop)}.`
            : `They stop at ${numberText(stop)}`,
          isWarning: isMany,
        },
        { label: "Photos refused today", value: n.refused_photos_today },
        { label: "Answers reported as wrong", value: n.reports, isWarning: n.reports > 0 },
      ],
    },
  ];
}

/** Our own counts, as they are now. */
export function Now({ loaded }: { loaded: Loaded<Numbers> }) {
  const reading = isConnected(loaded.reading) ? loaded.reading : undefined;
  return (
    <section id="now" aria-labelledby="now-title">
      <header>
        <h2 id="now-title">Right now</h2>
        {reading && <small>Counted at {TIME.format(reading.readAt)}. Days begin at midnight UTC.</small>}
      </header>
      {loaded.error !== undefined && !reading && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {reading && (
        <div className="ad-facts">
          {groupsOf(reading.answer).map(({ title, facts }) => (
            <div key={title}>
              <h3>{title}</h3>
              <dl>
                {facts.map(({ label, value, note, isWarning }) => (
                  <div key={label} data-zero={value === 0 || undefined} data-warning={isWarning || undefined}>
                    <dt>
                      {label}
                      {note && <small>{note}</small>}
                    </dt>
                    <dd>{numberText(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
