"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { addApp, enterCode, problemOf, type NewApp } from "@/lib/dashboard/second-step";
import { useAccess } from "./access";
import { Failed } from "./Failed";
import { useCopy } from "./use-copy";
import { Waiting } from "./Waiting";

interface SecondStepProps {
  /** What is behind it, such as "the codes". */
  what: string;
  children: ReactNode;
}

/** Some pages hold more than a list: the server wants a code of the owner's phone for them, and asks for it here. */
export function SecondStep({ what, children }: SecondStepProps) {
  const { step, look } = useAccess();

  useEffect(() => {
    if (step === undefined) look();
  }, [step, look]);

  if (step === "open") return children;
  if (step === undefined) return <Waiting />;
  return (
    <div className="ad-in ad-parts">
      {step === "unreachable" && <Failed text="The server gave no answer." onRetry={look} />}
      {step === "enterCode" && (
        <section className="ad-step">
          <div>
            <h2>One code from your phone</h2>
            <p>
              It opens {what}. Your authenticator app shows six digits for &ldquo;Plant AI dashboard&rdquo;.
            </p>
          </div>
          <CodeForm action="Open" onDone={look} />
        </section>
      )}
      {step === "setUp" && <SetUp what={what} onDone={look} />}
    </div>
  );
}

const DIGITS = 6;

interface CodeFormProps {
  action: string;
  /** The app that is being set up. Otherwise it is one of those that are there. */
  newApp?: string;
  onDone: () => void;
}

function CodeForm({ action, newApp, onDone }: CodeFormProps) {
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);
  const digits = code.replace(/\D/g, "");

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    if (digits.length !== DIGITS) return setProblem("Type the six digits.");
    setProblem(undefined);
    setIsBusy(true);
    try {
      await enterCode(digits, newApp);
      onDone();
    } catch (e) {
      setCode("");
      setProblem(problemOf(e));
      setIsBusy(false);
    }
  };

  return (
    <form className="ad-code" noValidate onSubmit={send}>
      <label>
        <span className="only-read">Code from the app</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={DIGITS + 1}
          placeholder="000 000"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-invalid={problem ? true : undefined}
          aria-describedby="code-problem"
        />
      </label>
      <button type="submit" className="button" aria-disabled={isBusy || undefined}>
        {isBusy ? "One moment" : action}
      </button>
      <p id="code-problem" className="ad-problem" role="alert">
        {problem}
      </p>
    </form>
  );
}

/** In groups of four, because somebody may have to type it. */
const readable = (key: string): string => key.match(/.{1,4}/g)?.join(" ") ?? key;

function SetUp({ what, onDone }: { what: string; onDone: () => void }) {
  const [app, setApp] = useState<NewApp>();
  const [problem, setProblem] = useState<string>();
  const { copied, copy } = useCopy();

  const start = useCallback(() => {
    addApp().then(
      (made) => {
        setProblem(undefined);
        setApp(made);
      },
      (e) => setProblem(problemOf(e)),
    );
  }, []);
  useEffect(start, [start]);

  return (
    <section className="ad-step ad-set-up">
      <div>
        <h2>Your phone is the second key</h2>
        <p>
          It opens {what}, now and whenever you sign in. You need an authenticator app, such as Google Authenticator.
        </p>
        <ol>
          <li>In the app, scan this picture.</li>
          <li>Type the six digits that it shows.</li>
        </ol>
        {app && <CodeForm action="Turn it on" newApp={app.id} onDone={onDone} />}
        {problem && <Failed text={problem} onRetry={start} />}
        <p className="ad-aside">If Plant AI on your phone uses the same account, sign in there once more afterwards.</p>
      </div>
      {app && (
        <div className="ad-qr">
          {/* A drawing from Supabase, as an address of its own. There is nothing to make smaller. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={app.qrCode} alt="QR code for your authenticator app" width={224} height={224} />
          <p>
            No camera? Type this key:
            <code>{readable(app.key)}</code>
          </p>
          <button type="button" className="ad-quiet" onClick={() => void copy(app.key)}>
            {copied ? "Copied" : "Copy the key"}
          </button>
          <p>Keep it in a password manager. It lets you in when the phone is lost.</p>
        </div>
      )}
    </section>
  );
}
