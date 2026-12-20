import assert from "node:assert/strict";
import { test } from "node:test";
import { refusalOf } from "./refusal.ts";
import { createServer } from "../../src/lib/dashboard/server.ts";

const PROJECT = "https://project.example.com";

function setup(respond: () => Response | Promise<Response>, token: string | null = "the-token") {
  const calls: { url: string; init: RequestInit }[] = [];
  const server = createServer({
    url: PROJECT,
    key: "sb_publishable_x",
    token: () => Promise.resolve(token),
    fetchFn: (url, init) => {
      calls.push({ url: String(url), init: init! });
      return Promise.resolve().then(respond);
    },
  });
  return { server, calls };
}

const answer = (status: number, body: unknown) => () => new Response(JSON.stringify(body), { status });

test("server: a function, with the session and nothing else", async () => {
  const { server, calls } = setup(answer(200, { allowed: true }));
  const got = await server.call("promo-admin", { action: "check" });
  assert.deepEqual(got, { allowed: true });
  const [{ url, init }] = calls;
  assert.deepEqual(url, `${PROJECT}/functions/v1/promo-admin`);
  assert.deepEqual([init.method, init.body], ["POST", '{"action":"check"}']);
  assert.deepEqual(init.headers, {
    apikey: "sb_publishable_x",
    Authorization: "Bearer the-token",
    "Content-Type": "application/json",
  });
  assert.deepEqual([init.credentials, init.cache, init.redirect], ["omit", "no-store", "error"]);
});

test("server: without a session nothing is sent", async () => {
  const { server, calls } = setup(answer(200, {}), null);
  const e = await refusalOf(() => server.call("x", {}));
  assert.deepEqual([e.code, e.mayHaveWorked], ["unauthenticated", false]);
  assert.deepEqual(calls, []);
});

test("server: every failure has a code, and says whether it may have worked", async () => {
  const error = (code: string) => ({
    error: { code, message: "for developers" },
  });
  const cases: [() => Response, string, boolean][] = [
    [answer(403, error("admin_required")), "admin_required", false],
    [answer(400, error("invalid_email")), "invalid_email", false],
    [answer(503, error("auth_unavailable")), "auth_unavailable", false],
    [answer(500, error("internal")), "internal", true],
    // From Supabase itself, before our function runs.
    [answer(401, { code: 401, message: "x" }), "unauthenticated", false],
    [answer(404, { message: "no function" }), "http_404", false],
    [() => new Response("<html>", { status: 502 }), "http_502", true],
    [() => new Response("<html>", { status: 200 }), "odd_answer", true],
    [answer(200, [1]), "odd_answer", true],
    [
      () => {
        throw new TypeError("Failed to fetch");
      },
      "unreachable",
      true,
    ],
  ];
  for (const [respond, code, mayHaveWorked] of cases) {
    const { server } = setup(respond);
    const e = await refusalOf(() => server.call("x", {}));
    assert.deepEqual([e.code, e.mayHaveWorked], [code, mayHaveWorked], code);
    assert.deepEqual(e.message.includes("for developers"), false);
  }
});

test("server: which address of the list was wrong", async () => {
  const { server } = setup(answer(400, { error: { code: "invalid_email", index: 3 } }));
  const e = await refusalOf(() => server.call("x", {}));
  assert.deepEqual(e.index, 3);
});
