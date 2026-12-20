import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePaper, type Paper } from "./paper.ts";

const FOLDER = join(process.cwd(), "content", "plantai");

/** One of the legal texts of Plant AI. What the parser refuses stops the build. */
export function readPaper(file: string): Paper {
  return parsePaper(file, readFileSync(join(FOLDER, file), "utf8"));
}
