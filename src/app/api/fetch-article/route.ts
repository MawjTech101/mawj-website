import { refuseUnlessAdmin } from "@/lib/admin-auth";
import { articleHtml, metaContent, pageTitle } from "@/lib/article";
import { fetchPublicPage } from "@/lib/safe-fetch";

/** For the blog editor: reads an article from another website. Open to everybody, it would fetch any address for them. */
export async function POST(request: Request) {
  const refusal = await refuseUnlessAdmin();
  if (refusal) return refusal;

  const body: unknown = await request.json().catch(() => null);
  const url = typeof body === "object" && body !== null && "url" in body ? body.url : null;
  if (typeof url !== "string" || !URL.canParse(url)) return Response.json({ error: "An address is required" }, { status: 400 });

  try {
    const page = await fetchPublicPage(url);
    const image = metaContent(page, "og:image");
    return Response.json({
      title: metaContent(page, "og:title") || pageTitle(page),
      excerpt: metaContent(page, "og:description") || metaContent(page, "description"),
      author: metaContent(page, "author"),
      image: image.startsWith("https://") ? image : "",
      content: articleHtml(page),
    });
  } catch (error) {
    console.error("[fetch-article]", error);
    return Response.json({ error: "This page could not be read" }, { status: 502 });
  }
}
