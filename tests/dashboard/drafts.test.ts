import assert from "node:assert/strict";
import { test } from "node:test";
import { changesOf, draftKey, textNow, tidy, withDraft } from "../../src/lib/dashboard/drafts.ts";

const ORIGINALS = { en: new Map([["home.title", "Mawj"], ["home.below", "Two apps"]]), ar: new Map([["home.title", "موج"]]) };
const SAVED = new Map([["home.below", "Two of us"]]);

test("drafts: what stands there now", () => {
  assert.equal(textNow(SAVED, ORIGINALS.en, "home.below"), "Two of us");
  assert.equal(textNow(SAVED, ORIGINALS.en, "home.title"), "Mawj");
  assert.equal(tidy("one\n two  \nthree"), "one two three");
});

test("drafts: writing the text that stands there again is no change", () => {
  let drafts = withDraft(new Map(), "en", "home.title", "Mawj!", "Mawj");
  assert.deepEqual([...drafts], [[draftKey("en", "home.title"), "Mawj!"]]);
  drafts = withDraft(drafts, "en", "home.title", "Mawj", "Mawj");
  assert.equal(drafts.size, 0);
});

test("drafts: the original again, or nothing, goes back to the original in the database", () => {
  const drafts = new Map([
    [draftKey("en", "home.title"), " Mawj "],
    [draftKey("en", "home.below"), "Three apps "],
    [draftKey("ar", "home.title"), ""],
  ]);
  assert.deepEqual(changesOf(drafts, ORIGINALS), [
    { key: "home.title", lang: "en", value: null },
    { key: "home.below", lang: "en", value: "Three apps" },
    { key: "home.title", lang: "ar", value: null },
  ]);
});
