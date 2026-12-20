import assert from "node:assert/strict";
import { test } from "node:test";
import { addressesIn, addressProblem } from "../../../src/lib/dashboard/offers/addresses.ts";

test("addresses: a pasted list, however it is written", () => {
  const lists = [
    "a@example.com b@example.com",
    "a@example.com, b@example.com,",
    "a@example.com;b@example.com",
    " a@example.com\r\n\r\n b@example.com\t",
    "Sara Ali <a@example.com>, Omar <b@example.com>",
    '"Ali, Sara" <a@example.com>; <b@example.com>',
    "Sara <a@example.com> b@example.com",
  ];
  for (const list of lists) {
    assert.deepEqual(addressesIn(list), ["a@example.com", "b@example.com"], list);
  }
  assert.deepEqual(addressesIn("  \n "), []);
});

test("addresses: each of them once", () => {
  assert.deepEqual(addressesIn("a@example.com, A@Example.com, b@example.com, a@example.com"), [
    "a@example.com",
    "b@example.com",
  ]);
});

test("addresses: a word that is no address is not lost", () => {
  // The owner has to see it, or somebody would be left out.
  assert.deepEqual(addressesIn("sara, a@example.com"), ["sara", "a@example.com"]);
  assert.deepEqual(addressesIn("sara@ example.com"), ["sara@", "example.com"]);
  assert.deepEqual(addressesIn("Sara <sara>"), ["sara"]);
});

test("addresses: what is wrong with the list", () => {
  const many = (count: number) => Array.from({ length: count }, (_, i) => `p${i}@example.com`);
  assert.deepEqual(addressProblem([], "chosen"), "Enter an email address");
  assert.deepEqual(addressProblem(many(50), "chosen"), null);
  assert.deepEqual(addressProblem(many(51), "chosen"), "Use 50 addresses or fewer");
  assert.deepEqual(addressProblem(many(1), "email"), null);
  assert.deepEqual(addressProblem(many(2), "email"), "Use one address");
  assert.deepEqual(
    addressProblem(["a@example.com", "sara@example"], "chosen"),
    "sara@example: This is not an email address.",
  );
});
