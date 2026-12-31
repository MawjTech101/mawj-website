import { Failed } from "@/components/admin/Failed";
import { bySource, sourceName, type Arrivals } from "@/lib/dashboard/overview/arrivals";
import { numberText, statsProblem } from "@/lib/dashboard/overview/texts";
import { isConnected, type Loaded } from "./use-reading";

/** Which of our links people came by, and how many of them went on to the App Store. */
export function From({ loaded }: { loaded: Loaded<Arrivals[]> }) {
  const all = isConnected(loaded.reading) ? loaded.reading.answer : undefined;
  return (
    <section aria-labelledby="from">
      <header>
        <h2 id="from">Where people come from</h2>
        <small>Visits of the website by a link with utm_source in it</small>
      </header>
      {loaded.error !== undefined && !all && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {all?.length === 0 && <p>Nobody has come by one of your links yet.</p>}
      {all && all.length > 0 && (
        <div className="ad-facts">
          {bySource(all).map(({ source, links }) => (
            <div key={source}>
              <h3>{sourceName(source)}</h3>
              <dl>
                {links.map(({ campaign, visits, store, visits7Days }) => (
                  <div key={campaign}>
                    <dt>
                      {campaign || "Without a name"}
                      <small>
                        {numberText(store)} went on to the App Store, {numberText(visits7Days)} came in the last 7 days
                      </small>
                    </dt>
                    <dd>{numberText(visits)}</dd>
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
