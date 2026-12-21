import { escapeText, parseInline, type Inline } from "../inline.ts";
import type { Block, Picture } from "../paper.ts";
import { parseBody, pictureLine } from "../post-text.ts";

/**
 * Between the text of a post, which is Markdown, and the document of the editor, which is JSON in the form of Tiptap. Both
 * ways know exactly the same things, so nothing is lost in between, see post-text.ts.
 */

export type Mark = { type: "bold" } | { type: "italic" } | { type: "link"; attrs: { href: string } };

export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  text?: string;
  marks?: Mark[];
}

const ORDER = { link: 0, bold: 1, italic: 2 } as const;

// ---------- Markdown to the editor ----------

function textNodes(parts: Inline[], marks: Mark[] = []): RichNode[] {
  return parts.flatMap((part): RichNode[] => {
    if (part.kind === "text") return part.text ? [{ type: "text", text: part.text, ...(marks.length ? { marks } : {}) }] : [];
    const mark: Mark = part.kind === "link" ? { type: "link", attrs: { href: part.href } } : { type: part.kind };
    return textNodes(part.children, [...marks, mark].sort((a, b) => ORDER[a.type] - ORDER[b.type]));
  });
}

const words = (text: string): RichNode[] => textNodes(parseInline(text));

const paragraph = (text: string): RichNode => {
  const content = words(text);
  return { type: "paragraph", ...(content.length ? { content } : {}) };
};

const list = (type: string, items: string[]): RichNode => ({
  type,
  content: items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
});

function nodeOf(block: Block): RichNode {
  switch (block.kind) {
    case "text":
      return paragraph(block.text);
    case "subheading":
      return { type: "heading", attrs: { level: 3 }, content: words(block.text) };
    case "list":
      return list("bulletList", block.items);
    case "ordered":
      return list("orderedList", block.items);
    case "quote":
      return { type: "blockquote", content: [paragraph(block.text)] };
    case "rule":
      return { type: "horizontalRule" };
    case "picture": {
      const { src, alt, caption, width, height, wide } = block;
      return { type: "picture", attrs: { src, alt, caption, width, height, wide } };
    }
  }
}

/** The document for the editor. An empty text is one empty paragraph. */
export function toDoc(body: string): RichNode {
  const { intro, sections } = parseBody(body);
  const content = [
    ...intro.map(nodeOf),
    ...sections.flatMap((section) => [
      { type: "heading", attrs: { level: 2 }, content: words(section.title) },
      ...section.blocks.map(nodeOf),
    ]),
  ];
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

// ---------- The editor to Markdown ----------

const sameMark = (a: Mark, b: Mark) => a.type === b.type && (a.type !== "link" || (b.type === "link" && a.attrs.href === b.attrs.href));

/** An address in a link may not have spaces or brackets in Markdown. */
const safeHref = (href: string) => href.trim().replace(/[\s()]/g, (sign) => encodeURIComponent(sign));

const opening = (mark: Mark) => (mark.type === "bold" ? "**" : mark.type === "italic" ? "_" : "[");
const ending = (mark: Mark) => (mark.type === "bold" ? "**" : mark.type === "italic" ? "_" : `](${safeHref(mark.attrs.href)})`);

/** The words of a paragraph, a heading or a list item, with their signs. */
export function inlineOf(nodes: readonly RichNode[] = []): string {
  let out = "";
  let open: Mark[] = [];
  for (const node of nodes) {
    if (node.type !== "text" || !node.text) continue;
    const wanted = [...(node.marks ?? [])]
      .filter((mark): mark is Mark => mark.type in ORDER)
      .sort((a, b) => ORDER[a.type] - ORDER[b.type]);
    let same = 0;
    while (same < open.length && same < wanted.length && sameMark(open[same], wanted[same])) same++;
    out += open.slice(same).reverse().map(ending).join("");
    out += wanted.slice(same).map(opening).join("");
    open = wanted;
    out += escapeText(node.text.replace(/\s*\n\s*/g, " "));
  }
  return out + open.reverse().map(ending).join("");
}

/** A paragraph that begins like a list, a heading or a quote keeps its first sign as a sign. */
function asParagraph(text: string): string {
  if (/^\d{1,3}\. /.test(text)) return text.replace(".", "\\.");
  return /^(#|>|-|\+|\||!\[|\{\{|`)/.test(text) ? `\\${text}` : text;
}

const textOf = (node: RichNode) => (node.content ?? []).map((child) => inlineOf(child.content)).join(" ").trim();

function markdownOf(node: RichNode): string | null {
  switch (node.type) {
    case "paragraph": {
      const text = inlineOf(node.content).trim();
      return text ? asParagraph(text) : null;
    }
    case "heading": {
      const text = inlineOf(node.content).trim();
      return text ? `${node.attrs?.level === 3 ? "###" : "##"} ${text}` : null;
    }
    case "bulletList":
    case "orderedList": {
      const items = (node.content ?? []).map(textOf).filter(Boolean);
      return items.length ? items.map((item, i) => `${node.type === "bulletList" ? "-" : `${i + 1}.`} ${item}`).join("\n") : null;
    }
    case "blockquote": {
      const text = textOf(node);
      return text ? `> ${text}` : null;
    }
    case "horizontalRule":
      return "---";
    case "picture":
      return node.attrs?.src ? pictureLine(node.attrs as unknown as Picture) : null;
    default:
      return null;
  }
}

/** The text of the post, as the database keeps it. Empty parts are left out. */
export function toMarkdown(doc: RichNode): string {
  return (doc.content ?? []).flatMap((node) => markdownOf(node) ?? []).join("\n\n");
}
