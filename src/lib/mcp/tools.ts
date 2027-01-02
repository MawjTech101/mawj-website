import { McpServer, type CallToolResult } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { LENGTHS, type Length } from "../dashboard/overview/days.ts";
import type { AdminPost } from "../dashboard/posts.ts";
import { ServerError, type Server } from "../dashboard/server.ts";
import { LANGS } from "../lang.ts";
import { FUNCTION, readOverview } from "./overview.ts";
import { loadPosts, missingIn, postWith, Refusal, savePost, setOnline } from "./posts.ts";
import { loadTexts, PAGES, saveTexts } from "./texts.ts";

const INSTRUCTIONS =
  "The numbers of Plant AI, and the blog and the texts of www.mawjtech.com. What is online is seen by everybody: show the owner " +
  "the exact words and wait for a clear yes before set_post_online, before save_post on a post that is online, and before save_texts.";

const BODY_RULES =
  'Markdown with only these: "## Heading", "### Smaller heading", paragraphs with **bold**, _italic_ and [links](https://...), "- " and "1. " lists, ' +
  '"> " quotes, "---" between parts, and pictures as ![What it shows](posts/<uuid>.webp "Caption"){1600x1067}. At most 60,000 signs.';

const READS = { readOnlyHint: true, openWorldHint: false };
const WRITES = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
/** Everybody sees what it does, so an app that asks before such a thing should ask. */
const PUBLISHES = { readOnlyHint: false, destructiveHint: true, openWorldHint: true };

const id = z.uuid().describe("The id of the post, from list_posts");

const WORDS: Record<string, string> = {
  unauthenticated: "The key of this MCP is missing or wrong.",
  http_404: "The function owner-access is not online at Supabase yet.",
  upstream_not_found: "Sentry does not know this error.",
  key_refused: "The other service does not accept its key.",
};

const problemOf = (e: unknown): string => {
  if (e instanceof Refusal) return e.message;
  if (!(e instanceof ServerError)) return "The answer made no sense.";
  const words = WORDS[e.code] ?? `It failed: ${e.code}.`;
  return e.mayHaveWorked ? `${words} A change may have been made all the same, so look before trying again.` : words;
};

const text = (answer: unknown, isError = false): CallToolResult => ({
  content: [{ type: "text", text: typeof answer === "string" ? answer : JSON.stringify(answer) }],
  isError,
});

/** Errors come back as words, so that Claude can put things right. None of them says what the server knows. */
async function answered(work: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    return text(await work());
  } catch (e) {
    return text(problemOf(e), true);
  }
}

/** A post without its text, and where it is. */
const summary = (post: AdminPost) => ({
  id: post.id,
  status: post.status,
  lang: post.lang,
  title: post.title,
  slug: post.slug,
  published_on: post.published_on,
  updated_at: post.updated_at,
  missing_before_online: missingIn(post),
  editor: `https://www.mawjtech.com/admin/blog/${post.id}`,
  address: post.status === "published" ? `https://www.mawjtech.com${post.lang === "ar" ? "/ar" : ""}/blog/${post.slug}` : null,
});

export interface ToolsOptions {
  server: Server;
  /** Called after something that everybody sees has changed. */
  onChange: () => void;
}

