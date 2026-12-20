import assert from "node:assert/strict";
import { test } from "node:test";
import type { Offer, Person } from "../../../src/lib/dashboard/offers/offer.ts";
import {
  codeMessage,
  dayText,
  offerAction,
  offerOrigin,
  offerStatus,
  offerTitle,
  personName,
  personStatus,
} from "../../../src/lib/dashboard/offers/texts.ts";

const NOW = new Date(2026, 11, 18, 12);
const day = (year: number, month: number, date: number) => new Date(year, month - 1, date, 10);

const PERSON: Person = {
  email: "sara@example.com",
  usedAt: day(2026, 12, 2),
  endsAt: day(2027, 12, 2),
  endedAt: null,
  isAccountDeleted: false,
};
const OFFER: Offer = {
  id: "1",
  kind: "code",
  duration: "month",
  codeHint: "EFG",
  createdAt: day(2026, 12, 1),
  validUntil: day(2027, 3, 1),
  revokedAt: null,
  places: 1,
  people: [],
};
const GIFT: Offer = {
  ...OFFER,
  kind: "email",
  duration: "forever",
  codeHint: null,
  validUntil: null,
  people: [{ ...PERSON, usedAt: null, endsAt: null }],
};

test("texts: the day, in full", () => {
  assert.deepEqual(dayText(new Date(2026, 9, 1, 23, 59)), "October 1, 2026");
});

test("texts: what it gives and to whom", () => {
  assert.deepEqual(offerTitle(OFFER), "1 month for one person");
  const chosen: Offer = { ...OFFER, kind: "chosen", duration: "year" };
  assert.deepEqual(offerTitle(chosen), "1 year for one chosen person");
  assert.deepEqual(offerTitle({ ...chosen, places: 2 }), "1 year for 2 people");
  assert.deepEqual(offerTitle(GIFT), "Forever by email");
});

test("texts: when it was made, and the end of the code", () => {
  assert.deepEqual(offerOrigin(OFFER), "Code …EFG, made December 1, 2026");
  assert.deepEqual(offerOrigin(GIFT), "Made December 1, 2026");
});

test("texts: what can still happen with it", () => {
  assert.deepEqual(offerStatus(OFFER, NOW), "Can be used until March 1, 2027");
  assert.deepEqual(offerStatus(GIFT, NOW), "Starts when they sign in");
  const revoked = { ...OFFER, revokedAt: day(2026, 12, 5) };
  assert.deepEqual(offerStatus(revoked, NOW), "Revoked December 5, 2026");
  const ranOut = { ...OFFER, validUntil: day(2026, 12, 9) };
  assert.deepEqual(offerStatus(ranOut, NOW), "Ran out December 9, 2026");
  assert.deepEqual(offerStatus({ ...OFFER, people: [PERSON] }, NOW), null);
});

test("texts: one person", () => {
  const says = (over: Partial<Person>) => personStatus({ ...PERSON, ...over }, NOW);
  assert.deepEqual(says({ usedAt: null }), "Not used yet");
  assert.deepEqual(says({}), "Used December 2, 2026. Premium until December 2, 2027.");
  assert.deepEqual(says({ endsAt: new Date("2099-12-31T23:59:59Z") }), "Used December 2, 2026. Premium forever.");
  assert.deepEqual(says({ endsAt: day(2026, 12, 10) }), "Used December 2, 2026. Ended December 10, 2026.");
  assert.deepEqual(says({ endedAt: day(2026, 12, 4) }), "Used December 2, 2026. Ended December 4, 2026.");
  assert.deepEqual(personName(PERSON), "sara@example.com");
  const gone = { ...PERSON, email: null };
  const deleted = { ...gone, isAccountDeleted: true };
  assert.deepEqual(personName(deleted), "Account deleted");
  assert.deepEqual(personName(gone), "No address");
});

test("texts: the message for a friend, as the app looks for it", () => {
  // The app finds the code by the words in front of it: every sign counts.
  assert.deepEqual(
    codeMessage("GREEN-GFT34", "Plant AI"),
    'Your Plant AI Premium code: GREEN-GFT34. In the Android app, open Profile and tap "Have a code?".',
  );
});

test("texts: what can be done about it", () => {
  assert.deepEqual(offerAction(OFFER, NOW), "Revoke");
  const running = { ...OFFER, revokedAt: NOW, people: [PERSON] };
  assert.deepEqual(offerAction(running, NOW), "End it for people who used it");
  assert.deepEqual(offerAction({ ...OFFER, revokedAt: NOW }, NOW), null);
});
