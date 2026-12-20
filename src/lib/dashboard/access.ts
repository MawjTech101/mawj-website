import { type Server, ServerError } from "./server.ts";

/** What stands between the owner and the pages. */
export type Step =
  | "signIn"
  /** The account has no authenticator app yet. */
  | "setUp"
  | "enterCode"
  /** Not an admin. */
  | "closed"
  | "unreachable"
  | "open";

export interface AuthState {
  isSignedIn(): Promise<boolean>;
  /** The ids of the authenticator apps that are confirmed. */
  apps(): Promise<readonly string[]>;
}

/** The codes of a refusal that another step can answer. */
const REFUSALS = ["unauthenticated", "admin_required", "second_factor_required"];

/** Whether the pages have to make room for one of the steps. */
export const isLockedOut = (error: unknown): boolean => error instanceof ServerError && REFUSALS.includes(error.code);

/**
 * Asks the server what this session may see. The page itself decides nothing:
 * whoever changes it only gets to a page without any data.
 */
export async function stepNow(auth: AuthState, server: Server): Promise<Step> {
  try {
    if (!(await auth.isSignedIn())) return "signIn";
    const answer = await server.call("promo-admin", { action: "check" });
    return answer.allowed === true ? "open" : "unreachable";
  } catch (e) {
    return await stepAfter(e, auth);
  }
}

async function stepAfter(error: unknown, auth: AuthState): Promise<Step> {
  switch (error instanceof ServerError ? error.code : "") {
    case "unauthenticated":
      return "signIn";
    case "admin_required":
      return "closed";
    case "second_factor_required":
      try {
        return (await auth.apps()).length > 0 ? "enterCode" : "setUp";
      } catch {
        return "unreachable";
      }
    default:
      return "unreachable";
  }
}
