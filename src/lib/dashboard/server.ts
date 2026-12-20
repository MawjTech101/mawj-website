/** The Edge Functions of an app. They decide; the page only shows. */

const TIMEOUT_MS = 30_000;

export type Json = Record<string, unknown>;

/** A request that gave no result. Never holds what was sent or answered. */
export class ServerError extends Error {
  readonly code: string;
  /** For `invalid_email`: the place in the list that was sent. */
  readonly index: number | undefined;
  /** Without a clear answer, the server may still have done it. */
  readonly mayHaveWorked: boolean;

  constructor(
    code: string,
    {
      index,
      mayHaveWorked = false,
    }: {
      index?: number;
      mayHaveWorked?: boolean;
    } = {},
  ) {
    super(code);
    this.name = "ServerError";
    this.code = code;
    this.index = index;
    this.mayHaveWorked = mayHaveWorked;
  }
}

export interface Server {
  /** Calls an Edge Function and returns its answer; throws [ServerError]. */
  call(name: string, body: Json): Promise<Json>;
}

export interface ServerOptions {
  url: string;
  key: string;
  /** The access token of the session, or null without one. */
  token: () => Promise<string | null>;
  fetchFn?: (url: string, init: RequestInit) => Promise<Response>;
}

export function createServer({ url, key, token, fetchFn = (url, init) => fetch(url, init) }: ServerOptions): Server {
  return {
    async call(name, body) {
      const accessToken = await token();
      if (accessToken === null) throw new ServerError("unauthenticated");
      let res: Response;
      try {
        res = await fetchFn(`${url}/functions/v1/${name}`, {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      } catch {
        throw new ServerError("unreachable", { mayHaveWorked: true });
      }
      const answer = await jsonOf(res);
      if (!res.ok) throw refusal(res.status, answer);
      return answer ?? oddAnswer();
    },
  };
}

async function jsonOf(res: Response): Promise<Json | null> {
  try {
    const body: unknown = await res.json();
    const isObject = typeof body === "object" && body !== null && !Array.isArray(body);
    return isObject ? (body as Json) : null;
  } catch {
    return null;
  }
}

function refusal(status: number, answer: Json | null): ServerError {
  const error = answer?.error as Json | undefined;
  // Supabase itself also answers 401, without a code of ours.
  if (status === 401) return new ServerError("unauthenticated");
  const code = typeof error?.code === "string" ? error.code : `http_${status}`;
  return new ServerError(code, {
    index: typeof error?.index === "number" ? error.index : undefined,
    mayHaveWorked: status >= 500 && code !== "auth_unavailable",
  });
}

/** It answered, but not what was agreed: what it did is not known. */
export const oddAnswer = (): never => {
  throw new ServerError("odd_answer", { mayHaveWorked: true });
};
