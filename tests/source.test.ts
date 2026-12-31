import assert from "node:assert/strict";
import { test } from "node:test";
import { APP_STORE_URL, isNewVisit, sourceOf, storeAddress, withSource } from "../src/lib/source.ts";

test("source: a link of ours says where somebody comes from", () => {
  assert.deepEqual(sourceOf("?utm_source=Instagram&utm_medium=social&utm_campaign=plantai-en"), { source: "instagram", campaign: "plantai-en" });
  assert.deepEqual(sourceOf("?utm_source=tiktok"), { source: "tiktok", campaign: "" });
});

test("source: without it, or with something that is no name, nothing is counted", () => {
  for (const search of ["", "?utm_campaign=x", "?utm_source=", "?utm_source=a%20b", "?utm_source=<b>", `?utm_source=${"a".repeat(31)}`]) assert.equal(sourceOf(search), null, search);
  assert.deepEqual(sourceOf("?utm_source=instagram&utm_campaign=me@mail.com"), { source: "instagram", campaign: "" });
});

test("source: the store learns the link, within the 40 signs of Apple", () => {
  const from = { source: "instagram", campaign: "plantai-en" };
  assert.equal(storeAddress(from, "123"), `${APP_STORE_URL}?pt=123&ct=instagram-plantai-en&mt=8`);
  assert.equal(new URL(storeAddress({ source: "a".repeat(30), campaign: "b".repeat(30) }, "123")).searchParams.get("ct")?.length, 40);
  assert.equal(storeAddress(null, "123"), APP_STORE_URL);
  assert.equal(storeAddress(from, ""), APP_STORE_URL);
});

test("source: the other language still knows it, and does not count the visit again", () => {
  const from = { source: "instagram", campaign: "plantai-en" };
  const { pathname, search } = new URL(withSource("/ar/plantai", from), "https://www.mawjtech.com");
  assert.equal(pathname, "/ar/plantai");
  assert.deepEqual(sourceOf(search), from);
  assert.equal(isNewVisit(search, "navigate"), false);
  assert.equal(new URL(withSource("/", { source: "x", campaign: "" }), "https://a.b").searchParams.has("utm_campaign"), false);
});

test("source: a page that is loaded again is no new visit", () => {
  assert.deepEqual(["navigate", undefined, "reload", "back_forward"].map((way) => isNewVisit("?utm_source=x", way)), [true, true, false, false]);
});
