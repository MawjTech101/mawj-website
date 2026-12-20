import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePost, readPosts } from "../src/lib/blog.ts";

const POST = `---
title: A title: with a colon
description: What it is about.
date: 2026-12-20
author: Mohammad and Sham
picture: /plantai/photo-lily.webp
pictureAlt: A peace lily
---

The beginning.

## A part

- one
- two
`;

test("a post has its details and its parts", () => {
  const post = parsePost("a-post", POST);
  assert.equal(post.title, "A title: with a colon");
  assert.equal(post.minutes, 1);
  assert.deepEqual(post.intro, [{ kind: "text", text: "The beginning." }]);
  assert.deepEqual(post.sections[0].blocks, [{ kind: "list", items: ["one", "two"] }]);
});

test("a post that is not complete stops the build", () => {
  assert.throws(() => parsePost("x", POST.replace("author: Mohammad and Sham\n", "")), /author/);
  assert.throws(() => parsePost("x", POST.replace("2026-12-20", "20 December")), /date/);
  assert.throws(() => parsePost("x", "# No details"), /details/);
  assert.throws(() => parsePost("x", `${POST}\n| a | table |\n`), /not supported/);
});

test("the posts that are there can be read, and the README is none of them", () => {
  assert.ok(readPosts().every((post) => post.slug !== "README"));
});
