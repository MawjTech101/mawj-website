import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf, toBold, toHeading, toLink, toList, type Edit } from "../../src/lib/dashboard/writing.ts";

/** The text after an edit, with what is marked between [ and ]. */
function after(text: string, { from, to, insert, select }: Edit): string {
  const next = text.slice(0, from) + insert + text.slice(to);
  return `${next.slice(0, select[0])}[${next.slice(select[0], select[1])}]${next.slice(select[1])}`;
}

/** Does it with the part between [ and ] marked. */
function run(marked: string, edit: (text: string, from: number, to: number) => Edit): string {
  const from = marked.indexOf("[");
  const to = marked.indexOf("]") - 1;
  const text = marked.replace("[", "").replace("]", "");
  return after(text, edit(text, from, to));
}

test("writing: bold and back", () => {
  assert.equal(run("a [b] c", toBold), "a **[b]** c");
  assert.equal(run("a **[b]** c", toBold), "a [b] c");
  assert.equal(run("a [] c", toBold), "a **[word]** c");
});

test("writing: a heading is a whole line", () => {
  assert.equal(run("one\ntw[]o\nthree", toHeading), "one\n## [two]\nthree");
  assert.equal(run("one\n## tw[o]", toHeading), "one\n[two]");
  assert.equal(run("[]", toHeading), "## [Heading]");
  assert.equal(run("- a[]", toHeading), "## [a]");
});

test("writing: a list takes every marked line", () => {
  assert.equal(run("x\na[a\nb]b\ny", toList), "x\n[- aa\n- bb]\ny");
  assert.equal(run("[- a\n- b]", toList), "[a\nb]");
  assert.equal(run("[a\n- b\n\nc]", toList), "[- a\n- b\n\n- c]");
  assert.equal(run("a\n[]", toList), "a\n- []");
});

test("writing: a link waits for its address", () => {
  const text = "see here";
  const edit = toLink(text, 4, 8);
  assert.equal(text.slice(0, edit.from) + edit.insert + text.slice(edit.to), "see [here](https://)");
  assert.deepEqual(edit.select, [11, 19]);
});

test("writing: the place of a line", () => {
  assert.deepEqual(placeOf("ab\ncd\n\nef", 1), [0, 2]);
  assert.deepEqual(placeOf("ab\ncd\n\nef", 4), [7, 9]);
  assert.deepEqual(placeOf("ab", 9), [0, 0].map((n) => n + 3));
});
