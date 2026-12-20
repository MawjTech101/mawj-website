import assert from "node:assert/strict";
import { test } from "node:test";
import { ServerError } from "../../../src/lib/dashboard/server.ts";
import type { Offer } from "../../../src/lib/dashboard/offers/offer.ts";
import { OfferList } from "../../../src/lib/dashboard/offers/offer-list.ts";
import type { OfferPage } from "../../../src/lib/dashboard/offers/offers-api.ts";

const NOW = new Date("2026-12-18T12:00:00Z");
const offer = (id: string): Offer => ({
  id,
  kind: "code",
  duration: "month",
  codeHint: "EFG",
  createdAt: NOW,
  validUntil: new Date("2027-03-18T12:00:00Z"),
  revokedAt: null,
  places: 1,
  people: [],
});
const page = (ids: string, next: string | null = null): OfferPage => ({
  offers: [...ids].map(offer),
  next,
});

interface Read {
  before: string | null;
  answer: (page: OfferPage) => Promise<void>;
  fail: () => Promise<void>;
}

/** A list whose reads are answered by hand, in any order. */
function setup() {
  const reads: Read[] = [];
  const revoked: [string, boolean][] = [];
  let failure: ServerError | null = null;
  const settled = () => new Promise<void>((done) => setTimeout(done));
  const read = (before: string | null) =>
    new Promise<OfferPage>((resolve, reject) => {
      reads.push({
        before,
        answer: (page) => {
          resolve(page);
          return settled();
        },
        fail: () => {
          reject(new ServerError("unreachable"));
          return settled();
        },
      });
    });
  const list = new OfferList(
    {
      list: read,
      revoke: (id, endGifts) => {
        revoked.push([id, endGifts]);
        return failure ? Promise.reject(failure) : Promise.resolve();
      },
    },
    { now: () => NOW },
  );
  return {
    list,
    reads,
    revoked,
    ids: () => list.offers?.map((o) => o.id).join("") ?? null,
    failRevoking: (code: string) => (failure = new ServerError(code)),
  };
}

test("list: page after page, and then no more", async () => {
  const { list, reads, ids } = setup();
  assert.deepEqual([ids(), list.hasMore], [null, false]);
  list.reload();
  await reads[0].answer(page("ab", "T1"));
  assert.deepEqual([ids(), list.hasMore, list.isLoading], ["ab", true, false]);
  list.loadMore();
  list.loadMore();
  assert.deepEqual(
    reads.map((r) => r.before),
    [null, "T1"],
  );
  await reads[1].answer(page("c"));
  assert.deepEqual([ids(), list.hasMore], ["abc", false]);
  list.loadMore();
  assert.deepEqual(reads.length, 2);
});

test("list: whoever shows it hears of every change", async () => {
  const { list, reads } = setup();
  const seen: boolean[] = [];
  list.onChange = () => seen.push(list.isLoading);
  list.reload();
  await reads[0].answer(page("a"));
  assert.deepEqual(seen, [true, false]);
});

test("list: a page that does not come can be asked for again", async () => {
  const { list, reads, ids } = setup();
  list.reload();
  await reads[0].fail();
  assert.deepEqual([ids(), list.hasFailed], [null, true]);
  list.retry();
  await reads[1].answer(page("a", "T1"));
  list.loadMore();
  await reads[2].fail();
  // What is there stays.
  assert.deepEqual([ids(), list.hasFailed, list.hasMore], ["a", true, true]);
  list.retry();
  await reads[3].answer(page("b"));
  assert.deepEqual([ids(), list.hasFailed], ["ab", false]);
  assert.deepEqual(reads[3].before, "T1");
});

test("list: an entry that comes twice is shown once", async () => {
  const { list, reads, ids } = setup();
  list.reload();
  await reads[0].answer(page("ab", "T1"));
  list.loadMore();
  await reads[1].answer(page("bc"));
  assert.deepEqual(ids(), "abc");
});

test("list: an answer from before a reload is not used", async () => {
  const { list, reads, ids } = setup();
  list.reload();
  list.reload();
  await reads[1].answer(page("n"));
  await reads[0].answer(page("o"));
  assert.deepEqual([ids(), list.isLoading], ["n", false]);
});

test("revoke: the entry changes in its place", async () => {
  const { list, reads, revoked, ids } = setup();
  list.reload();
  await reads[0].answer(page("abc"));
  assert.deepEqual(await list.revoke(offer("b"), false), null);
  assert.deepEqual([ids(), revoked, reads.length], ["abc", [["b", false]], 1]);
  assert.deepEqual(
    list.offers?.map((o) => o.revokedAt),
    [null, NOW, null],
  );
});

test("revoke: a list that is being read is read once more", async () => {
  // The answer on its way may still have the entry as it was.
  const { list, reads } = setup();
  list.reload();
  await reads[0].answer(page("a", "T1"));
  list.loadMore();
  assert.deepEqual(await list.revoke(offer("a"), false), null);
  assert.deepEqual(reads.length, 2);
  list.reload();
  assert.deepEqual(await list.revoke(offer("a"), true), null);
  assert.deepEqual(reads.length, 4);
});

test("revoke: what went wrong", async () => {
  const { list, reads, failRevoking } = setup();
  list.reload();
  await reads[0].answer(page("a"));
  failRevoking("unreachable");
  assert.deepEqual(
    await list.revoke(offer("a"), false),
    "The server could not be reached. Check your connection, or try again in a few minutes.",
  );
  failRevoking("internal");
  assert.deepEqual(await list.revoke(offer("a"), false), "Could not revoke it. Try again.");
  assert.deepEqual(list.offers?.[0].revokedAt, null);
  // Not there any more: the list is out of date.
  failRevoking("offer_not_found");
  assert.deepEqual(await list.revoke(offer("a"), false), null);
  assert.deepEqual(reads.length, 2);
});