/** What Claude can do for the owner. The key of the caller decides at Plant AI's server, for every call. */
export function createTools({ server, onChange }: ToolsOptions): McpServer {
  const mcp = new McpServer({ name: "mawj", version: "1.0.0" }, { instructions: INSTRUCTIONS });
  const published = <T>(answer: T): T => {
    onChange();
    return answer;
  };

  mcp.registerTool(
    "overview",
    {
      title: "All numbers",
      description:
        "Every number of the owner's dashboard: the website's visitors and links, new people, scans, plans, income (RevenueCat), " +
        "errors (Sentry) and testers. Downloads are not among them: only the App Store and Google Play know those.",
      inputSchema: z.object({
        days: z.union(LENGTHS.map((length) => z.literal(length)) as [z.ZodLiteral<Length>, z.ZodLiteral<Length>]).default(28),
      }),
      annotations: READS,
    },
    ({ days }) => answered(() => readOverview(server, days)),
  );

  mcp.registerTool(
    "error_details",
    {
      title: "More about an error",
      description: "The app versions, systems and phones that had an error, and the place in the code. Takes the id that overview gives.",
      inputSchema: z.object({ id: z.string().regex(/^\d{1,20}$/) }),
      annotations: READS,
    },
    (input) =>
      answered(async () => {
        const given = await server.call(FUNCTION, { do: "problem", id: input.id });
        return given.not_connected === true ? "Sentry is not connected." : given.answer;
      }),
  );

  mcp.registerTool(
    "list_posts",
    { title: "The blog posts", description: "Every post of the blog, drafts too, without its text.", annotations: READS },
    () => answered(async () => (await loadPosts(server)).map(summary)),
  );

  mcp.registerTool(
    "read_post",
    { title: "One blog post", description: "A post with its whole text.", inputSchema: z.object({ id }), annotations: READS },
    (input) =>
      answered(async () => {
        const post = await postWith(server, input.id);
        return { ...summary(post), description: post.description, body: post.body, picture: post.picture, picture_alt: post.picture_alt, author: post.author };
      }),
  );

  mcp.registerTool(
    "save_post",
    {
      title: "Write a blog post",
      description:
        "Without an id: a new draft, which nobody else sees. With an id: changes only the fields that are given, and if the post is " +
        "online everybody sees it at once. Before it can go online, a post needs every field.",
      inputSchema: z.object({
        id: id.optional(),
        lang: z.enum(LANGS).optional().describe("The language. A translation is a post of its own with the same slug"),
        title: z.string().max(120).optional(),
        description: z.string().max(300).optional().describe("One or two sentences for the list and for Google"),
        body: z.string().max(60_000).optional().describe(BODY_RULES),
        slug: z.string().max(80).optional().describe("The address, such as how-often-to-water. Without one it is made from the title"),
        picture: z.string().max(200).optional().describe("The cover: a path from picture_upload, or a picture of the website such as /plantai/photo-lily.webp"),
        picture_alt: z.string().max(300).optional().describe("What the cover shows, in a few words"),
        author: z.string().max(80).optional(),
      }),
      annotations: WRITES,
    },
    (input) =>
      answered(async () => {
        const post = summary(await savePost(server, input));
        return post.status === "published" ? published(post) : post;
      }),
  );

  mcp.registerTool(
    "set_post_online",
    {
      title: "Put a post online, or take it off",
      description: "Online everybody sees the post. Off, it is a draft again. Only after the owner has said yes to this post.",
      inputSchema: z.object({ id, is_online: z.boolean() }),
      annotations: PUBLISHES,
    },
    (input) => answered(async () => published(summary(await setOnline(server, input.id, input.is_online)))),
  );

  mcp.registerTool(
    "picture_upload",
    {
      title: "A place for a picture",
      description:
        "Gives an address for one picture of a post, at most 2 MB, good for two hours. Send the file there with PUT and its Content-Type, for example " +
        "curl -X PUT -H 'Content-Type: image/webp' -H 'Cache-Control: max-age=31536000' --data-binary @file.webp '<upload_url>'. Then use path in save_post.",
      inputSchema: z.object({ ending: z.enum(["webp", "jpg", "png"]) }),
      annotations: WRITES,
    },
    ({ ending }) => answered(async () => (await server.call(FUNCTION, { do: "picture", ending })).answer),
  );

  mcp.registerTool(
    "list_texts",
    {
      title: "The texts of a page",
      description: "Every text of one page of the website as it is now, in English and Arabic, with its key. shared is the menu and the footer.",
      inputSchema: z.object({ page: z.enum(PAGES) }),
      annotations: READS,
    },
    ({ page }) => answered(() => loadTexts(server, page)),
  );

  mcp.registerTool(
    "save_texts",
    {
      title: "Change texts of the website",
      description: "Online at once, all of them or none. Takes keys from list_texts; null brings the original back. Only after the owner has said yes to the words.",
      inputSchema: z.object({
        changes: z
          .array(z.object({ key: z.string().max(120), lang: z.enum(LANGS), value: z.string().min(1).max(2000).nullable() }))
          .min(1)
          .max(200),
      }),
      annotations: PUBLISHES,
    },
    ({ changes }) => answered(async () => published({ saved: await saveTexts(server, changes) })),
  );

  return mcp;
}
