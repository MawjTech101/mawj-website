import assert from "node:assert/strict";
import { test } from "node:test";
import { inlineOf, toDoc, toMarkdown, type RichNode } from "../../src/lib/dashboard/rich.ts";
import { parseInline } from "../../src/lib/inline.ts";
import { parseBody, pictureLine } from "../../src/lib/post-text.ts";

const PICTURE = pictureLine({ src: "posts/0b1c2d3e-4f50-4617-8899-aabbccddeeff.webp", alt: "A leaf", caption: "Yellow, *really*", width: 1600, height: 1067, wide: false });

const BODY = [
  "We ask **twenty _questions_** and [read the answers](https://example.com/a_%28b%29).",
  "## What went wrong",
  "### First",
  "- one **bold**",
  "- two",
  "1. first",
  "2. second",
  "> A quote with _style_",
  "---",
  PICTURE,
  "## كيف نصنع",
  "\\- a dash, \\# a sign, 3 \\* 4 = 12, a\\_b, \\<b\\>, 1\\. not a list",
].join("\n\n");

/** What the website shows of a text: its parts, and the words in them as they are read. */
function shown(body: string): string {
  const read = (block: object) =>
    Object.fromEntries(
      Object.entries(block).map(([key, value]) => [
        key,
        key === "items" ? (value as string[]).map((item) => parseInline(item)) : ["text", "caption"].includes(key) ? parseInline(String(value)) : value,
      ]),
    );
  const { intro, sections } = parseBody(body);
  return JSON.stringify({ intro: intro.map(read), sections: sections.map((section) => ({ ...section, title: parseInline(section.title), blocks: section.blocks.map(read) })) });
}

test("rich: a text goes into the editor and comes back as it was", () => {
  const back = toMarkdown(toDoc(BODY));
  assert.equal(shown(back), shown(BODY));
  assert.equal(toMarkdown(toDoc(back)), back);
});

test("rich: the document of the editor", () => {
  const doc = toDoc("Say **hi _there_**\n\n### Small\n\n- a");
  assert.deepEqual(doc.content?.[0], {
    type: "paragraph",
    content: [
      { type: "text", text: "Say " },
      { type: "text", text: "hi ", marks: [{ type: "bold" }] },
      { type: "text", text: "there", marks: [{ type: "bold" }, { type: "italic" }] },
    ],
  });
  assert.deepEqual(doc.content?.[1], { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Small" }] });
  assert.deepEqual(toDoc(""), { type: "doc", content: [{ type: "paragraph" }] });
});

test("rich: what the editor makes becomes signs that the website reads, and nothing else", () => {
  const text = (value: string, ...marks: RichNode["marks"][]) => ({ type: "text", text: value, marks: marks.flat() as RichNode["marks"] });
  const link = { type: "link" as const, attrs: { href: "https://a.example/x y" } };
  assert.equal(inlineOf([text("a "), text("b", [link, { type: "bold" }]), text("c", [{ type: "bold" }, link]), text(" *d* <e>")]), "a [**bc**](https://a.example/x%20y) \\*d\\* \\<e>");
  const doc = { type: "doc", content: [{ type: "paragraph", content: [text("- not a list")] }, { type: "paragraph" }, { type: "paragraph", content: [text("2. not one either")] }, { type: "codeBlock", content: [text("x")] }, { type: "heading", attrs: { level: 2 } }] };
  assert.equal(toMarkdown(doc), "\\- not a list\n\n2\\. not one either");
});
