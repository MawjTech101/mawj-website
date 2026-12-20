import assert from "node:assert/strict";
import { test } from "node:test";
import { readChanges, textsIn, withChanges } from "../src/lib/texts.ts";

const PAGE = {
  title: "Title",
  steps: [
    { name: "One", scene: "water", isPremium: true },
    { name: "Two", scene: "ask" },
  ],
  lines: ["a", "b"],
};

test("texts: a change stands in the place of its original, everything else stays", () => {
  const now = withChanges(PAGE, "home", new Map([["home.steps.1.name", "Zwei"], ["home.lines.0", "A"]]));
  assert.deepEqual(now, { ...PAGE, steps: [PAGE.steps[0], { name: "Zwei", scene: "ask" }], lines: ["A", "b"] });
  assert.equal(PAGE.lines[0], "a");
});

test("texts: unknown keys, other pages, empty texts and things that are no text change nothing", () => {
  const changes = new Map([
    ["home.gone", "x"],
    ["home.steps.7.name", "x"],
    ["plantai.title", "x"],
    ["home.title", "  "],
    ["home.steps.0.scene", "x"],
    ["home.steps.0.isPremium", "x"],
    ["home.steps", "x"],
    ["home.__proto__.title", "x"],
  ]);
  assert.deepEqual(withChanges(PAGE, "home", changes), PAGE);
  assert.equal(withChanges(PAGE, "home", new Map()), PAGE);
});

test("texts: every text of a page has a key", () => {
  assert.deepEqual([...textsIn(PAGE, "home").keys()], ["home.title", "home.steps.0.name", "home.steps.1.name", "home.lines.0", "home.lines.1"]);
  assert.equal(textsIn(PAGE, "home").get("home.steps.1.name"), "Two");
});

test("texts: the rows of the database, by language", () => {
  const { en, ar } = readChanges([
    { key: "home.title", lang: "en", value: "A" },
    { key: "home.title", lang: "ar", value: "أ" },
    { key: "home.title", lang: "de", value: "x" },
    { key: 5, lang: "en", value: "x" },
    null,
  ]);
  assert.deepEqual([[...en], [...ar]], [[["home.title", "A"]], [["home.title", "أ"]]]);
  assert.throws(() => readChanges({ message: "no" }));
});
