/** What the page does with the link of the reset mail, and with what the server answers. No browser here, so it can be tested. */

/** The server's own minimum. */
export const MIN_LENGTH = 8;

export type Link = { kind: "recovery"; accessToken: string; refreshToken: string } | { kind: "expired" };

/**
 * Reads the address the browser arrived at. Tokens come in the fragment; errors may come in the fragment or the query.
 * Nothing is checked with the server: mail scanners open links, and a check would use them up.
 */
export function readLink(hash: string, search: string, now: number = Date.now()): Link {
  const fromHash = new URLSearchParams(hash.replace(/^#/, ""));
  const fromQuery = new URLSearchParams(search.replace(/^\?/, ""));
  const get = (name: string) => fromHash.get(name) ?? fromQuery.get(name) ?? "";

  if (get("error") || get("error_code") || get("error_description")) return { kind: "expired" };
  const accessToken = get("access_token");
  const refreshToken = get("refresh_token");
  if (get("type") !== "recovery" || !accessToken || !refreshToken) return { kind: "expired" };

  const expiresAt = Number(get("expires_at"));
  if (get("expires_at") && Number.isFinite(expiresAt) && expiresAt * 1000 <= now) return { kind: "expired" };
  return { kind: "recovery", accessToken, refreshToken };
}

export type PasswordProblem = "short" | "different";

export function checkPasswords(password: string, repeat: string): PasswordProblem | undefined {
  if (password.length < MIN_LENGTH) return "short";
  if (password !== repeat) return "different";
  return undefined;
}

/** "expired" sends the person to the expired view; the others stay on the form. */
export type Failure = "same" | "weak" | "expired" | "network" | "other";

interface Reported {
  code?: unknown;
  status?: unknown;
  name?: unknown;
  message?: unknown;
}

const EXPIRED_CODES = new Set([
  "session_expired",
  "session_not_found",
  "bad_jwt",
  "refresh_token_not_found",
  "refresh_token_already_used",
  "user_not_found",
  "otp_expired",
]);

/** Turns what supabase-js reports into one word. The raw text is never shown. */
export function explainFailure(error: unknown): Failure {
  if (typeof error !== "object" || error === null) return "other";
  const { code, status, name, message } = error as Reported;
  const text = typeof message === "string" ? message.toLowerCase() : "";

  if (code === "same_password" || text.includes("different from the old password")) return "same";
  if (code === "weak_password") return "weak";
  if (typeof code === "string" && EXPIRED_CODES.has(code)) return "expired";
  if (status === 401 || status === 403) return "expired";
  if (name === "AuthRetryableFetchError" || status === 0 || text.includes("failed to fetch") || text.includes("network")) {
    return "network";
  }
  return "other";
}
