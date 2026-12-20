import assert from "node:assert/strict";
import { test } from "node:test";
import { readPaper } from "../src/lib/paper.ts";

test("the legal texts are complete and have nothing open in them", () => {
  for (const file of ["privacy-policy.md", "terms-of-service.md", "support.md"]) {
    const paper = readPaper(file);
    const text = JSON.stringify(paper);
    assert.ok(paper.sections.length >= 5, file);
    assert.doesNotMatch(text, /\{\{|<!--|TO CONFIRM|TODO/, file);
    assert.match(text, /Mohammad Ahmad/, file);
    assert.match(text, /support@mawjtech\.com/, file);
    for (const section of paper.sections) assert.ok(section.blocks.length > 0, `${file}: ${section.title} is empty`);
    assert.equal(new Set(paper.sections.map(({ id }) => id)).size, paper.sections.length, `${file}: two sections share an address`);
  }
});

test("the support page says how to delete an account without the app", () => {
  const section = readPaper("support.md").sections.find(({ id }) => id === "delete-your-account-and-your-data");
  assert.ok(section);
  assert.match(JSON.stringify(section), /Without the app:.*Delete my Plant AI account/);
});
