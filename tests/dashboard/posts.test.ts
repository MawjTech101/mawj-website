import assert from "node:assert/strict";
import { test } from "node:test";
import { isSame, objectionTo, readAdminPosts, refusalOf, textOf } from "../../src/lib/dashboard/posts.ts";

const ROW = {
  id: "1",
  slug: "a-post",
  lang: "en",
  title: "A title",
  description: "About it.",
  body: "Text.",
  picture: "/plantai/photo-lily.webp",
  picture_alt: "A lily",
  author: "Sham",
  status: "draft",
  published_on: null,
  updated_at: "2026-12-20T10:00:00Z",
};
const [post] = readAdminPosts([ROW]);

test("posts: a draft may have gaps, but not be odd", () => {
  assert.equal(readAdminPosts([{ ...ROW, title: "", picture: null }])[0].picture, "");
  for (const odd of [null, {}, { ...ROW, lang: "de" }, { ...ROW, status: "gone" }]) assert.throws(() => readAdminPosts([odd]));
  assert.throws(() => readAdminPosts({}));
});

test("posts: whether something has changed", () => {
  assert.ok(isSame(textOf(post), post));
  assert.ok(!isSame({ ...textOf(post), body: "Text" }, post));
  assert.ok(!isSame({ ...textOf(post), lang: "ar" }, post));
});

test("posts: a draft needs only an address, a post online needs everything", () => {
  const empty = { ...textOf(post), title: "", description: "", body: "", picture: "", picture_alt: "", author: "" };
  assert.equal(objectionTo(empty, false), null);
  assert.equal(objectionTo(empty, true)?.field, "title");
  assert.equal(objectionTo({ ...textOf(post), picture: "" }, true)?.field, "picture");
  assert.equal(objectionTo(textOf(post), true), null);
  assert.equal(objectionTo({ ...textOf(post), slug: "" }, false)?.field, "slug");
  assert.equal(objectionTo({ ...textOf(post), slug: "Ä b" }, false)?.field, "slug");
});

test("posts: what the website would refuse is refused before, with its line", () => {
  const objection = objectionTo({ ...textOf(post), body: "one\n\n| a | b |" }, false);
  assert.deepEqual([objection?.field, objection?.line], ["body", 3]);
  assert.match(objectionTo({ ...textOf(post), title: "x".repeat(121) }, false)?.text ?? "", /At most 120 signs. These are 121/);
});

test("posts: what the database says is said at the right field", () => {
  assert.equal(refusalOf("slug_taken")?.field, "slug");
  assert.equal(refusalOf("missing_author")?.text, "Who has written it?");
  assert.equal(refusalOf("invalid_picture_alt")?.field, "picture_alt");
  assert.equal(refusalOf("something else"), null);
});
