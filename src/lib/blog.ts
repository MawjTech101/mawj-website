import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parsePaper, type Paper } from "./paper.ts";

export interface Post extends Omit<Paper, "title"> {
  slug: string;
  title: string;
  description: string;
  /** 2026-12-20 */
  date: string;
  author: string;
  picture: string;
  pictureAlt: string;
  minutes: number;
}

const FOLDER = join(process.cwd(), "content", "blog");
const WORDS_PER_MINUTE = 220;
const FIELDS = ["title", "description", "date", "author", "picture", "pictureAlt"] as const;

export function parsePost(slug: string, source: string): Post {
  const found = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!found) throw new Error(`${slug}: the post has to begin with its details between two lines of ---`);

  const details = new Map(
    found[1].split("\n").map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()] as const;
    }),
  );
  const [title, description, date, author, picture, pictureAlt] = FIELDS.map((field) => {
    const value = details.get(field);
    if (!value) throw new Error(`${slug}: "${field}" is missing`);
    return value;
  });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${slug}: the date has to look like 2026-12-20`);

  const { intro, sections } = parsePaper(slug, `# ${title}\n\n${found[2].trim()}`);
  const minutes = Math.max(1, Math.round(found[2].split(/\s+/).length / WORDS_PER_MINUTE));
  return { slug, title, description, date, author, picture, pictureAlt, intro, sections, minutes };
}

/** The newest first. The README explains the folder and is no post. */
export function readPosts(): Post[] {
  return readdirSync(FOLDER)
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .map((file) => parsePost(file.slice(0, -3), readFileSync(join(FOLDER, file), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date));
}
