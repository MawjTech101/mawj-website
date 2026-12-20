import assert from "node:assert/strict";
import { test } from "node:test";
import { isAddress, readTesters, toAddresses, toCsv } from "../src/lib/testers.ts";

const row = {
  id: "a1",
  app: "plant-ai",
  platform: "android",
  email: "one@example.com",
  language: "en",
  status: "new",
  created_at: "2026-12-20T09:30:00+00:00",
};
const [one] = readTesters([row]);

test("an address with a slip in it is noticed before it is sent", () => {
  for (const good of ["a@b.co", "first.last+plants@mail.example.com"]) assert.ok(isAddress(good), good);
  for (const bad of ["", "a", "a@b", "a@b.", "a@.b", "a b@c.de", "a@b.de,c@d.ef", "a@@b.de", `${"a".repeat(250)}@b.de`]) {
    assert.ok(!isAddress(bad), bad);
  }
});

test("the list is read as it comes from the database", () => {
  assert.deepEqual(one, {
    id: "a1",
    platform: "android",
    email: "one@example.com",
    language: "en",
    status: "new",
    createdAt: "2026-12-20T09:30:00+00:00",
  });
  assert.deepEqual(readTesters([]), []);
});

test("an entry that cannot be read stops the list, nobody goes missing in silence", () => {
  for (const broken of [null, {}, { ...row, platform: "web" }, { ...row, status: "gone" }, { ...row, created_at: "soon" }]) {
    assert.throws(() => readTesters([row, broken]));
  }
  assert.throws(() => readTesters({ message: "no" }));
});

test("addresses are separated by commas, as the Play Console takes them", () => {
  assert.equal(toAddresses([one, { ...one, email: "two@example.com" }]), "one@example.com,two@example.com");
});

test("the spreadsheet has a head, one line for each person, and no cell that calculates", () => {
  const lines = toCsv([one, { ...one, email: '=1+1"@example.com', status: "invited" }]).split("\r\n");
  assert.deepEqual(lines, [
    '"email","phone","language","status","signed up on"',
    '"one@example.com","android","en","new","2026-12-20"',
    `"'=1+1""@example.com","android","en","invited","2026-12-20"`,
  ]);
});
