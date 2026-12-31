import assert from "node:assert/strict";
import { test } from "node:test";
import { LINKS } from "../src/content/links.ts";
import { isLink, placesOf, readyLinks } from "../src/lib/links.ts";

test("links: a page of ours and an https address are links, nothing else is", () => {
  for (const address of ["/plantai", "/", "https://www.instagram.com/x/", "https://apps.apple.com/app/id1?ct=a&mt=8"]) assert.ok(isLink(address), address);
  for (const address of ["Not yet", "ليس بعد", "", "http://x.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "https://", 'https://x.com/"a'])
    assert.ok(!isLink(address), address);
});

test("links: what is ready is shown, and what is missing comes from the other language", () => {
  const start = ["أ", "ب", "ج", "د"].map((name) => ({ name, address: "ليس بعد" }));
  const own = [start[0], { name: "ب", address: " https://b.ar " }, start[2], { name: "اسم", address: "ليس بعد" }];
  const other = [{ name: "A", address: "https://a.en" }, { name: "ب", address: "https://b.en" }, { name: "C", address: "Not yet" }, { name: "D", address: "https://d.en" }];
  assert.deepEqual(readyLinks(own, other, start), [
    { name: "A", address: "https://a.en" }, // nothing was written here
    { name: "ب", address: "https://b.ar" },
    { name: "اسم", address: "https://d.en" }, // only the address was missing
  ]);
});

test("links: a link of the beginning keeps its own words", () => {
  const start = [{ name: "نبات", address: "/plantai" }];
  assert.deepEqual(readyLinks(start, [{ name: "Plants", address: "/plantai" }], start), start);
});

test("links: a place without an address stays, asleep", () => {
  const own = [{ name: "Instagram", address: "Not yet" }, { name: "TikTok", address: "Not yet" }];
  assert.deepEqual(placesOf(own, [{ address: "https://www.instagram.com/x" }]), [{ name: "Instagram", address: "https://www.instagram.com/x" }, { name: "TikTok", address: undefined }]);
});

test("links: both languages begin with the same links and places", () => {
  const { en, ar } = LINKS;
  assert.deepEqual(readyLinks(en.links, ar.links, en.links).map(({ address }) => address), ["/plantai", "/native", "https://snowlex.eu", "/about"]);
  assert.deepEqual(readyLinks(ar.links, en.links, ar.links).map(({ address }) => address), ["/plantai", "/native", "https://snowlex.eu", "/about"]);
  assert.equal(en.links.length, ar.links.length);
  assert.deepEqual(LINKS.en.places.map(({ name }) => name), LINKS.ar.places.map(({ name }) => name));
});
