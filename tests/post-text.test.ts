import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeText, parseInline, plainText } from "../src/lib/inline.ts";
import { lineKind, obstacleIn, parseBody, pictureLine, picturesIn, readPicture } from "../src/lib/post-text.ts";

const ID = "posts/0b1c2d3e-4f50-4617-8899-aabbccddeeff.webp";
const PICTURE = { src: ID, alt: 'A leaf] "x"', caption: 'It is "yellow"', width: 1600, height: 1067, wide: true };

test("inline: bold, italic, links and addresses, each inside the other", () => {
  assert.deepEqual(parseInline("a **b _c_** [d **e**](https://x.example) f@g.co"), [
    { kind: "text", text: "a " },
    { kind: "bold", children: [{ kind: "text", text: "b " }, { kind: "italic", children: [{ kind: "text", text: "c" }] }] },
    { kind: "text", text: " " },
    { kind: "link", href: "https://x.example", children: [{ kind: "text", text: "d " }, { kind: "bold", children: [{ kind: "text", text: "e" }] }] },
    { kind: "text", text: " " },
    { kind: "link", href: "mailto:f@g.co", children: [{ kind: "text", text: "f@g.co" }] },
  ]);
});

test("inline: a sign with a backslash, or without its partner, stays a sign", () => {
  assert.equal(plainText(parseInline("\\*\\*no\\*\\* \\_no\\_ \\[no](x) 2 * 3 a_b")), "**no** _no_ [no](x) 2 * 3 a_b");
  assert.deepEqual(parseInline("snake_case", { italic: false }), [{ kind: "text", text: "snake_case" }]);
  assert.deepEqual(parseInline(escapeText("a *b* _c_ [d] <e> \\")), [{ kind: "text", text: "a *b* _c_ [d] <e> \\" }]);
});

test("post: every kind of part", () => {
  const body = [
    "Intro with _style_.",
    "",
    "## Part one",
    "### Smaller",
    "- a",
    "- b",
    "1. first",
    "2. second",
    "> A quote",
    "> that goes on",
    "---",
    pictureLine(PICTURE),
    "\\- not a list",
  ].join("\n");
  const { intro, sections } = parseBody(body);
  assert.deepEqual(intro, [{ kind: "text", text: "Intro with _style_." }]);
  assert.deepEqual(sections[0].blocks, [
    { kind: "subheading", text: "Smaller" },
    { kind: "list", items: ["a", "b"] },
    { kind: "ordered", items: ["first", "second"] },
    { kind: "quote", text: "A quote that goes on" },
    { kind: "rule" },
    { kind: "picture", ...PICTURE },
    { kind: "text", text: "\\- not a list" },
  ]);
  assert.deepEqual(picturesIn(body), [ID]);
});

test("post: a picture keeps its words, size and width", () => {
  assert.deepEqual(readPicture(pictureLine(PICTURE)), PICTURE);
  assert.deepEqual(readPicture(pictureLine({ ...PICTURE, caption: "", wide: false })), { ...PICTURE, caption: "", wide: false });
  assert.equal(readPicture("![x](https://other.example/a.webp){10x10}"), null);
  assert.equal(readPicture("![x](posts/../a.webp){10x10}"), null);
  assert.equal(lineKind("![x](https://other.example/a.webp){10x10}"), "text");
});

test("post: what cannot go online is named with its line", () => {
  const line = (body: string) => obstacleIn(body)?.line ?? null;
  assert.equal(line(`Text **b** _i_ [a](https://e.example) [p](/plantai) [m](mailto:a@b.co)\n\n## P\n### Q\n1. x\n> y\n---\n${pictureLine(PICTURE)}`), null);
  assert.equal(line("one\n#### small"), 2);
  assert.equal(line("one\n\n# big"), 3);
  assert.equal(line("a\n![x](https://e.example/x.png)"), 2);
  assert.equal(line("a\n\n[x](example.com)"), 3);
  assert.equal(line("[x](//evil.example)"), 1);
  assert.equal(line("a\n\n##\n\nb"), 3);
  assert.equal(line("a <b>bold</b>"), 1);
  assert.equal(line("a \\<b> and 3 < 4"), null);
  assert.equal(line("* star"), 1);
  assert.equal(line("- a\n  - b"), 2);
  assert.equal(line("| a | b |"), 1);
  assert.equal(line("\\# not a heading, \\* not a list"), null);
});
