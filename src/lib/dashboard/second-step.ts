import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { PLANTAI_KEY, PLANTAI_URL } from "../plantai";
import { plantAi } from "../plantai-admin";
import type { AuthState } from "./access";
import { createServer, ServerError, type Server } from "./server";
import { codeProblem, somethingWrongText } from "./words";

/** The name that the authenticator app shows. */
const NAME = "Plant AI dashboard";

/** A code or a new app that did not work. The code is Supabase's. */
class AuthProblem extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = "AuthProblem";
    this.code = code;
  }
}

export const problemOf = (error: unknown): string =>
  error instanceof AuthProblem ? codeProblem(error.code) : somethingWrongText;

type Failure = { code?: string | undefined } | null;

/** Throws when the answer is an error. */
function check({ error }: { error: Failure }): void {
  if (isAuthRetryableFetchError(error)) throw new AuthProblem("unreachable");
  if (error) throw new AuthProblem(error.code ?? "unknown");
}

/** The data of an answer; throws when it is an error. */
function dataOf<T>(answer: { data: T | null; error: Failure }): T {
  check(answer);
  if (answer.data === null) throw new AuthProblem("unknown");
  return answer.data;
}

/** The access token, renewed when it is about to run out. */
async function token(): Promise<string | null> {
  const { data, error } = await plantAi().auth.getSession();
  if (isAuthRetryableFetchError(error)) throw new ServerError("unreachable");
  return data.session?.access_token ?? null;
}

/** The two functions that only open after the second step. */
export const functions: Server = createServer({ url: PLANTAI_URL, key: PLANTAI_KEY, token });

const factors = async () => dataOf(await plantAi().auth.mfa.listFactors());

/** The ids of the authenticator apps that are confirmed. */
const apps = async () => (await factors()).totp.map((factor) => factor.id);

export const auth: AuthState = { isSignedIn: async () => (await token()) !== null, apps };

/** Whether a code was typed in this session. Only for the choice of the first page: the server decides by itself. */
export async function hasSecondStep(): Promise<boolean> {
  const { data } = await plantAi().auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.currentLevel === "aal2";
}

/** What an authenticator app needs to make codes for this account. */
export interface NewApp {
  id: string;
  /** A picture as an address, for an <img>. */
  qrCode: string;
  key: string;
}

/** Supabase gives the drawing as it is; some of its signs need a spelling. */
const svgAddress = (qrCode: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrCode.slice(qrCode.indexOf("<")))}`;

/** Begins to set up an authenticator app. It counts after the first code. */
export async function addApp(): Promise<NewApp> {
  const { mfa } = plantAi().auth;
  // Left over from a setup that was not finished.
  const unfinished = (await factors()).all.filter((f) => f.factor_type === "totp" && f.status === "unverified");
  for (const { id } of unfinished) check(await mfa.unenroll({ factorId: id }));
  const { id, totp } = dataOf(
    await mfa.enroll({ factorType: "totp", friendlyName: "Authenticator app", issuer: NAME }),
  );
  return { id, qrCode: svgAddress(totp.qr_code), key: totp.secret };
}

/** Raises the session with a code of the new app, or of one of those that are set up. */
export async function enterCode(code: string, newApp?: string): Promise<void> {
  let problem = new AuthProblem("mfa_verification_failed");
  for (const factorId of newApp ? [newApp] : await apps()) {
    try {
      check(await plantAi().auth.mfa.challengeAndVerify({ factorId, code }));
      return;
    } catch (e) {
      if (!(e instanceof AuthProblem)) throw e;
      problem = e;
      // It may be the code of another app.
      if (e.code !== "mfa_verification_failed") break;
    }
  }
  throw problem;
}
