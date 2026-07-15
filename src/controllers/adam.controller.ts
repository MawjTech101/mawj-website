import { NextRequest } from "next/server";
import * as adamService from "@/services/adam.service";

// In-memory per-IP rate limit. Good enough for a single-instance deploy;
// swap for a shared store if the site ever runs on multiple instances.
const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const hits = new Map<string, { count: number; windowStart: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    hits.set(ip, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

export async function handleAdamChat(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return Response.json(
      { error: "Too many messages. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: { messages?: unknown; locale?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const history = adamService.validateHistory(body.messages);
  if (!history) {
    return Response.json(
      { error: "messages must be a non-empty array of {role, content} ending with a user message" },
      { status: 400 }
    );
  }

  const locale = body.locale === "ar" ? "ar" : "en";

  try {
    const result = await adamService.askAdam(history, locale);
    return Response.json({ reply: result.reply }, { status: 200 });
  } catch (err) {
    console.error("[adam] chat failed:", err);
    return Response.json({ error: "Adam is unavailable right now" }, { status: 502 });
  }
}
