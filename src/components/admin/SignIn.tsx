"use client";

import { useState, type FormEvent } from "react";
import { plantAi } from "@/lib/plantai-admin";
import { isAddress } from "@/lib/testers";

const TOO_MANY = 429;
const NO_SUCH_ACCOUNT = "otp_disabled";

const PROBLEMS = {
  link: "That link is used up or too old. Ask for a new one.",
  invalid: "Something is wrong with this address. Please look at it again.",
  busy: "Only a few mails an hour can be sent. Please wait a while and try again.",
  failed: "No mail was sent. Check your connection and try again.",
} as const;

type Outcome = "sent" | Exclude<keyof typeof PROBLEMS, "link">;

async function askForLink(email: string): Promise<Outcome> {
  const { error } = await plantAi().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` },
  });
  // Whether there is an account is nobody's business, so the answer is the same as for a mail that was sent.
  if (!error || error.code === NO_SUCH_ACCOUNT) return "sent";
  return error.status === TOO_MANY ? "busy" : "failed";
}

export function SignIn({ linkFailed }: { linkFailed: boolean }) {
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | undefined>(linkFailed ? "link" : undefined);
  const [sentTo, setSentTo] = useState<string>();
  const [isSending, setIsSending] = useState(false);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    const address = email.trim();
    if (!isAddress(address)) return setProblem("invalid");
    setProblem(undefined);
    setIsSending(true);
    const outcome = await askForLink(address);
    setIsSending(false);
    if (outcome === "sent") setSentTo(address);
    else setProblem(outcome);
  };

  if (sentTo) {
    return (
      <div className="ad-sign" role="status">
        <h1>Look at your mail</h1>
        <p>If {sentTo} has an account, a link is on its way. Open it on this device. It works once.</p>
        <button type="button" className="ad-quiet" onClick={() => setSentTo(undefined)}>
          Use another address
        </button>
      </div>
    );
  }

  return (
    <form className="ad-sign" noValidate onSubmit={send}>
      <h1>Testers</h1>
      <p>We send you a link by email. There is no password.</p>
      <label htmlFor="email">Your email address</label>
      <input
        id="email"
        type="email"
        name="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-invalid={problem === "invalid" || undefined}
        aria-describedby="email-problem"
      />
      <p id="email-problem" className="ad-problem" role="alert">
        {problem && PROBLEMS[problem]}
      </p>
      <button type="submit" className="button" aria-disabled={isSending || undefined}>
        {isSending ? "Sending" : "Send the link"}
      </button>
    </form>
  );
}
