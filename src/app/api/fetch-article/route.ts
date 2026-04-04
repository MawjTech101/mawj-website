import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/fetch-article
 * Accepts { url: string } and returns parsed article data as clean HTML.
 */
export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${res.status}` },
        { status: 502 }
      );
    }

    const html = await res.text();

    const title = extractMeta(html, "og:title") || extractTag(html, "title");
    const excerpt =
      extractMeta(html, "og:description") ||
      extractMeta(html, "description");
    const author = extractMeta(html, "author") || "";
    const image = extractMeta(html, "og:image") || "";

    const content = extractArticleHtml(html);

    return NextResponse.json({ title, excerpt, author, image, content });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

function extractMeta(html: string, name: string): string {
  const propertyRe = new RegExp(
    `<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const nameRe = new RegExp(
    `<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const reversePropertyRe = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${name}["']`,
    "i"
  );
  const reverseNameRe = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${name}["']`,
    "i"
  );

  return (
    propertyRe.exec(html)?.[1] ||
    nameRe.exec(html)?.[1] ||
    reversePropertyRe.exec(html)?.[1] ||
    reverseNameRe.exec(html)?.[1] ||
    ""
  );
}

function extractTag(html: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([^<]+)</${tag}>`, "i");
  return re.exec(html)?.[1]?.trim() || "";
}

/**
 * Extract article content and return clean HTML
 * (keeps only safe semantic tags).
 */
function extractArticleHtml(html: string): string {
  const articleMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  let body = articleMatch?.[1] || html;

  // Strip non-content elements
  body = body.replace(/<script[\s\S]*?<\/script>/gi, "");
  body = body.replace(/<style[\s\S]*?<\/style>/gi, "");
  body = body.replace(/<nav[\s\S]*?<\/nav>/gi, "");
  body = body.replace(/<footer[\s\S]*?<\/footer>/gi, "");
  body = body.replace(/<header[\s\S]*?<\/header>/gi, "");
  body = body.replace(/<button[\s\S]*?<\/button>/gi, "");
  body = body.replace(/<svg[\s\S]*?<\/svg>/gi, "");
  body = body.replace(/<figure[\s\S]*?<\/figure>/gi, "");

  // Strip class/style/id/data attributes but keep href and src
  body = body.replace(
    /\s+(class|style|id|data-[\w-]+|role|aria-[\w-]+)=["'][^"']*["']/gi,
    ""
  );

  // Strip div/section/span wrappers but keep their content
  body = body.replace(/<\/?(div|section|span|figure|figcaption|picture|source)[^>]*>/gi, "");

  // Keep only allowed tags
  // This regex removes tags NOT in the allowed list
  body = body.replace(
    /<\/?(?!p|h[1-4]|ul|ol|li|a|strong|b|em|i|u|code|pre|blockquote|br|hr|img)[a-z][a-z0-9]*[^>]*>/gi,
    ""
  );

  // Normalize <b> to <strong>, <i> to <em>
  body = body.replace(/<b(\s|>)/gi, "<strong$1");
  body = body.replace(/<\/b>/gi, "</strong>");
  body = body.replace(/<i(\s|>)/gi, "<em$1");
  body = body.replace(/<\/i>/gi, "</em>");

  // Clean up whitespace
  body = body.replace(/\n{3,}/g, "\n\n").trim();

  // Remove empty paragraphs
  body = body.replace(/<p>\s*<\/p>/gi, "");

  return body;
}
