import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads the legal texts in content/plantai and the posts in content/blog. They use a small part of Markdown: one title, "##" sections, paragraphs,
 * "- " lists, **bold** and links. Anything else stops the build, so that a new text cannot go online half read.
 */
export type Block = { kind: "text"; text: string } | { kind: "list"; items: string[] };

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

const FOLDER = join(process.cwd(), "content", "plantai");
const UNKNOWN = /^(\||>|#{3,}|```|\d+\. |\* |[ \t]+[-*] )|\{\{|<[a-z!/]/im;

const idOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function blockOf(chunk: string): Block {
  const lines = chunk.split("\n");
  if (!lines[0].startsWith("- ")) return { kind: "text", text: lines.join(" ") };
  return { kind: "list", items: lines.map((line) => line.replace(/^- /, "")) };
}

export function readPaper(file: string): Paper {
  return parsePaper(file, readFileSync(join(FOLDER, file), "utf8"));
}

export function parsePaper(file: string, text: string): Paper {
  const source = text.replace(/\r\n/g, "\n").trim();
  const unknown = UNKNOWN.exec(source);
  if (unknown) throw new Error(`${file}: "${unknown[0]}" is not supported, see src/lib/paper.ts`);

  const [head, ...chunks] = source.split(/\n{2,}/);
  if (!head.startsWith("# ")) throw new Error(`${file}: the first line has to be the title`);

  const paper: Paper = { title: head.slice(2), intro: [], sections: [] };
  for (const chunk of chunks) {
    if (chunk.startsWith("## ")) {
      const title = chunk.slice(3);
      paper.sections.push({ id: idOf(title), title, blocks: [] });
      continue;
    }
    (paper.sections.at(-1)?.blocks ?? paper.intro).push(blockOf(chunk));
  }
  return paper;
}
