/**
 * Reads the legal texts in content/plantai and the posts of the blog. They use a small part of Markdown: one title, "##"
 * sections, paragraphs, "- " lists, **bold** and links. Anything else is refused, so that no text goes online half read.
 */
export type Block =
  | { kind: "text"; text: string }
  | { kind: "list"; items: string[] }
  /** Only in posts, see post-text.ts. */
  | { kind: "ordered"; items: string[] }
  | { kind: "subheading"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "rule" }
  | ({ kind: "picture" } & Picture);

/** A picture in the text of a post. */
export interface Picture {
  /** A path in the bucket, posts/<uuid>.webp. */
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** As wide as the page, not only as the text. */
  wide: boolean;
}

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

export interface Paper {
  title: string;
  intro: Block[];
  sections: Section[];
}

const UNKNOWN = /^(\||>|#{3,}|```|\d+\. |\* |[ \t]+[-*] )|\{\{|<[a-z!/]/im;

export const idOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** The first thing in a text that is not supported, and the line in which it stands, counted from 1. */
export function unknownIn(text: string): { found: string; line: number } | null {
  const match = UNKNOWN.exec(text);
  return match && { found: match[0], line: text.slice(0, match.index).split("\n").length };
}

function blockOf(chunk: string): Block {
  const lines = chunk.split("\n");
  if (!lines[0].startsWith("- ")) return { kind: "text", text: lines.join(" ") };
  return { kind: "list", items: lines.map((line) => line.replace(/^- /, "")) };
}

export function parsePaper(file: string, text: string): Paper {
  const source = text.replace(/\r\n/g, "\n").trim();
  const unknown = unknownIn(source);
  if (unknown) throw new Error(`${file}: "${unknown.found}" is not supported, see src/lib/paper.ts`);

  const [head, ...chunks] = source.split(/\n{2,}/);
  if (!head.startsWith("# ")) throw new Error(`${file}: the first line has to be the title`);

  const paper: Paper = { title: head.slice(2), intro: [], sections: [] };
  for (const chunk of chunks) {
    if (chunk.startsWith("## ")) {
      const title = chunk.slice(3);
      const id = idOf(title) || "part";
      const same = paper.sections.filter((section) => section.id === id || section.id.startsWith(`${id}--`)).length;
      paper.sections.push({ id: same === 0 ? id : `${id}--${same + 1}`, title, blocks: [] });
      continue;
    }
    (paper.sections.at(-1)?.blocks ?? paper.intro).push(blockOf(chunk));
  }
  return paper;
}
