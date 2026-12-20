/** What a button above the text does: replaces a part of it, and marks something afterwards. */
export interface Edit {
  from: number;
  to: number;
  insert: string;
  select: [from: number, to: number];
}

/** The whole lines that a selection touches. */
function linesAround(text: string, from: number, to: number): [start: number, end: number] {
  const start = text.lastIndexOf("\n", from - 1) + 1;
  const end = text.indexOf("\n", to > from && text[to - 1] === "\n" ? to - 1 : to);
  return [start, end === -1 ? text.length : end];
}

/** Bold, or not bold any more. Without a selection it makes place for a word. */
export function toBold(text: string, from: number, to: number): Edit {
  const marked = text.slice(from, to);
  if (text.slice(from - 2, from) === "**" && text.slice(to, to + 2) === "**") {
    return { from: from - 2, to: to + 2, insert: marked, select: [from - 2, to - 2] };
  }
  const word = marked || "word";
  return { from, to, insert: `**${word}**`, select: [from + 2, from + 2 + word.length] };
}

/** The line becomes a heading, or a line of text again. */
export function toHeading(text: string, from: number, to: number): Edit {
  const [start, end] = linesAround(text, from, from);
  const line = text.slice(start, end);
  const insert = line.startsWith("## ") ? line.slice(3) : `## ${line.replace(/^(#+|-)\s*/, "") || "Heading"}`;
  return { from: start, to: Math.max(end, Math.min(to, end)), insert, select: [start + (insert.startsWith("## ") ? 3 : 0), start + insert.length] };
}

/** Each marked line becomes a point of a list, or text again. */
export function toList(text: string, from: number, to: number): Edit {
  const [start, end] = linesAround(text, from, to);
  const lines = text.slice(start, end).split("\n");
  const isList = lines.every((line) => line.startsWith("- ") || line.trim() === "");
  const insert = lines.length === 1 && lines[0] === "" ? "- " : lines.map((line) => change(line, isList)).join("\n");
  const place = insert === "- " ? start + 2 : start;
  return { from: start, to: end, insert, select: [place, start + insert.length] };
}

function change(line: string, isList: boolean): string {
  if (line.trim() === "") return line;
  return isList ? line.slice(2) : line.startsWith("- ") ? line : `- ${line}`;
}

const ADDRESS = "https://";

/** A link. Its address is marked, so that the right one can be pasted over it. */
export function toLink(text: string, from: number, to: number): Edit {
  const words = text.slice(from, to).replaceAll("\n", " ") || "words";
  const start = from + words.length + 3;
  return { from, to, insert: `[${words}](${ADDRESS})`, select: [start, start + ADDRESS.length] };
}

/** Where a line begins and ends. Lines are counted from 1. */
export function placeOf(text: string, line: number): [from: number, to: number] {
  const lines = text.split("\n");
  const from = lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
  return [from, from + (lines[line - 1]?.length ?? 0)];
}
