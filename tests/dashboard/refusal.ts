import assert from "node:assert/strict";
import { ServerError } from "../../src/lib/dashboard/server.ts";

/** The refusal that a request ends with. Fails when it ends well, or with something else. */
export async function refusalOf(work: () => Promise<unknown>): Promise<ServerError> {
  try {
    await work();
  } catch (e) {
    assert.ok(e instanceof ServerError, String(e));
    return e;
  }
  assert.fail("It was not refused");
}
