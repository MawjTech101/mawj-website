import { dateOf, listOf, objectOf, odd, oneOf, orNull, textOf } from "../reading.ts";

/** Premium that an admin has given away, as the list shows it. */

const KINDS = ["code", "chosen", "email"] as const;
const DURATIONS = ["month", "year", "forever"] as const;

/**
 * `code` works once, for whoever is first. `chosen` works once for each of some
 * addresses. `email` has no code: the account with the address has Premium.
 */
export type Kind = (typeof KINDS)[number];
export type Duration = (typeof DURATIONS)[number];

/** Somebody who has used it, or still may. */
export interface Person {
  /** Null after the account was deleted. */
  email: string | null;
  usedAt: Date | null;
  endsAt: Date | null;
  /** When an admin ended this gift. */
  endedAt: Date | null;
  isAccountDeleted: boolean;
}

export interface Offer {
  id: string;
  kind: Kind;
  duration: Duration;
  /** The last three signs of the code. The code itself is stored nowhere. */
  codeHint: string | null;
  createdAt: Date;
  /** The last moment to use a code. A gift by email has none. */
  validUntil: Date | null;
  revokedAt: Date | null;
  /** For how many people it was made. */
  places: number;
  people: readonly Person[];
}

export type Filter = "all" | "active" | "used" | "over";

/** What is looked for in the list. */
export interface Query {
  filter: Filter;
  /** A part of an email address. */
  search: string;
}

/** More people than this are shown only when asked for. */
const PEOPLE_SHOWN = 5;

/** How many people can still use it. */
export function openPlaces(offer: Offer, now: Date): number {
  const hasRunOut = offer.validUntil !== null && offer.validUntil <= now;
  if (offer.revokedAt || hasRunOut) return 0;
  return offer.places - offer.people.filter((p) => p.usedAt).length;
}

/** Whether somebody has Premium from it now. */
export const isRunning = (offer: Offer, now: Date): boolean =>
  offer.people.some((p) => p.usedAt && !p.endedAt && p.endsAt !== null && p.endsAt > now);

/** Whether nothing more is to be expected of it. */
export const isOver = (offer: Offer, now: Date): boolean =>
  offer.revokedAt !== null || (openPlaces(offer, now) === 0 && !isRunning(offer, now));

const plain = (text: string) => text.trim().toLowerCase();

const isFound = (person: Person, search: string): boolean =>
  person.email?.toLowerCase().includes(plain(search)) ?? false;

const FILTERS: Record<Filter, (offer: Offer, now: Date) => boolean> = {
  all: () => true,
  active: (offer, now) => openPlaces(offer, now) > 0,
  used: (offer) => offer.people.some((p) => p.usedAt),
  over: isOver,
};

/** An entry can be found by more than one filter, such as used and over. */
export const matches = (offer: Offer, { filter, search }: Query, now: Date): boolean =>
  FILTERS[filter](offer, now) && (plain(search) === "" || offer.people.some((p) => isFound(p, search)));

/** The people to show: all, or those searched for, or the first few. */
export function shownPeople({ people }: Offer, search: string, isOpen: boolean): readonly Person[] {
  if (isOpen) return people;
  if (plain(search) !== "") return people.filter((p) => isFound(p, search));
  // A button for a single person would take as much room as the person.
  return people.length <= PEOPLE_SHOWN + 1 ? people : people.slice(0, PEOPLE_SHOWN);
}

/** The same entry as the server has it after it was revoked at that time. */
export const afterRevoking = (offer: Offer, at: Date, endsGifts: boolean): Offer => ({
  ...offer,
  revokedAt: offer.revokedAt ?? at,
  // Who has not used it is forgotten.
  people: offer.people
    .filter((p) => p.usedAt)
    .map((p) => ({
      ...p,
      endedAt: endsGifts ? (p.endedAt ?? at) : p.endedAt,
    })),
});

/** The entries in an answer of the server. Throws when they make no sense. */
export function readOffers(answer: unknown): Offer[] {
  return listOf(answer).map((item) => {
    const entry = objectOf(item);
    return {
      id: textOf(entry.id),
      kind: oneOf(KINDS, entry.kind),
      duration: oneOf(DURATIONS, entry.duration),
      codeHint: orNull(textOf, entry.code_hint),
      createdAt: dateOf(entry.created_at),
      validUntil: orNull(dateOf, entry.valid_until),
      revokedAt: orNull(dateOf, entry.revoked_at),
      places: typeof entry.places === "number" ? entry.places : odd(),
      people: listOf(entry.people).map(readPerson),
    };
  });
}

function readPerson(item: unknown): Person {
  const person = objectOf(item);
  return {
    email: orNull(textOf, person.email),
    usedAt: orNull(dateOf, person.taken_at),
    endsAt: orNull(dateOf, person.ends_at),
    endedAt: orNull(dateOf, person.revoked_at),
    isAccountDeleted: person.is_account_deleted === true,
  };
}
