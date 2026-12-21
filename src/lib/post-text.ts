import { ESCAPABLE } from "./inline.ts";
import { idOf, type Block, type Picture, type Section } from "./paper.ts";

/**
 * The text of a post. It is Markdown, with exactly what the editor in the dashboard can make:
 *
 *   ## Heading            ### Smaller heading      Paragraphs, with **bold**, _italic_ and [links](https://…)
 *   - a list              1. a numbered list       > a quote          --- a line between two parts
 *   ![What it shows](posts/<uuid>.webp "Caption"){1600x1067}           ...{1600x1067 wide} for the whole width
 *
 * A backslash at the beginning of a line keeps the sign there as it is. Anything else is refused, see obstacleIn.
 */

export type LineKind = "gap" | "heading" | "subheading" | "bullet" | "ordered" | "quote" | "rule" | "picture" | "text";

const PICTURE =
  /^!\[((?:\\.|[^\]\\])*)\]\((posts\/[0-9a-f-]{36}\.(?:webp|jpe?g|png))(?: "((?:\\.|[^"\\])*)")?\)\{(\d{1,5})x(\d{1,5})( wide)?\}$/;

const unescape = (text: string) => text.replace(/\\(.)/g, "$1");

export function readPicture(line: string): Picture | null {
  const match = PICTURE.exec(line.trim());
  if (!match) return null;
  const [, alt, src, caption = "", width, height, wide] = match;
  return { src, alt: unescape(alt), caption: unescape(caption), width: Number(width), height: Number(height), wide: wide !== undefined };
}

/** One line of Markdown for a picture. */
export function pictureLine({ src, alt, caption, width, height, wide }: Picture): string {
  const words = (text: string, signs: RegExp) => text.replace(/\s+/g, " ").trim().replace(signs, (sign) => `\\${sign}`);
  const title = caption.trim() ? ` "${words(caption, /[\\"]/g)}"` : "";
  return `![${words(alt, /[\\\]]/g)}](${src}${title}){${Math.round(width)}x${Math.round(height)}${wide ? " wide" : ""}}`;
}

export function lineKind(line: string): LineKind {
  if (line.trim() === "") return "gap";
  if (line.startsWith("\\") && ESCAPABLE.includes(line[1] ?? "")) return "text";
  if (line.startsWith("## ")) return "heading";
  if (line.startsWith("### ")) return "subheading";
  if (line.startsWith("- ")) return "bullet";
  if (/^\d{1,3}\. /.test(line)) return "ordered";
  if (line.startsWith("> ") || line === ">") return "quote";
  if (/^-{3,}$/.test(line.trim())) return "rule";
  if (readPicture(line)) return "picture";
  return "text";
}

interface Chunk {
  kind: LineKind;
  lines: string[];
  /** An empty line came after it: what follows is new. */
  isClosed: boolean;
}

/** Lines of the same kind that belong together: a paragraph, a list, a quote. */
function chunks(body: string): Chunk[] {
  const result: Chunk[] = [];
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const kind = lineKind(line);
    const last = result.at(-1);
    const isAlone = ["heading", "subheading", "rule", "picture"].includes(kind);
    if (kind === "gap") {
      if (last) last.isClosed = true;
    } else if (last && last.kind === kind && !isAlone && !last.isClosed) last.lines.push(line);
    else result.push({ kind, lines: [line], isClosed: false });
  }
  return result;
}

const join = (lines: string[]) => lines.map((line) => line.trim()).join(" ");

function blockOf({ kind, lines }: Chunk): Block | null {
  switch (kind) {
    case "subheading":
      return { kind: "subheading", text: lines[0].slice(4).trim() };
    case "bullet":
      return { kind: "list", items: lines.map((line) => line.slice(2).trim()) };
    case "ordered":
      return { kind: "ordered", items: lines.map((line) => line.replace(/^\d{1,3}\. /, "").trim()) };
    case "quote":
      return { kind: "quote", text: join(lines.map((line) => line.replace(/^>\s?/, ""))) };
    case "rule":
      return { kind: "rule" };
    case "picture": {
      const picture = readPicture(lines[0]);
      return picture && { kind: "picture", ...picture };
    }
    default:
      return { kind: "text", text: join(lines) };
  }
}

/** The text of a post in parts. Nobody has to think of empty lines between them. */
export function parseBody(body: string): { intro: Block[]; sections: Section[] } {
  const intro: Block[] = [];
  const sections: Section[] = [];
  for (const chunk of chunks(body)) {
    if (chunk.kind === "heading") {
      const title = chunk.lines[0].slice(3).trim();
      const id = idOf(title) || "part";
      const same = sections.filter((section) => section.id === id || section.id.startsWith(`${id}--`)).length;
      sections.push({ id: same === 0 ? id : `${id}--${same + 1}`, title, blocks: [] });
      continue;
    }
    const block = blockOf(chunk);
    if (block) (sections.at(-1)?.blocks ?? intro).push(block);
  }
  return { intro, sections };
}

/** The pictures of the bucket that a text shows. */
export function picturesIn(body: string): string[] {
  return body.split("\n").flatMap((line) => readPicture(line)?.src ?? []);
}

/** Why a text cannot go online, and the line in which the reason stands, counted from 1. */
export interface Obstacle {
  line: number;
  reason: string;
}

const LINE_RULES: [pattern: RegExp, reason: string][] = [
  [/^#{4,}/, "Only two sizes of headings work: ## and ###."],
  [/^# /, "The title stands above the text already. For a heading use ## or ###."],
  [/^#{2,3}\s*$/, "This heading is empty."],
  [/^\* /, "Begin a point of a list with a dash and a space, not with a star."],
  [/^\s+([-*]|\d+\.) /, "A list inside a list does not work. Take the spaces at the beginning away."],
  [/^\|/, "Tables do not work."],
  [/^```/, "Blocks of code do not work."],
  [/^\{\{/, "Two curly brackets do not work."],
];

const TEXT_RULES: [pattern: RegExp, reason: string][] = [
  [/(^|[^\\])<[a-zA-Z!/]/, "HTML does not work."],
  [/(^|[^\\])!\[/, "Add pictures with the editor, so that they are uploaded and have their size."],
  [
    /(^|[^\\])\[[^\]\n]*\]\((?!https?:\/\/[^\s)]|\/(?!\/)|mailto:[^\s)])[^)\n]*\)/,
    "A link needs a whole address that begins with https://, or a page of ours such as /plantai.",
  ],
];

/** The first thing in a text that keeps it from going online. */
export function obstacleIn(body: string): Obstacle | null {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  for (const [i, line] of lines.entries()) {
    const kind = lineKind(line);
    if (kind === "picture") continue;
    const reason =
      (kind === "text" && !line.startsWith("\\") ? LINE_RULES.find(([pattern]) => pattern.test(line))?.[1] : undefined) ??
      (kind === "heading" || kind === "subheading" ? LINE_RULES[2][0].test(line) && LINE_RULES[2][1] : undefined) ??
      TEXT_RULES.find(([pattern]) => pattern.test(line))?.[1];
    if (reason) return { line: i + 1, reason };
  }
  return null;
}
