import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTENT, type ContentName } from "../../src/content/index.ts";
import { FIELDS, fieldsOf } from "../../src/lib/dashboard/fields.ts";
import { textsIn } from "../../src/lib/texts.ts";

/** The rule of the database for a key. */
const KEY = /^[a-z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

test("fields: every text of the website can be changed, at one place", () => {
  assert.deepEqual(Object.keys(FIELDS).sort(), Object.keys(CONTENT).sort());
  for (const page of Object.keys(CONTENT) as ContentName[]) {
    for (const lang of ["en", "ar"] as const) {
      const texts = textsIn(CONTENT[page][lang], page);
      const { groups, unseen } = FIELDS[page];
      const keys = [...groups.flatMap(({ entries }) => fieldsOf(page, entries, texts)), ...fieldsOf(page, unseen, texts)].map(({ key }) => key);
      assert.deepEqual([...keys].sort(), [...texts.keys()].sort(), `${page}, ${lang}`);
      for (const key of keys) assert.ok(KEY.test(key) && key.length <= 120, key);
    }
  }
});

test("fields: every text fits into the database", () => {
  for (const page of Object.keys(CONTENT) as ContentName[]) {
    for (const lang of ["en", "ar"] as const) {
      for (const [key, text] of textsIn(CONTENT[page][lang], page)) assert.ok(text.trim() !== "" && text.length <= 2000, key);
    }
  }
});

test("fields: the items of a list are numbered", () => {
  const texts = textsIn(CONTENT.native.en, "native");
  const swaps = fieldsOf("native", FIELDS.native.groups[1].entries, texts);
  assert.deepEqual(swaps.slice(2, 4), [
    { key: "native.swaps.list.0.from", name: "Swap 1, from", size: "text" },
    { key: "native.swaps.list.0.to", name: "Swap 1, to", size: "text" },
  ]);
  assert.equal(fieldsOf("home", FIELDS.home.groups[1].entries, textsIn(CONTENT.home.en, "home"))[3].key, "home.statement.3");
});
