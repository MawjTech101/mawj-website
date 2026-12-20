import { oddAnswer, type Server } from "../server.ts";
import { type Duration, type Kind, type Offer, readOffers } from "./offer.ts";

const FUNCTION = "promo-admin";

export interface NewOffer {
  kind: Kind;
  duration: Duration;
  /** Who may have it. Empty for a code that works for anybody. */
  emails: readonly string[];
  /** How long the code can be used, in days. Null for a gift by email. */
  validDays: number | null;
}

/** `next` gives the following page; null for the last one. */
export interface OfferPage {
  offers: Offer[];
  next: string | null;
}

export interface OffersApi {
  list(before: string | null): Promise<OfferPage>;
  /** The new code, which is in this answer and nowhere else. Null for a gift. */
  create(offer: NewOffer): Promise<string | null>;
  revoke(id: string, endGifts: boolean): Promise<void>;
}

export function createOffersApi(server: Server): OffersApi {
  return {
    async list(before) {
      const { offers, next } = await server.call(FUNCTION, {
        action: "list",
        ...(before === null ? {} : { before }),
      });
      if (next !== null && typeof next !== "string") return oddAnswer();
      try {
        return { offers: readOffers(offers), next };
      } catch {
        return oddAnswer();
      }
    },
    async create({ kind, duration, emails, validDays }) {
      const { id, code } = await server.call(FUNCTION, {
        action: "create",
        kind,
        duration,
        ...(emails.length === 0 ? {} : { emails }),
        ...(validDays === null ? {} : { valid_days: validDays }),
      });
      if (kind === "email" && typeof id === "string") return null;
      return typeof code === "string" ? code : oddAnswer();
    },
    async revoke(id, endGifts) {
      const body = { action: "revoke", id, end_gifts: endGifts };
      const { revoked } = await server.call(FUNCTION, body);
      if (revoked !== true) oddAnswer();
    },
  };
}
