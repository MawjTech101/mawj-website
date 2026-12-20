import { ServerError } from "../server.ts";
import { afterRevoking, type Offer } from "./offer.ts";
import type { OfferPage, OffersApi } from "./offers-api.ts";
import { offerProblem } from "./texts.ts";

/** The list of codes and gifts, page by page, the newest first. */
export class OfferList {
  /** Called after every change. */
  onChange: () => void;

  #offers: readonly Offer[] | null = null;
  #next: string | null = null;
  #isLoading = false;
  #isReloading = false;
  #hasFailed = false;
  /** Goes up with every reload, so that an older answer is not used. */
  #round = 0;
  readonly #api: Pick<OffersApi, "list" | "revoke">;
  readonly #now: () => Date;

  constructor(api: Pick<OffersApi, "list" | "revoke">, { now = () => new Date(), onChange = () => {} } = {}) {
    this.#api = api;
    this.#now = now;
    this.onChange = onChange;
  }

  /** Null until the first page is there. */
  get offers(): readonly Offer[] | null {
    return this.#offers;
  }
  get hasMore(): boolean {
    return this.#next !== null;
  }
  get isLoading(): boolean {
    return this.#isLoading;
  }
  /** The last page that was asked for did not come. */
  get hasFailed(): boolean {
    return this.#hasFailed;
  }

  /** Reads the list from its start. What is there stays until then. */
  reload(): void {
    this.#round += 1;
    void this.#read(null);
  }

  /** Adds the next page, if there is one. */
  loadMore(): void {
    if (!this.#isLoading && this.#next !== null) void this.#read(this.#next);
  }

  /** After a failure. */
  retry(): void {
    if (this.hasMore) this.loadMore();
    else this.reload();
  }

  /**
   * Returns what went wrong, or null. The entry changes here as it did on the
   * server, so that the list keeps its place.
   */
  async revoke(offer: Offer, endsGifts: boolean): Promise<string | null> {
    try {
      await this.#api.revoke(offer.id, endsGifts);
    } catch (e) {
      if (!(e instanceof ServerError && e.code === "offer_not_found")) {
        return offerProblem(e, "Could not revoke it. Try again.");
      }
      this.reload();
      return null;
    }
    const revoked = afterRevoking(offer, this.#now(), endsGifts);
    this.#offers = this.#offers?.map((o) => (o.id === offer.id ? revoked : o)) ?? null;
    this.onChange();
    // The answer on its way may still have the entry as it was.
    if (this.#isReloading) this.reload();
    return null;
  }

  async #read(before: string | null): Promise<void> {
    const round = this.#round;
    this.#isLoading = true;
    this.#isReloading = before === null;
    this.#hasFailed = false;
    this.onChange();
    let page: OfferPage | null;
    try {
      page = await this.#api.list(before);
    } catch {
      page = null;
    }
    if (round !== this.#round) return;
    if (page) {
      this.#offers = joined(before === null ? [] : (this.#offers ?? []), page);
      this.#next = page.next;
    }
    this.#hasFailed = page === null;
    this.#isLoading = this.#isReloading = false;
    this.onChange();
  }
}

/** Two pages can overlap when something was made in between. */
function joined(offers: readonly Offer[], page: OfferPage): readonly Offer[] {
  const known = new Set(offers.map((offer) => offer.id));
  return [...offers, ...page.offers.filter((offer) => !known.has(offer.id))];
}
