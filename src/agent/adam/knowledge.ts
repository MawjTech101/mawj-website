// Loads Adam's knowledge base (about-mawj.md) with a short TTL cache so edits
// to the markdown are picked up without a redeploy in dev / long-running servers.

import { promises as fs } from "fs";
import path from "path";

export interface AdamKnowledge {
  version: string;
  lastUpdated: string;
  rawMarkdown: string;
}

let cached: AdamKnowledge | null = null;
let cachedAt = 0;
const TTL_MS = 5_000;

export async function loadKnowledge(): Promise<AdamKnowledge> {
  const now = Date.now();
  if (cached && now - cachedAt < TTL_MS) return cached;

  const filePath = path.join(process.cwd(), "src", "agent", "adam", "about-mawj.md");
  const raw = await fs.readFile(filePath, "utf-8");

  const fmMatch = raw.match(/^---\n([\s\S]+?)\n---/);
  let version = "0.0.0";
  let lastUpdated = "unknown";
  if (fmMatch) {
    const v = fmMatch[1].match(/version:\s*"?([^"\n]+)"?/);
    const u = fmMatch[1].match(/last_updated:\s*"?([^"\n]+)"?/);
    if (v) version = v[1].trim();
    if (u) lastUpdated = u[1].trim();
  }

  cached = { version, lastUpdated, rawMarkdown: raw };
  cachedAt = now;
  return cached;
}
