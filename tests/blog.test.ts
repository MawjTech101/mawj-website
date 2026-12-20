import assert from "node:assert/strict";
import { test } from "node:test";
import { obstacleIn, postAt, postsFor, readPosts, slugOf, toPost } from "../src/lib/blog.ts";

const ROW = {
  slug: "a-post",
  lang: "en",
  title: "A title",
  description: "What it is about.",
  body: "The beginning.\n\n## A part\n\n- one\n- two\n",
  picture: "/plantai/photo-lily.webp",
  picture_alt: "A peace lily",
  author: "Mohammad and Sham",
  published_on: "2026-12-20",
  updated_at: "2026-12-20T10:00:00+00:00",
};

test("a post of the database has its parts", () => {
  const [post] = readPosts([ROW]);
  assert.equal(post.title, "A title");
  assert.equal(post.minutes, 1);
  assert.deepEqual(post.intro, [{ kind: "text", text: "The beginning." }]);
  assert.deepEqual(post.sections, [{ id: "a-part", title: "A part", blocks: [{ kind: "list", items: ["one", "two"] }] }]);
});

test("a picture of the bucket gets its address, one of the website keeps it", () => {
  const [own, uploaded] = readPosts([ROW, { ...ROW, picture: "posts/0b1c.webp" }]);
  assert.equal(own.picture, "/plantai/photo-lily.webp");
  assert.match(uploaded.picture, /^https:\/\/.+\/storage\/v1\/object\/public\/website\/posts\/0b1c\.webp$/);
});

test("one post that cannot be shown stays away, and the others stay", () => {
  const reasons: string[] = [];
  const broken = [
    null,
    { ...ROW, title: "" },
    { ...ROW, lang: "de" },
    { ...ROW, published_on: null },
    { ...ROW, body: "| a | table |" },
    { ...ROW, body: "[x](javascript:alert(1))" },
  ];
  assert.deepEqual(readPosts([...broken, ROW], (reason) => reasons.push(reason)).map(({ slug }) => slug), ["a-post"]);
  assert.equal(reasons.length, broken.length);
  assert.throws(() => readPosts({ message: "no" }));
});

test("the newest post comes first", () => {
  const posts = readPosts([ROW, { ...ROW, slug: "newer", published_on: "2027-01-02" }]);
  assert.deepEqual(posts.map(({ slug }) => slug), ["newer", "a-post"]);
});

test("each language has its own posts, and the other ones as long as it has none", () => {
  const posts = readPosts([ROW, { ...ROW, slug: "only-english" }, { ...ROW, lang: "ar", title: "عنوان" }]);
  assert.deepEqual(postsFor("ar", posts).map(({ title }) => title), ["عنوان"]);
  assert.equal(postsFor("ar", posts.filter(({ lang }) => lang === "en")).length, 2);
  assert.equal(postAt("ar", "a-post", posts)?.lang, "ar");
  assert.equal(postAt("ar", "only-english", posts)?.lang, "en");
  assert.equal(postAt("en", "nothing", posts), undefined);
});

test("what cannot go online is named with its line", () => {
  const line = (body: string) => obstacleIn(body)?.line ?? null;
  assert.equal(line("Text with **bold**, [a link](https://example.com), [a page](/plantai) and [mail](mailto:a@b.co).\n\n## Part\n- a\n- b"), null);
  assert.equal(line("one\n\n1. numbered"), 3);
  assert.equal(line("one\n### small"), 2);
  assert.equal(line("one\ntwo\n\n# big"), 4);
  assert.equal(line("a\nb ![x](https://example.com/x.png)"), 2);
  assert.equal(line("a\n\n[x](example.com)"), 3);
  assert.equal(line("[x](//evil.example)"), 1);
  assert.equal(line("a\n\n##\n\nb"), 3);
  assert.equal(line("a\n\n> quote\n\n1. x"), 3);
  assert.match(obstacleIn("* star")?.reason ?? "", /dash/);
});

test("nobody has to think of empty lines around headings and lists", () => {
  const { intro, sections } = toPost({ ...ROW, lang: "en", body: "First\nline.\n## Part\nText\n- a\n- b\nafter\r\n" }, "2026-12-20");
  assert.deepEqual(intro, [{ kind: "text", text: "First line." }]);
  assert.deepEqual(sections[0].blocks, [
    { kind: "text", text: "Text" },
    { kind: "list", items: ["a", "b"] },
    { kind: "text", text: "after" },
  ]);
});

test("Arabic headings have an address, and two that are the same have two", () => {
  const { sections } = toPost({ ...ROW, lang: "ar", body: "## كيف نصنع\n\nأ\n\n## Why\n\nb\n\n## Why\n\nc" }, "2026-12-20");
  assert.deepEqual(sections.map(({ id }) => id), ["كيف-نصنع", "why", "why--2"]);
});

test("the address of a post comes from its title", () => {
  assert.equal(slugOf("How we test: twenty times!"), "how-we-test-twenty-times");
  assert.equal(slugOf("What it doesn’t do, Müller"), "what-it-doesnt-do-muller");
  assert.equal(slugOf("كيف نصنع"), "");
  assert.ok(slugOf("word ".repeat(40)).length <= 80);
});
