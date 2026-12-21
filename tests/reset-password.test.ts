import assert from "node:assert/strict";
import { test } from "node:test";
import { MIN_LENGTH, checkPasswords, explainFailure, readLink } from "../src/lib/reset-password.ts";

const NOW = 1_800_000_000_000;
const later = Math.floor(NOW / 1000) + 3600;
const good = `#access_token=aaa.bbb.ccc&expires_at=${later}&expires_in=3600&refresh_token=rrr&token_type=bearer&type=recovery`;

test("a good link gives both tokens", () => {
  assert.deepEqual(readLink(good, "", NOW), { kind: "recovery", accessToken: "aaa.bbb.ccc", refreshToken: "rrr" });
});

test("a link without the recovery type is not accepted", () => {
  assert.deepEqual(readLink(good.replace("type=recovery", "type=signup"), "", NOW), { kind: "expired" });
  assert.deepEqual(readLink(good.replace("&type=recovery", ""), "", NOW), { kind: "expired" });
});

test("a missing token is not accepted", () => {
  assert.deepEqual(readLink(`#access_token=aaa&type=recovery`, "", NOW), { kind: "expired" });
  assert.deepEqual(readLink(`#refresh_token=rrr&type=recovery`, "", NOW), { kind: "expired" });
  assert.deepEqual(readLink("#access_token=&refresh_token=&type=recovery", "", NOW), { kind: "expired" });
});

test("nothing at all means expired", () => {
  assert.deepEqual(readLink("", "", NOW), { kind: "expired" });
  assert.deepEqual(readLink("#", "?", NOW), { kind: "expired" });
});

test("an error in the fragment means expired, even next to tokens", () => {
  assert.deepEqual(
    readLink("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired", "", NOW),
    { kind: "expired" },
  );
  assert.deepEqual(readLink(`${good}&error=access_denied`, "", NOW), { kind: "expired" });
});

test("an error in the query means expired", () => {
  assert.deepEqual(readLink("", "?error=access_denied&error_code=otp_expired&error_description=x", NOW), { kind: "expired" });
  assert.deepEqual(readLink("", "?error_code=otp_expired", NOW), { kind: "expired" });
});

test("tokens in the query are read too", () => {
  assert.deepEqual(readLink("", good.replace("#", "?"), NOW), { kind: "recovery", accessToken: "aaa.bbb.ccc", refreshToken: "rrr" });
});

test("a session whose time has run out is expired", () => {
  const old = good.replace(`expires_at=${later}`, `expires_at=${Math.floor(NOW / 1000) - 5}`);
  assert.deepEqual(readLink(old, "", NOW), { kind: "expired" });
});

test("an unreadable expiry does not block a good link", () => {
  assert.equal(readLink(good.replace(`expires_at=${later}`, "expires_at=soon"), "", NOW).kind, "recovery");
});

test("passwords: too short", () => {
  assert.equal(MIN_LENGTH, 8);
  assert.equal(checkPasswords("short", "short"), "short");
  assert.equal(checkPasswords("1234567", "1234567"), "short");
});

test("passwords: must match", () => {
  assert.equal(checkPasswords("longenough1", "longenough2"), "different");
});

test("passwords: eight characters that match are fine", () => {
  assert.equal(checkPasswords("12345678", "12345678"), undefined);
  assert.equal(checkPasswords("pässwörd ok", "pässwörd ok"), undefined);
});

test("failures: same password", () => {
  assert.equal(explainFailure({ code: "same_password", status: 422 }), "same");
  assert.equal(explainFailure({ status: 422, message: "New password should be different from the old password." }), "same");
});

test("failures: weak password", () => {
  assert.equal(explainFailure({ code: "weak_password", status: 422 }), "weak");
});

test("failures: an old or unknown session goes to expired", () => {
  for (const code of ["session_expired", "session_not_found", "bad_jwt", "refresh_token_not_found", "refresh_token_already_used", "user_not_found"]) {
    assert.equal(explainFailure({ code, status: 401 }), "expired", code);
  }
  assert.equal(explainFailure({ status: 401 }), "expired");
  assert.equal(explainFailure({ status: 403 }), "expired");
});

test("failures: no network means try again", () => {
  assert.equal(explainFailure({ name: "AuthRetryableFetchError", status: 0 }), "network");
  assert.equal(explainFailure({ status: 0 }), "network");
  assert.equal(explainFailure({ name: "TypeError", message: "Failed to fetch" }), "network");
});

test("failures: anything else is a plain try again, never raw text", () => {
  assert.equal(explainFailure({ status: 500, message: "boom" }), "other");
  assert.equal(explainFailure(undefined), "other");
  assert.equal(explainFailure("strange"), "other");
});
