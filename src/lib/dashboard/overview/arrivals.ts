import { listOf, numberOf, objectOf, textOf } from "../reading.ts";

/** One link of ours, since the first day. */
export interface Arrivals {
  source: string;
  campaign: string;
  visits: number;
  /** How many went on to the App Store. */
  store: number;
  visits7Days: number;
}

/** The rows of the database function website_arrivals. */
export function readArrivals(rows: unknown): Arrivals[] {
  return listOf(rows).map((row) => {
    const { source, campaign, visits, store, visits_7_days } = objectOf(row);
    return {
      source: textOf(source),
      campaign: textOf(campaign),
      visits: numberOf(visits),
      store: numberOf(store),
      visits7Days: numberOf(visits_7_days),
    };
  });
}

const NAMES: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn" };

export const sourceName = (source: string): string => NAMES[source] ?? source;

/** One place with its links, in the order of the list. */
export function bySource(all: readonly Arrivals[]): { source: string; links: Arrivals[] }[] {
  return [...new Set(all.map(({ source }) => source))].map((source) => ({ source, links: all.filter((one) => one.source === source) }));
}
