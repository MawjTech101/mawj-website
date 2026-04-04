import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/fetch-article
 * Accepts { url: string } and returns parsed article data from a Medium (or similar) URL.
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

    // Extract metadata from the HTML
    const title = extractMeta(html, "og:title") || extractTag(html, "title");
    const excerpt =
      extractMeta(html, "og:description") ||
      extractMeta(html, "description");
    const author = extractMeta(html, "author") || "";
    const image = extractMeta(html, "og:image") || "";

    // Extract the article body content
    const content = extractArticleContent(html);

    return NextResponse.json({ title, excerpt, author, image, content });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

function extractMeta(html: string, name: string): string {
  // Try property= first (Open Graph), then name=
  const propertyRe = new RegExp(
    `<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const nameRe = new RegExp(
    `<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  // Also try content before property/name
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

function extractArticleContent(html: string): string {
  // Try to find the article body in Medium's structure
  // Medium wraps content in <article> tags
  const articleMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  const body = articleMatch?.[1] || html;

  // Convert HTML to simple markdown-like text
  let text = body;

  // Remove script/style tags
  text = text.replace(/<script[\s\S]*?<\/script>/gi, "");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<nav[\s\S]*?<\/nav>/gi, "");

  // Convert headings
  text = text.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n");
  text = text.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  text = text.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n");
  text = text.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, "\n#### $1\n");

  // Convert formatting
  text = text.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**");
  text = text.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, "**$1**");
  text = text.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, "*$1*");
  text = text.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, "*$1*");
  text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`");

  // Convert blockquotes
  text = text.replace(
    /<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi,
    "\n> $1\n"
  );

  // Convert list items
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n");
  text = text.replace(/<\/?[ou]l[^>]*>/gi, "\n");

  // Convert links
  text = text.replace(
    /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    "[$2]($1)"
  );

  // Convert paragraphs and line breaks
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<\/p>/gi, "\n\n");
  text = text.replace(/<p[^>]*>/gi, "");

  // Remove remaining HTML tags
  text = text.replace(/<[^>]+>/g, "");

  // Decode common HTML entities
  text = text.replace(/&amp;/g, "&");
  text = text.replace(/&lt;/g, "<");
  text = text.replace(/&gt;/g, ">");
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, " ");

  // Clean up whitespace
  text = text.replace(/\n{3,}/g, "\n\n");
  text = text.trim();

  return text;
}
