import assert from "node:assert/strict";
import { test } from "node:test";
import { METRICS } from "../../src/lib/dashboard/overview/days.ts";
import { ServerError, type Json } from "../../src/lib/dashboard/server.ts";
import { createHandler } from "../../src/lib/mcp/handler.ts";

const ID = "11111111-2222-4333-8444-555555555555";
const OTHER = "99999999-2222-4333-8444-555555555555";

const POST = {
  id: ID,
  status: "draft",
  lang: "en",
  slug: "a-dry-week",
  title: "A dry week",
  description: "What to do with plants in a dry week.",
  body: "Put a finger in the soil.",
  picture: "/plantai/photo-lily.webp",
  picture_alt: "A peace lily",
  author: "Sham",
  published_on: null,
  updated_at: "2027-01-02T10:00:00Z",
};

interface Result {
  isError?: boolean;
  content: { text: string }[];
}

type Answers = (body: Json) => unknown;

/** Clients of today get the answer as the only message of a stream. */
async function resultOf<T>(res: Response): Promise<T> {
  const message = /^data: (.+)$/m.exec(await res.text())?.[1];
  assert.ok(message, "no answer");
  return (JSON.parse(message) as { result: T }).result;
}

/** Plant AI's server, which keeps one post and remembers what it was asked. */
function setUp(answers: Answers = () => undefined) {
  const asked: Json[] = [];
  const keys: string[] = [];
  let post: Json = POST;
  let changes = 0;
  const answerOf = (body: Json): unknown => {
    const given = answers(body);
    if (given !== undefined) return given;
    const args = body.args as Json;
    if (body.do === "posts") return [post];
    if (body.do === "save_post") {
      post = { ...post, ...(args.post as Json), id: ID };
      return ID;
    }
    if (body.do === "set_post_status") {
      post = { ...post, status: args.status };
      return true;
    }
    return null;
  };
  const handle = createHandler({
    serverFor: (key) => ({
      call: async (name, body) => {
        assert.equal(name, "owner-access");
        keys.push(key);
        asked.push(body);
        return { answer: answerOf(body) };
      },
    }),
    onChange: () => void changes++,
  });
  const send = (method: string, params: Json, headers: Record<string, string> = { Authorization: "Bearer a-key" }) =>
    handle(
      new Request("https://www.mawjtech.com/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      }),
    );
  const use = async (name: string, args: Json = {}) => {
    const result = await resultOf<Result>(await send("tools/call", { name, arguments: args }));
    const { text } = result.content[0];
    return { text, isError: result.isError === true, json: () => JSON.parse(text) };
  };
  return { asked, keys, send, use, changes: () => changes, done: () => asked.map((body) => body.do) };
}

const refused = (code: string, options = {}) => (): never => {
  throw new ServerError(code, options);
};

test("mcp: without a key there is no answer", async () => {
  const { send, asked } = setUp();
  for (const headers of [{}, { Authorization: "Basic eA==" }, { Authorization: "Bearer " }]) {
    const res = await send("tools/list", {}, headers as Record<string, string>);
    assert.equal(res.status, 401);
  }
  assert.deepEqual(asked, []);
});

test("mcp: the key of the caller goes on to the server, and a wrong one is said", async () => {
  const good = setUp();
  await good.use("list_posts");
  assert.deepEqual(good.keys, ["a-key"]);
  const { text, isError } = await setUp(refused("unauthenticated")).use("overview");
  assert.equal(isError, true);
  assert.equal(text, "The key of this MCP is missing or wrong.");
});

test("mcp: the tools that others see the work of are marked", async () => {
  const { tools } = await resultOf<{ tools: { name: string; annotations: Json }[] }>(await setUp().send("tools/list", {}));
  const named = (isIt: (annotations: Json) => unknown) => tools.filter((tool) => isIt(tool.annotations)).map((tool) => tool.name);
  assert.deepEqual(named((a) => a.destructiveHint === true), ["set_post_online", "save_texts"]);
  assert.deepEqual(named((a) => a.readOnlyHint === true), ["overview", "error_details", "list_posts", "read_post", "list_texts"]);
});

test("mcp: one part of the overview that fails does not take the others along", async () => {
  const { use } = setUp((body) => {
    if (body.do === "testers") return { android: 3 };
    if (body.card === "problems") return refused("key_refused")();
    return undefined;
  });
  const overview = (await use("overview", { days: 7 })).json();
  assert.equal(overview.days_shown, 7);
  assert.deepEqual(overview.testers, { android: 3 });
  assert.deepEqual(overview.errors_last_14_days, { failed: "key_refused" });
  assert.deepEqual(overview.days, { failed: "odd_answer" });
});

test("mcp: the overview counts the days that were asked for, and names a service that is not connected", async () => {
  const days = [...Array.from({ length: 173 }, () => 9), ...Array.from({ length: 7 }, () => 2)];
  const numbers = Object.fromEntries(METRICS.map((metric) => [metric, { since: "2026-01-01", days }]));
  const { use, asked } = setUp((body) => (body.do === "days" ? { last: "2027-01-02", numbers } : undefined));
  const overview = (await use("overview", { days: 7 })).json();
  assert.equal(overview.days.last_day, "2027-01-02");
  const { total, total_before, per_day, counted_since } = overview.days.people;
  assert.deepEqual({ total, total_before, days: per_day.length, counted_since }, { total: 14, total_before: 63, days: 7, counted_since: "2026-01-01" });
  assert.deepEqual(asked.find((body) => body.do === "links")?.args, { days: 7 });
});

test("mcp: a new post is a draft with an address from its title", async () => {
  const { use, asked, changes } = setUp();
  const { json, isError } = await use("save_post", { title: "How often to water?", body: "Not by the calendar." });
  assert.equal(isError, false);
  const { post } = asked[0].args as { post: Json };
  assert.equal(post.slug, "how-often-to-water");
  assert.equal(post.lang, "en");
  assert.equal("id" in post, false);
  assert.equal(json().editor, `https://www.mawjtech.com/admin/blog/${ID}`);
  assert.equal(json().address, null);
  assert.equal(changes(), 0);
});

test("mcp: a change keeps the other fields", async () => {
  const { use, asked } = setUp();
  await use("save_post", { id: ID, title: "A very dry week" });
  const { post } = asked.find((body) => body.do === "save_post")?.args as { post: Json };
  assert.equal(post.id, ID);
  assert.equal(post.title, "A very dry week");
  assert.equal(post.body, POST.body);
  assert.equal(post.slug, POST.slug);
});

test("mcp: an unknown post is not made new", async () => {
  const { use, done } = setUp();
  const { isError, text } = await use("save_post", { id: OTHER, title: "x" });
  assert.equal(isError, true);
  assert.match(text, /no post/);
  assert.deepEqual(done(), ["posts"]);
});

test("mcp: a post with something missing does not go online", async () => {
  const { use, done, changes } = setUp((body) => (body.do === "posts" ? [{ ...POST, picture: "" }] : undefined));
  const { isError, text } = await use("set_post_online", { id: ID, is_online: true });
  assert.equal(isError, true);
  assert.match(text, /picture/);
  assert.deepEqual(done(), ["posts"]);
  assert.equal(changes(), 0);
});

test("mcp: online and off again, and the website is built again each time", async () => {
  const { use, changes } = setUp();
  const on = (await use("set_post_online", { id: ID, is_online: true })).json();
  assert.equal(on.status, "published");
  assert.equal(on.address, "https://www.mawjtech.com/blog/a-dry-week");
  const off = (await use("set_post_online", { id: ID, is_online: false })).json();
  assert.equal(off.status, "draft");
  assert.equal(changes(), 2);
});

test("mcp: what the database refuses comes back in words", async () => {
  const { use } = setUp((body) => (body.do === "save_post" ? refused("slug_taken")() : undefined));
  const { isError, text } = await use("save_post", { title: "Hello" });
  assert.equal(isError, true);
  assert.match(text, /^slug: /);
});

test("mcp: after a lost answer Claude is told to look first", async () => {
  const { use } = setUp((body) => (body.do === "save_post" ? refused("timeout", { mayHaveWorked: true })() : undefined));
  assert.match((await use("save_post", { title: "Hello" })).text, /look before trying again/);
});

test("mcp: texts are read with their changes, and only known ones are saved", async () => {
  const { use, asked, changes } = setUp((body) => (body.do === "texts" ? [] : undefined));
  const texts = (await use("list_texts", { page: "home" })).json() as { key: string; en: string; is_changed: boolean }[];
  assert.ok(texts.length > 5);
  assert.ok(texts.every((one) => one.key.startsWith("home.") && !one.is_changed));
  const change = { key: texts[0].key, lang: "en", value: "New words" };
  assert.deepEqual((await use("save_texts", { changes: [change] })).json(), { saved: 1 });
  assert.deepEqual(asked.at(-1), { do: "save_texts", args: { changes: [change] } });
  const before = asked.length;
  const unknown = await use("save_texts", { changes: [change, { ...change, key: "home.nothing" }] });
  assert.equal(unknown.isError, true);
  assert.equal(asked.length, before);
  assert.equal(changes(), 1);
});
