import assert from "node:assert/strict";
import { test } from "node:test";
import { refusalOf } from "../refusal.ts";
import { createOffersApi } from "../../../src/lib/dashboard/offers/offers-api.ts";

const ENTRY = {
  id: "1",
  kind: "code",
  duration: "year",
  code_hint: "EFG",
  created_at: "2026-12-18T10:00:00Z",
  valid_until: "2027-03-18T10:00:00Z",
  revoked_at: null,
  places: 1,
  people: [],
};

function setup(answer: Record<string, unknown>) {
  const calls: unknown[] = [];
  const api = createOffersApi({
    call: (name, body) => {
      calls.push([name, body]);
      return Promise.resolve(answer);
    },
  });
  return { api, calls };
}

test("api: a page of the list, and the next one", async () => {
  const { api, calls } = setup({ offers: [ENTRY], next: "T1" });
  const { offers, next } = await api.list(null);
  assert.deepEqual([offers.length, offers[0].codeHint, next], [1, "EFG", "T1"]);
  await api.list("T1");
  assert.deepEqual(calls, [
    ["promo-admin", { action: "list" }],
    ["promo-admin", { action: "list", before: "T1" }],
  ]);
});

test("api: the code of what was made; a gift has none", async () => {
  const { api, calls } = setup({ id: "1", code: "AAAAA-BBBBB" });
  const code = await api.create({
    kind: "code",
    duration: "month",
    emails: [],
    validDays: 30,
  });
  assert.deepEqual(code, "AAAAA-BBBBB");
  const gift = setup({ id: "1" });
  const none = await gift.api.create({
    kind: "email",
    duration: "forever",
    emails: ["a@example.com"],
    validDays: null,
  });
  assert.deepEqual(none, null);
  assert.deepEqual(
    [...calls, ...gift.calls],
    [
      [
        "promo-admin",
        {
          action: "create",
          kind: "code",
          duration: "month",
          valid_days: 30,
        },
      ],
      [
        "promo-admin",
        {
          action: "create",
          kind: "email",
          duration: "forever",
          emails: ["a@example.com"],
        },
      ],
    ],
  );
});

test("api: revoking says whether it also ends", async () => {
  const { api, calls } = setup({ revoked: true });
  await api.revoke("1", true);
  assert.deepEqual(calls, [["promo-admin", { action: "revoke", id: "1", end_gifts: true }]]);
});

test("api: an odd answer is no success", async () => {
  const code = {
    kind: "code",
    duration: "month",
    emails: [],
    validDays: 30,
  } as const;
  const work: [Record<string, unknown>, (s: ReturnType<typeof setup>) => Promise<unknown>][] = [
    [{ offers: [{}], next: null }, (s) => s.api.list(null)],
    [{ offers: [], next: 7 }, (s) => s.api.list(null)],
    // Made, but its code is lost.
    [{ id: "1" }, (s) => s.api.create(code)],
    [{ id: "1", code: 7 }, (s) => s.api.create(code)],
    [{}, (s) => s.api.revoke("1", false)],
  ];
  for (const [answer, run] of work) {
    const e = await refusalOf(() => run(setup(answer)));
    assert.deepEqual([e.code, e.mayHaveWorked], ["odd_answer", true]);
  }
});
