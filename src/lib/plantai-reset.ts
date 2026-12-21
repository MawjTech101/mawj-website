import { createClient } from "@supabase/supabase-js";
import { PLANTAI_KEY, PLANTAI_URL } from "./plantai";
import { explainFailure, type Failure } from "./reset-password";

export interface RecoveryTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Sets the new password with the tokens of the mail. The client is its own: nothing is stored, nothing is refreshed,
 * nothing is read from the address, and it shares nothing with the dashboard's session.
 */
export async function changePassword(tokens: RecoveryTokens, password: string): Promise<"done" | Failure> {
  const client = createClient(PLANTAI_URL, PLANTAI_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "plantai-reset" },
  });
  try {
    const session = await client.auth.setSession({ access_token: tokens.accessToken, refresh_token: tokens.refreshToken });
    if (session.error) return explainFailure(session.error);
    const update = await client.auth.updateUser({ password });
    if (update.error) return explainFailure(update.error);
    // The password is changed; failing to close this short session changes nothing for the person.
    await client.auth.signOut({ scope: "local" }).catch(() => undefined);
    return "done";
  } catch (error) {
    return explainFailure(error);
  }
}
