import assert from "node:assert/strict";
import { test } from "node:test";
import { type Step, stepNow } from "../../src/lib/dashboard/access.ts";
import { ServerError } from "../../src/lib/dashboard/server.ts";

/** What the page shows when the server answers the question with this code. */
async function step(
  code: string | null,
  { isSignedIn = true, apps = [] as string[] | null } = {},
): Promise<[Step, number]> {
  let calls = 0;
  const auth = {
    isSignedIn: () => Promise.resolve(isSignedIn),
    apps: () => (apps ? Promise.resolve(apps) : Promise.reject(new Error("x"))),
  };
  const server = {
    call: () => {
      calls++;
      return code === null ? Promise.resolve({ allowed: true }) : Promise.reject(new ServerError(code));
    },
  };
  return [await stepNow(auth, server), calls];
}

test("access: the server decides what the page shows", async () => {
  assert.deepEqual(await step(null), ["open", 1]);
  assert.deepEqual(await step("admin_required", { apps: ["a"] }), ["closed", 1]);
  assert.deepEqual(await step("second_factor_required"), ["setUp", 1]);
  assert.deepEqual(await step("second_factor_required", { apps: ["a"] }), ["enterCode", 1]);
  assert.deepEqual(await step("unauthenticated"), ["signIn", 1]);
  for (const code of ["unreachable", "internal", "auth_unavailable", "x"]) {
    assert.deepEqual(await step(code), ["unreachable", 1], code);
  }
});

test("access: nobody is signed in, so nobody is asked", async () => {
  assert.deepEqual(await step(null, { isSignedIn: false }), ["signIn", 0]);
});

test("access: an answer that is not a yes opens nothing", async () => {
  const auth = {
    isSignedIn: () => Promise.resolve(true),
    apps: () => Promise.resolve([]),
  };
  for (const answer of [{}, { allowed: "yes" }, { allowed: false }]) {
    const server = { call: () => Promise.resolve(answer) };
    assert.deepEqual(await stepNow(auth, server), "unreachable");
  }
});

test("access: when the apps cannot be read, none is set up", async () => {
  assert.deepEqual(await step("second_factor_required", { apps: null }), ["unreachable", 1]);
});
