// Copies the legal texts of Plant AI from the repository of the app:
//   node scripts/copy-legal.mjs <path to the app>/docs/legal
// The comment at the top of a file is a work list for us and does not belong on the website, so it stays behind.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FILES = ["privacy-policy.md", "terms-of-service.md", "support.md"];
const TARGET = join(import.meta.dirname, "..", "content", "plantai");

const source = process.argv[2];
if (!source) {
  console.error("Usage: node scripts/copy-legal.mjs <folder with the Markdown files>");
  process.exit(1);
}

mkdirSync(TARGET, { recursive: true });
for (const file of FILES) {
  const text = readFileSync(join(source, file), "utf8").replace(/\r\n/g, "\n").replace(/^\s*<!--[\s\S]*?-->\s*/, "");
  if (text.includes("{{") || text.includes("<!--")) {
    console.error(`${file} still has a placeholder or a comment. Nothing more was copied.`);
    process.exit(1);
  }
  writeFileSync(join(TARGET, file), text);
  console.log(`${file}: ${text.split(/\s+/).length} words`);
}
