import assert from "node:assert/strict";
import { test } from "node:test";
import { ServerError } from "../../../src/lib/dashboard/server.ts";
import type { Milestone } from "../../../src/lib/dashboard/overview/stats-api.ts";
import {
  amountText,
  copyLine,
  milestoneLabel,
  milestoneNote,
  numberText,
  problemFacts,
  statsProblem,
  switchNote,
  switchProblem,
} from "../../../src/lib/dashboard/overview/texts.ts";

const milestone = (over: Partial<Milestone> = {}): Milestone => ({
  what: "plants_identified",
  total: 12437,
  last30Days: 320,
  shownAs: 12400,
  isShown: false,
  ...over,
});

test("texts: the ready line, rounded down by the server", () => {
  const line = (what: string, shownAs = 12400) => copyLine(milestone({ what, shownAs }), "Plant AI");
  assert.deepEqual(line("plants_identified"), "12,400 plants identified with Plant AI");
  // Not "saved": that would read as rescued.
  assert.deepEqual(line("plants_saved"), "12,400 plants added to Plant AI");
  assert.deepEqual(milestoneLabel("plants_saved"), "Plants added");
  assert.deepEqual(line("problems_found"), "12,400 plant problems found with Plant AI");
  assert.deepEqual(line("doctor_answers"), "12,400 plant questions answered with Plant AI");
  assert.deepEqual(line("people"), "12,400 people have used Plant AI");
  // Too small for a line, or a number that this page does not know.
  assert.deepEqual(line("people", 0), null);
  assert.deepEqual(line("income"), null);
  assert.deepEqual(milestoneLabel("income"), null);
  assert.deepEqual(milestoneLabel("people"), "People");
  assert.deepEqual(milestoneNote("people"), "Somebody who installs the app again as a guest counts again.");
  assert.deepEqual(milestoneNote("plants_identified"), null);
});

test("texts: the warning next to the switch", () => {
  const note = (total: number, shownAs: number) => switchNote(milestone({ total, shownAs }));
  assert.deepEqual(note(1000, 1000), null);
  assert.deepEqual(note(999, 990), "Small numbers can look weak.");
  assert.deepEqual(note(9, 0), "The app shows it from 10 on.");
});

test("texts: a switch that did not turn, or maybe did", () => {
  assert.deepEqual(switchProblem(new ServerError("number_not_found")), "Could not change it. Try again.");
  assert.deepEqual(
    switchProblem(new ServerError("unreachable", { mayHaveWorked: true })),
    "No clear answer from the server. Reload the page to see whether it is on.",
  );
});

test("texts: numbers and money", () => {
  assert.deepEqual(numberText(1234567), "1,234,567");
  assert.deepEqual(numberText(null), "Not known");
  assert.deepEqual(amountText(2100.5, "USD"), "$2,101");
  assert.deepEqual(amountText(0, "EUR"), "€0");
  assert.deepEqual(amountText(2100, null), "2,100");
  assert.deepEqual(amountText(null, "USD"), "Not known");
  // Three letters that are no currency must not break the page.
  assert.deepEqual(amountText(5, "ZZZ").includes("5"), true);
});

test("texts: what is known about a problem", () => {
  const problem = {
    title: "x",
    count: 1,
    users: 12,
    firstSeen: new Date(2026, 11, 10),
    lastSeen: new Date(2026, 11, 18),
    version: "plantai@2.0.0",
    url: null,
  };
  assert.deepEqual(problemFacts(problem), [
    "Once, 12 users",
    "First December 10, 2026, last December 18, 2026",
    "Version plantai@2.0.0",
  ]);
  assert.deepEqual(problemFacts({ ...problem, count: 1500, users: 1, lastSeen: null }), [
    "1,500 times, 1 user",
    "First December 10, 2026",
    "Version plantai@2.0.0",
  ]);
  // The reports of the app name nobody, so Sentry mostly counts no users.
  const little = { ...problem, users: 0, firstSeen: null, version: null };
  assert.deepEqual(problemFacts(little), ["Once", "Last December 18, 2026"]);
  const nothing = { ...little, count: null, lastSeen: null };
  assert.deepEqual(problemFacts(nothing), []);
});

test("texts: why a card has no numbers", () => {
  const says = (code: string, service?: "RevenueCat" | "Sentry") => statsProblem(new ServerError(code), service);
  assert.deepEqual(
    says("key_refused", "RevenueCat"),
    "RevenueCat does not accept the key. It needs the permission charts_metrics:overview:read.",
  );
  assert.deepEqual(
    says("key_refused", "Sentry"),
    "Sentry does not accept the token. It needs the permission event:read.",
  );
  assert.deepEqual(
    says("upstream_not_found", "RevenueCat"),
    "RevenueCat does not know the project. Check REVENUECAT_PROJECT_ID.",
  );
  for (const code of ["upstream_timeout", "upstream_error", "odd_answer"]) {
    assert.deepEqual(says(code, "Sentry"), "Sentry gave no answer that helps.");
  }
  assert.deepEqual(says("internal"), "Could not load these numbers.");
  assert.deepEqual(
    says("unreachable", "Sentry"),
    "The server could not be reached. Check your connection, or try again in a few minutes.",
  );
});
