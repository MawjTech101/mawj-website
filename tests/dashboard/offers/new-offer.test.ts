import assert from "node:assert/strict";
import { test } from "node:test";
import { ServerError } from "../../../src/lib/dashboard/server.ts";
import { type Answers, makeOffer } from "../../../src/lib/dashboard/offers/new-offer.ts";
import type { NewOffer } from "../../../src/lib/dashboard/offers/offers-api.ts";

const ANSWERS: Answers = {
  kind: "code",
  duration: "month",
  validDays: 90,
  addresses: "",
};
const CODE = "AAAAA-BBBBB";

async function make(over: Partial<Answers>, failure?: ServerError) {
  const sent: NewOffer[] = [];
  const api = {
    create: (offer: NewOffer) => {
      sent.push(offer);
      return failure ? Promise.reject(failure) : Promise.resolve(offer.kind === "email" ? null : CODE);
    },
  };
  const outcome = await makeOffer(api, { ...ANSWERS, ...over });
  return { outcome, sent };
}

test("new: a code, a code for chosen people, a gift", async () => {
  const code = await make({ addresses: "left@example.com" });
  assert.deepEqual(code.outcome, { made: { code: CODE } });
  assert.deepEqual(code.sent, [{ kind: "code", duration: "month", emails: [], validDays: 90 }]);
  const chosen = await make({
    kind: "chosen",
    duration: "year",
    validDays: 30,
    addresses: "Sara <a@example.com>, b@example.com",
  });
  assert.deepEqual(chosen.sent, [
    {
      kind: "chosen",
      duration: "year",
      emails: ["a@example.com", "b@example.com"],
      validDays: 30,
    },
  ]);
  const gift = await make({ kind: "email", addresses: "a@example.com" });
  assert.deepEqual(gift.outcome, { made: { code: null } });
  assert.deepEqual(gift.sent, [
    {
      kind: "email",
      duration: "month",
      emails: ["a@example.com"],
      validDays: null,
    },
  ]);
});

test("new: wrong addresses are not sent", async () => {
  const { outcome, sent } = await make({ kind: "chosen", addresses: "sara" });
  assert.deepEqual(outcome, {
    addressProblem: "sara: This is not an email address.",
  });
  assert.deepEqual(sent, []);
});

test("new: an address that only the server finds wrong", async () => {
  const { outcome } = await make(
    { kind: "chosen", addresses: "a@example.com b@exam_ple.com" },
    new ServerError("invalid_email", { index: 1 }),
  );
  assert.deepEqual(outcome, {
    addressProblem: "b@exam_ple.com: This is not an email address.",
  });
});

test("new: without a clear answer it may have been made", async () => {
  const failure = new ServerError("unreachable", { mayHaveWorked: true });
  const look = "No clear answer from the server. Look at the list before you try again";
  assert.deepEqual((await make({}, failure)).outcome, {
    problem: `${look}: if there is a new code, revoke it and make another one.`,
  });
  const gift = { kind: "email", addresses: "a@example.com" } as const;
  assert.deepEqual((await make(gift, failure)).outcome, { problem: `${look}.` });
});

test("new: why the server did not make it", async () => {
  const says = async (code: string) => (await make({}, new ServerError(code))).outcome;
  assert.deepEqual(await says("email_confirmation_off"), {
    problem:
      'New email addresses are not checked at the moment, so anybody could take this gift. Turn on "Confirm email" in Supabase first, under Authentication > Sign In / Providers > Email.',
  });
  assert.deepEqual(await says("auth_unavailable"), {
    problem: "Please try again.",
  });
  assert.deepEqual(await says("invalid_request"), {
    problem: "Something went wrong. Try again.",
  });
});
