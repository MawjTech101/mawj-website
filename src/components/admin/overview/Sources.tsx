import { Failed } from "@/components/admin/Failed";
import { campaignName, sourceName, type Arrivals } from "@/lib/dashboard/overview/arrivals";
import { statsProblem } from "@/lib/dashboard/overview/texts";
import { Bars } from "./Bars";
import { Card } from "./Card";
import { isConnected, type Loaded } from "./use-reading";

/** More links than this would only make the page long. */
const MOST = 8;

/** Which of our links people came by, and how many of them went on to the App Store. */
export function Sources({ loaded, length }: { loaded: Loaded<Arrivals[]>; length: number }) {
  const all = isConnected(loaded.reading) ? loaded.reading.answer : undefined;
  return (
    <Card id="sources" title="Where people come from" note={`Clicks on your links in the last ${length} days`} width={6}>
      {!all && loaded.error !== undefined && <Failed text={statsProblem(loaded.error)} onRetry={loaded.load} />}
      {all?.length === 0 && <p className="ad-none">Nobody has come by one of your links in this time.</p>}
      {all && all.length > 0 && (
        <Bars
          headings={["Link", "Visits", "App Store"]}
          bars={all.slice(0, MOST).map(({ source, campaign, visits, store }) => ({
            name: sourceName(source),
            note: campaignName(campaign),
            values: [visits, store],
          }))}
        />
      )}
    </Card>
  );
}
