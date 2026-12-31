import assert from "node:assert/strict";
import { test } from "node:test";
import { bySource, readArrivals, sourceName } from "../../../src/lib/dashboard/overview/arrivals.ts";

const ROW = { source: "instagram", campaign: "plantai-en", visits: 12, store: 4, visits_7_days: 5 };

test("arrivals: the rows of the database", () => {
  assert.deepEqual(readArrivals([ROW]), [{ source: "instagram", campaign: "plantai-en", visits: 12, store: 4, visits7Days: 5 }]);
  assert.throws(() => readArrivals({ message: "no" }));
  assert.throws(() => readArrivals([{ ...ROW, visits: "12" }]));
});

test("arrivals: every place once, with its links", () => {
  const all = readArrivals([ROW, { ...ROW, source: "tiktok" }, { ...ROW, campaign: "mawj" }]);
  assert.deepEqual(bySource(all).map(({ source, links }) => [source, links.map(({ campaign }) => campaign)]), [["instagram", ["plantai-en", "mawj"]], ["tiktok", ["plantai-en"]]]);
  assert.deepEqual(["tiktok", "newsletter"].map(sourceName), ["TikTok", "newsletter"]);
});
