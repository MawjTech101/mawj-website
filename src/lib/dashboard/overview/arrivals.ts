import { listOf, numberOf, objectOf, textOf } from "../reading.ts";

/** One link of ours, in the days that were asked for. */
export interface Arrivals {
  source: string;
  campaign: string;
  visits: number;
  /** How many went on to the App Store. */
  store: number;
}

/** The rows of the database function website_arrivals. */
export function readArrivals(rows: unknown): Arrivals[] {
  return listOf(rows).map((row) => {
    const { source, campaign, visits, store } = objectOf(row);
    return { source: textOf(source), campaign: textOf(campaign), visits: numberOf(visits), store: numberOf(store) };
  });
}

const SOURCES: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", facebook: "Facebook" };
/** Our accounts, as the links in their profiles name them. */
const CAMPAIGNS: Record<string, string> = { mawj: "Mawj", mohammad: "Mohammad", "plantai-en": "Plant AI", "plantai-ar": "Plant AI, Arabic" };

export const sourceName = (source: string): string => SOURCES[source] ?? source;

/** Empty for a link that does not say it. */
export const campaignName = (campaign: string): string => CAMPAIGNS[campaign] ?? campaign;
