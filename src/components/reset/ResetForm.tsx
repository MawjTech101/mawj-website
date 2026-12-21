"use client";

import { useState, type FormEvent } from "react";
import { MIN_LENGTH, checkPasswords, type Failure, type PasswordProblem } from "@/lib/reset-password";

const PROBLEMS: Record<PasswordProblem | Exclude<Failure, "expired">, string> = {
  short: `Use at least ${MIN_LENGTH} characters.`,
  different: "The two passwords are not the same.",
  same: "That is your old password. Choose a new one.",
  weak: "That password is too easy to guess. Try a longer or less common one.",
  network: "No connection. Check your internet and try again.",
  other: "Something went wrong. Please try again.",
};

interface ResetFormProps {
  onSubmit: (password: string) => Promise<"done" | Failure>;
  onDone: () => void;
  onExpired: () => void;
}

/** Two fields, one button. Whatever goes wrong is told in plain words. */
export function ResetForm({ onSubmit, onDone, onExpired }: ResetFormProps) {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [isShown, setIsShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isBusy) return;
    const mistake = checkPasswords(password, repeat);
    if (mistake) return setProblem(mistake);
    setProblem(undefined);
    setIsBusy(true);
    const answer = await onSubmit(password);
    if (answer === "done") return onDone();
    if (answer === "expired") return onExpired();
    setIsBusy(false);
    setProblem(answer);
  }

  const type = isShown ? "text" : "password";
  return (
    <>
      <h1>Choose a new password</h1>
      <p>For your Plant AI account.</p>
      <form onSubmit={submit} noValidate>
        <label className="rp-field">
          New password
          <input type={type} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="rp-field">
          Repeat new password
          <input type={type} autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        </label>
        <label className="rp-show">
          <input type="checkbox" checked={isShown} onChange={(e) => setIsShown(e.target.checked)} />
          Show passwords
        </label>
        <p className="rp-problem" role="alert">
          {problem && PROBLEMS[problem]}
        </p>
        <button type="submit" className="button rp-button" aria-disabled={isBusy || undefined}>
          {isBusy ? "Saving…" : "Change password"}
        </button>
      </form>
    </>
  );
}
