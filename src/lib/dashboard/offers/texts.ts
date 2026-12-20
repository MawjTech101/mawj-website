import { type Duration, isOver, isRunning, type Offer, openPlaces, type Person } from "./offer.ts";
import { ServerError } from "../server.ts";
import { unreachableText } from "../words.ts";

/** "Forever" is a date as well: the last day of 2099. */
const FOREVER_YEAR = 2099;

const DAY = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

/** `October 1, 2026`, in the time of this PC. */
export const dayText = (date: Date): string => DAY.format(date);

export const DURATION_TEXTS: Record<Duration, string> = {
  month: "1 month",
  year: "1 year",
  forever: "Forever",
};

/** Such as "1 month for one person". */
export function offerTitle({ kind, duration, places }: Offer): string {
  const time = DURATION_TEXTS[duration];
  if (kind === "email") return `${time} by email`;
  if (kind === "code") return `${time} for one person`;
  return places === 1 ? `${time} for one chosen person` : `${time} for ${places} people`;
}

/** When it was made, and the last signs of the code to tell it from others. */
export function offerOrigin({ codeHint, createdAt }: Offer): string {
  const day = dayText(createdAt);
  return codeHint === null ? `Made ${day}` : `Code …${codeHint}, made ${day}`;
}

/** What can still happen with it, or null when everybody has used it. */
export function offerStatus(offer: Offer, now: Date): string | null {
  if (offer.revokedAt) return `Revoked ${dayText(offer.revokedAt)}`;
  const end = offer.validUntil;
  if (openPlaces(offer, now) > 0) {
    return end ? `Can be used until ${dayText(end)}` : "Starts when they sign in";
  }
  const isUsed = offer.people.some((p) => p.usedAt);
  return end && !isUsed ? `Ran out ${dayText(end)}` : null;
}

export const personName = ({ email, isAccountDeleted }: Person): string =>
  email ?? (isAccountDeleted ? "Account deleted" : "No address");

export function personStatus(person: Person, now: Date): string {
  const { usedAt, endsAt, endedAt } = person;
  if (!usedAt) return "Not used yet";
  const used = `Used ${dayText(usedAt)}.`;
  if (endedAt) return `${used} Ended ${dayText(endedAt)}.`;
  if (!endsAt) return used;
  if (endsAt <= now) return `${used} Ended ${dayText(endsAt)}.`;
  return endsAt.getUTCFullYear() >= FOREVER_YEAR
    ? `${used} Premium forever.`
    : `${used} Premium until ${dayText(endsAt)}.`;
}

/** What the button of the entry says. Null when there is nothing left to do. */
export function offerAction(offer: Offer, now: Date): string | null {
  if (!isOver(offer, now)) return "Revoke";
  // A revoked one can still be ended for those who have it.
  return isRunning(offer, now) ? "End it for people who used it" : null;
}

/**
 * What goes to the friend. The app finds the code by the words in front of it, so
 * not a sign of this may change without the app (lib/features/codes there).
 */
export const codeMessage = (code: string, appName: string): string =>
  `Your ${appName} Premium code: ${code}. ` + 'In the Android app, open Profile and tap "Have a code?".';

/** What to say about a request that failed. */
export function offerProblem(error: unknown, otherwise: string): string {
  switch (error instanceof ServerError ? error.code : "") {
    case "email_confirmation_off":
      return (
        "New email addresses are not checked at the moment, so anybody " +
        'could take this gift. Turn on "Confirm email" in Supabase first, ' +
        "under Authentication > Sign In / Providers > Email."
      );
    case "auth_unavailable":
      return "Please try again.";
    case "unreachable":
      return unreachableText;
    default:
      return otherwise;
  }
}
