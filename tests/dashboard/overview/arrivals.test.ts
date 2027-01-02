import assert from "node:assert/strict";
import { test } from "node:test";
import { campaignName, readArrivals, sourceName } from "../../../src/lib/dashboard/overview/arrivals.ts";

const ROW = { source: "instagram", campaign: "plantai-en", visits: 12, store: 4 };

test("arrivals: the rows of the database", () => {
  assert.deepEqual(readArrivals([ROW]), [ROW]);
  assert.throws(() => readArrivals({ message: "no" }));
  assert.throws(() => readArrivals([{ ...ROW, visits: "12" }]));
});

test("arrivals: our places and accounts by name, others as they are", () => {
  assert.deepEqual(["tiktok", "newsletter"].map(sourceName), ["TikTok", "newsletter"]);
  assert.deepEqual(["plantai-ar", "spring", ""].map(campaignName), ["Plant AI, Arabic", "spring", ""]);
});
