import { createMcpHandler } from "@modelcontextprotocol/server";
import type { Server } from "../dashboard/server.ts";
import { createTools } from "./tools.ts";

export interface HandlerOptions {
  /** Plant AI's server, asked with the key of the caller. */
  serverFor: (key: string) => Server;
  onChange: () => void;
}

const keyIn = (request: Request): string | null => /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;

/**
 * The MCP over HTTP. It knows no key itself: whatever the caller sends goes on to Plant AI's server, which checks it at every
 * call. Without one there is no answer at all.
 */
export function createHandler({ serverFor, onChange }: HandlerOptions): (request: Request) => Promise<Response> {
  const handler = createMcpHandler(({ authInfo }) => createTools({ server: serverFor(authInfo?.token ?? ""), onChange }));
  return async (request) => {
    const key = keyIn(request);
    if (key === null) return Response.json({ error: "A key is needed" }, { status: 401, headers: { "WWW-Authenticate": "Bearer" } });
    return await handler.fetch(request, { authInfo: { token: key, clientId: "claude", scopes: [] } });
  };
}
