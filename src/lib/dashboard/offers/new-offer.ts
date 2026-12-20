import { ServerError } from "../server.ts";
import { somethingWrongText } from "../words.ts";
import { addressesIn, addressProblem, wrongAddress } from "./addresses.ts";
import type { Duration, Kind } from "./offer.ts";
import type { OffersApi } from "./offers-api.ts";
import { offerProblem } from "./texts.ts";

/** What was chosen and typed on the page "New code". */
export interface Answers {
  kind: Kind;
  duration: Duration;
  validDays: number;
  addresses: string;
}

export type Outcome = { made: { code: string | null } } | { addressProblem: string } | { problem: string };

/** Makes it, or says what is wrong. */
export async function makeOffer(
  api: Pick<OffersApi, "create">,
  { kind, duration, validDays, addresses }: Answers,
): Promise<Outcome> {
  const emails = kind === "code" ? [] : addressesIn(addresses);
  const wrong = kind === "code" ? null : addressProblem(emails, kind);
  if (wrong !== null) return { addressProblem: wrong };
  try {
    const code = await api.create({
      kind,
      duration,
      emails,
      validDays: kind === "email" ? null : validDays,
    });
    return { made: { code } };
  } catch (e) {
    if (e instanceof ServerError && e.code === "invalid_email") {
      return { addressProblem: wrongAddress(emails[e.index ?? -1]) };
    }
    return { problem: problemOf(e, kind) };
  }
}

function problemOf(error: unknown, kind: Kind): string {
  if (!(error instanceof ServerError && error.mayHaveWorked)) {
    return offerProblem(error, somethingWrongText);
  }
  const look = "No clear answer from the server. Look at the list before you try again";
  return kind === "email" ? `${look}.` : `${look}: if there is a new code, revoke it and make another one.`;
}
