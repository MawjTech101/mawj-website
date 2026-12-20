/** Nobody knows whether it is this computer or the server, so neither is blamed. */
export const unreachableText = "The server could not be reached. Check your connection, or try again in a few minutes.";

export const somethingWrongText = "Something went wrong. Try again.";

const CODE_PROBLEMS: Record<string, string> = {
  unreachable: unreachableText,
  over_request_rate_limit: "Too many attempts. Wait a few minutes and try again.",
  mfa_verification_failed: "That code is not right. Type the newest one.",
  mfa_challenge_expired: "That took too long. Type the newest code.",
  mfa_ip_address_mismatch: "That took too long. Type the newest code.",
  mfa_totp_enroll_not_enabled:
    "Authenticator apps are turned off in Supabase. Turn them on first, under Authentication > Multi-Factor.",
  mfa_totp_verify_not_enabled:
    "Authenticator apps are turned off in Supabase. Turn them on first, under Authentication > Multi-Factor.",
};

/** What to say about a code or a new authenticator app that did not work. */
export const codeProblem = (code: string): string => CODE_PROBLEMS[code] ?? somethingWrongText;
