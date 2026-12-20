import assert from "node:assert/strict";
import { test } from "node:test";
import {
  afterRevoking,
  isOver,
  matches,
  type Offer,
  openPlaces,
  readOffers,
  shownPeople,
} from "../../../src/lib/dashboard/offers/offer.ts";

const NOW = new Date("2026-12-18T12:00:00Z");

/** An entry as the server sends it. */
const entry = (over: Record<string, unknown> = {}) => ({
  id: "99999999-9999-4999-8999-999999999999",
  kind: "code",
  duration: "month",
  code_hint: "WG9",
  created_at: "2026-12-01T10:00:00.123456+00:00",
  valid_until: "2027-03-01T10:00:00+00:00",
  revoked_at: null,
  places: 1,
  people: [],
  ...over,
});
const person = (over: Record<string, unknown> = {}) => ({
  email: "sara@example.com",
  taken_at: "2026-12-02T10:00:00+00:00",
  ends_at: "2027-01-02T10:00:00+00:00",
  revoked_at: null,
  is_account_deleted: false,
  ...over,
});
const waiting = (email: string) => person({ email, taken_at: null, ends_at: null });
const offer = (over?: Record<string, unknown>): Offer => readOffers([entry(over)])[0];

const PAST = "2026-12-10T10:00:00+00:00";
const OPEN = offer();
const USED = offer({ people: [person()] });
const HALF_USED = offer({
  kind: "chosen",
  places: 2,
  people: [person(), waiting("omar@example.com")],
});
const ENDED = offer({ people: [person({ ends_at: PAST })] });
const RAN_OUT = offer({ valid_until: PAST });
const REVOKED = offer({ revoked_at: PAST });
const REVOKED_BUT_RUNNING = offer({ revoked_at: PAST, people: [person()] });
const GIFT_WAITS = offer({
  kind: "email",
  code_hint: null,
  valid_until: null,
  people: [waiting("lina@example.com")],
});

test("offers: an entry of the server", () => {
  assert.deepEqual(USED, {
    id: "99999999-9999-4999-8999-999999999999",
    kind: "code",
    duration: "month",
    codeHint: "WG9",
    createdAt: new Date("2026-12-01T10:00:00.123Z"),
    validUntil: new Date("2027-03-01T10:00:00Z"),
    revokedAt: null,
    places: 1,
    people: [
      {
        email: "sara@example.com",
        usedAt: new Date("2026-12-02T10:00:00Z"),
        endsAt: new Date("2027-01-02T10:00:00Z"),
        endedAt: null,
        isAccountDeleted: false,
      },
    ],
  });
});

test("offers: an answer that makes no sense is refused", () => {
  const odd: unknown[] = [
    null,
    {},
    [null],
    [entry({ id: 7 })],
    [entry({ kind: "toString" })],
    [entry({ duration: "week" })],
    [entry({ created_at: "yesterday" })],
    [entry({ created_at: null })],
    [entry({ places: "1" })],
    [entry({ people: null })],
    [entry({ people: [person({ email: 7 })] })],
  ];
  for (const answer of odd) {
    assert.throws(() => readOffers(answer), /odd answer/);
  }
});

test("offers: who can still use it", () => {
  const places = [OPEN, USED, HALF_USED, RAN_OUT, REVOKED, GIFT_WAITS].map((o) => openPlaces(o, NOW));
  assert.deepEqual(places, [1, 0, 1, 0, 0, 1]);
  // The last moment is over when it is there.
  assert.deepEqual(openPlaces(OPEN, new Date("2027-03-01T10:00:00Z")), 0);
});

test("offers: what is over", () => {
  for (const o of [ENDED, RAN_OUT, REVOKED, REVOKED_BUT_RUNNING]) {
    assert.deepEqual(isOver(o, NOW), true);
  }
  for (const o of [OPEN, USED, HALF_USED, GIFT_WAITS]) {
    assert.deepEqual(isOver(o, NOW), false);
  }
  const taken = offer({ people: [person({ revoked_at: PAST })] });
  assert.deepEqual(isOver(taken, NOW), true);
});

test("filter: every entry is in at least one of the three", () => {
  const all = {
    OPEN,
    USED,
    HALF_USED,
    ENDED,
    RAN_OUT,
    REVOKED,
    REVOKED_BUT_RUNNING,
    GIFT_WAITS,
  };
  const names = (filter: "all" | "active" | "used" | "over") =>
    Object.entries(all)
      .filter(([, o]) => matches(o, { filter, search: "" }, NOW))
      .map(([name]) => name);
  assert.deepEqual(names("all"), Object.keys(all));
  assert.deepEqual(names("active"), ["OPEN", "HALF_USED", "GIFT_WAITS"]);
  assert.deepEqual(names("used"), ["USED", "HALF_USED", "ENDED", "REVOKED_BUT_RUNNING"]);
  assert.deepEqual(names("over"), ["ENDED", "RAN_OUT", "REVOKED", "REVOKED_BUT_RUNNING"]);
});

test("search: a part of an address, whatever its case", () => {
  const found = (search: string, filter: "all" | "over" = "all") => matches(HALF_USED, { filter, search }, NOW);
  for (const search of ["omar", " OMAR@Example ", "sara@example.com", ""]) {
    assert.deepEqual(found(search), true, search);
  }
  assert.deepEqual([found("lina"), found("omar", "over")], [false, false]);
  const gone = offer({
    people: [person({ email: null, is_account_deleted: true })],
  });
  assert.deepEqual(matches(gone, { filter: "all", search: "a" }, NOW), false);
});

test("people: five of many, or those that were searched for", () => {
  const people = Array.from({ length: 12 }, (_, i) => waiting(`p${i}@example.com`));
  const many = offer({ kind: "chosen", places: 12, people });
  const emails = (search: string, isOpen = false) =>
    shownPeople(many, search, isOpen).map((p) => p.email?.split("@")[0]);
  assert.deepEqual(emails(""), ["p0", "p1", "p2", "p3", "p4"]);
  assert.deepEqual(emails("", true).length, 12);
  assert.deepEqual(emails("p1"), ["p1", "p10", "p11"]);
  assert.deepEqual(emails("p1", true).length, 12);
  // Six of six: a button for one more person would only be in the way.
  const six = offer({ kind: "chosen", places: 6, people: people.slice(0, 6) });
  assert.deepEqual(shownPeople(six, "", false).length, 6);
});

test("revoked: as the server has it after that", () => {
  const kept = afterRevoking(HALF_USED, NOW, false);
  assert.deepEqual(kept.revokedAt, NOW);
  assert.deepEqual(
    kept.people.map((p) => [p.email, p.endedAt]),
    [["sara@example.com", null]],
  );
  const later = new Date("2026-12-19T12:00:00Z");
  const ended = afterRevoking(kept, later, true);
  assert.deepEqual([ended.revokedAt, ended.people[0].endedAt], [NOW, later]);
  assert.deepEqual(HALF_USED.revokedAt, null);
});
