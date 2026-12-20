import assert from "node:assert/strict";
import { test } from "node:test";
import { dayText, nextVisits, readVisits, sinceText } from "../../src/lib/dashboard/visits.ts";

const NOW = new Date(2026, 11, 20, 14, 0);
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

test("visits: the first time there is nothing before it", () => {
  assert.deepEqual(nextVisits(null, NOW), { last: NOW.toISOString(), before: null });
});

test("visits: a reload belongs to the same visit, a longer pause ends it", () => {
  const before = ago(5000).toISOString();
  assert.equal(nextVisits({ last: ago(10).toISOString(), before }, NOW).before, before);
  assert.equal(nextVisits({ last: ago(31).toISOString(), before }, NOW).before, ago(31).toISOString());
});

test("visits: what is not readable counts as never", () => {
  const good = { last: NOW.toISOString(), before: null };
  assert.deepEqual(readVisits(JSON.stringify(good)), good);
  for (const text of [null, "", "x", "{}", '{"last":"soon","before":null}', '{"last":5}']) assert.equal(readVisits(text), null);
});

test("visits: a moment as one says it", () => {
  assert.equal(sinceText(new Date(2026, 11, 20, 9, 5), NOW), "09:05");
  assert.equal(sinceText(new Date(2026, 11, 19, 23, 50), NOW), "yesterday");
  assert.equal(sinceText(new Date(2026, 11, 17, 1, 0), NOW), "Thursday");
  assert.equal(sinceText(new Date(2026, 11, 13, 1, 0), NOW), "13 December");
  assert.equal(dayText(new Date(2026, 11, 20, 0, 1), NOW), "today");
  assert.equal(dayText(new Date(2025, 11, 20), NOW), "20 December 2025");
});
