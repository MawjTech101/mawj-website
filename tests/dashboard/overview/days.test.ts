import assert from "node:assert/strict";
import { test } from "node:test";
import {
  METRICS,
  changeOf,
  dayBefore,
  labelledDays,
  longDay,
  periodOf,
  readDays,
  shortDay,
  ticksFor,
  type Series,
} from "../../../src/lib/dashboard/overview/days.ts";

const LAST = new Date("2027-01-02");
const days = (length: number, value = 1) => Array.from({ length }, () => value);
const series = (over: Partial<Series> = {}): Series => ({ since: new Date("2026-01-01"), days: days(180), ...over });
const answer = () => ({
  last: "2027-01-02",
  numbers: Object.fromEntries(METRICS.map((metric) => [metric, { since: metric === "visit" ? null : "2026-12-20", days: [0, 3] }])),
});

test("days: the answer of the database", () => {
  const read = readDays(answer());
  assert.equal(read.last.getTime(), LAST.getTime());
  assert.deepEqual(read.series.visit, { since: null, days: [0, 3] });
  assert.equal(read.series.people.since?.toISOString(), "2026-12-20T00:00:00.000Z");
});

test("days: an answer that makes no sense throws", () => {
  const others = Object.fromEntries(Object.entries(answer().numbers).filter(([name]) => name !== "visit"));
  for (const odd of [null, {}, { ...answer(), last: "soon" }, { ...answer(), numbers: others }, { ...answer(), numbers: { ...others, visit: { since: null, days: ["1"] } } }]) {
    assert.throws(() => readDays(odd));
  }
});

test("days: the last days, and as many before them", () => {
  const counted = series({ days: [...days(173, 9), ...days(7, 2)] });
  assert.deepEqual(periodOf(counted, LAST, 7), { days: days(7, 2), total: 14, before: { days: days(7, 9), total: 63 } });
});

test("days: nothing to compare with before the counting began", () => {
  // 14 days end on 2 January, so they begin on 20 December.
  assert.notEqual(periodOf(series({ since: new Date("2026-12-20") }), LAST, 7).before, null);
  assert.equal(periodOf(series({ since: new Date("2026-12-21") }), LAST, 7).before, null);
  assert.equal(periodOf(series({ since: null }), LAST, 7).before, null);
  assert.equal(periodOf(series({ days: days(10) }), LAST, 7).before, null);
});

test("days: a change is a percentage only when there is enough", () => {
  const change = (total: number, before: number) => changeOf({ days: [], total, before: { days: [], total: before } });
  assert.deepEqual(change(3, 1), { way: "up", text: "2" });
  assert.deepEqual(change(0, 4), { way: "down", text: "4" });
  assert.deepEqual(change(5, 5), { way: "same", text: "0" });
  assert.deepEqual(change(30, 20), { way: "up", text: "50%" });
  assert.deepEqual(change(15, 20), { way: "down", text: "25%" });
  assert.equal(changeOf({ days: [], total: 3, before: null }), null);
});

test("days: round lines that reach above the highest day", () => {
  assert.deepEqual(ticksFor(0), [0, 1, 2]);
  assert.deepEqual(ticksFor(3), [0, 1, 2, 3]);
  assert.deepEqual(ticksFor(7), [0, 2, 4, 6, 8]);
  assert.deepEqual(ticksFor(41), [0, 20, 40, 60]);
  assert.deepEqual(ticksFor(1234), [0, 500, 1000, 1500]);
  for (let highest = 0; highest < 3000; highest += 7) {
    const ticks = ticksFor(highest);
    assert.ok(ticks[ticks.length - 1] >= highest && ticks.length <= 6, String(highest));
  }
});

test("days: dates in UTC, and today always has one", () => {
  assert.equal(shortDay(LAST), "2 Jan");
  assert.equal(longDay(dayBefore(LAST, 2)), "Thu 31 Dec");
  assert.deepEqual(labelledDays(28), [6, 13, 20, 27]);
  assert.equal(labelledDays(7).length, 7);
  assert.equal(labelledDays(90).at(-1), 89);
});
