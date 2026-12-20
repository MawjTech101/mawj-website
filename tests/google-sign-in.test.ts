import assert from "node:assert/strict";
import { test } from "node:test";
import { isOurs } from "../src/lib/google-sign-in.ts";

const token = (claims: object) => `x.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.x`;

test("an account of our domain comes in", () => {
  assert.equal(isOurs(token({ hd: "mawjtech.com", email: "support@mawjtech.com", name: "Müller ~~ ??" })), true);
});

test("nobody else does, whatever the address says", () => {
  assert.equal(isOurs(token({ email: "somebody@gmail.com" })), false);
  assert.equal(isOurs(token({ email: "somebody@mawjtech.com" })), false);
  assert.equal(isOurs(token({ hd: "mawjtech.com.evil.example" })), false);
  assert.equal(isOurs("nonsense"), false);
});
