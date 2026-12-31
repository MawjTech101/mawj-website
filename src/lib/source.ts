/** Where somebody comes from, as our own links say it: ?utm_source=instagram&utm_campaign=plantai-en */
export interface Source {
  source: string;
  campaign: string;
}

/** Plant AI in the App Store. */
export const APP_STORE_URL = "https://apps.apple.com/app/id6791513337";

/**
 * Our number at Apple. With it, App Store Connect shows the downloads of every campaign (Analytics, Acquisition,
 * Campaigns). Without it the link only leads to the store.
 */
const APPLE_PROVIDER = "";

const NAME = /^[a-z0-9][a-z0-9_-]{0,29}$/;

const nameIn = (params: URLSearchParams, key: string) => {
  const name = params.get(key)?.trim().toLowerCase() ?? "";
  return NAME.test(name) ? name : "";
};

/** Null when the address does not say it, or not in the way of our links. */
export function sourceOf(search: string): Source | null {
  const params = new URLSearchParams(search);
  const source = nameIn(params, "utm_source");
  return source ? { source, campaign: nameIn(params, "utm_campaign") } : null;
}

/** The address of the store that tells Apple which of our links somebody came by. Apple allows 40 signs. */
export function storeAddress(from: Source | null, provider = APPLE_PROVIDER): string {
  if (!from || !provider) return APP_STORE_URL;
  const campaign = [from.source, from.campaign].filter(Boolean).join("-").slice(0, 40);
  return `${APP_STORE_URL}?${new URLSearchParams({ pt: provider, ct: campaign, mt: "8" })}`;
}
