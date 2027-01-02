import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { ENGLISH_REWRITES } from "../src/lib/english.ts";

type Match = (path: string) => false | { params: Record<string, string[]> };
const { match } = createRequire(import.meta.url)("next/dist/compiled/path-to-regexp") as { match: (source: string) => Match };

/** Where an address ends up, by the rules that run before the files are looked at. */
const servedFrom = (address: string) => {
  for (const { source, destination } of ENGLISH_REWRITES.beforeFiles) {
    const found = match(source)(address);
    if (found) return destination.replace(":path", String(found.params.path ?? ""));
  }
  return address;
};

test("english: every page is served from the English folder, before Vercel adds its .rsc for a click", () => {
  for (const page of ["/about", "/plantai", "/plantai/privacy", "/links", "/blog/first-post"]) assert.equal(servedFrom(page), `/en${page}`);
  assert.equal(servedFrom("/"), "/en");
});

test("english: files, Arabic and the dashboard keep their address", () => {
  for (const address of ["/robots.txt", "/sitemap.xml", "/icon.svg", "/plantai/icon.webp", "/_next/static/a", "/ar", "/ar/about", "/en", "/en/about", "/admin", "/admin/texts", "/api/mcp", "/reset-password"])
    assert.equal(servedFrom(address), address);
});
