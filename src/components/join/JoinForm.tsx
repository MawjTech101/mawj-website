"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { JoinContent } from "@/content/join";
import { to, type Lang } from "@/lib/lang";
import { joinTest } from "@/lib/plantai";
import { EMAIL, mailto } from "@/lib/site";
import { APP_STORE_URL } from "@/lib/source";
import { PLATFORMS, isAddress, type Platform } from "@/lib/testers";

type Problem = "empty" | "invalid" | "busy" | "failed";

/** A phone that shows the app as soon as it is chosen. Its camera tells which one it is. */
function Phone({ platform }: { platform: Platform }) {
  return (
    <span className="jn-shape" data-phone={platform} aria-hidden="true">
      <Image src="/plantai/screen-today.webp" alt="" width={828} height={1639} sizes="160px" />
    </span>
  );
}

/** In English always, so that all mails about the test end up together. */
export const SUBJECT = "Join the test";

interface JoinFormProps {
  lang: Lang;
  t: JoinContent;
  /** The words on the button to the App Store. */
  store: string;
  /** Not on a page that has its own headline. */
  title?: string;
  onDone?: () => void;
  /** The way on after the thank-you. */
  children: ReactNode;
}

/** First the phone, then the address. The same form is in the panel and on /plantai/test. */
export function JoinForm({ lang, t, store, title, onDone, children }: JoinFormProps) {
  const id = useId();
  const [platform, setPlatform] = useState<Platform>();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<Problem>();
  const [isSending, setIsSending] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isDone) thanks.current?.focus();
  }, [isDone]);

  const refuse = (reason: Problem) => {
    setProblem(reason);
    if (reason === "empty" || reason === "invalid") field.current?.focus();
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (platform !== "android" || isSending) return;
    const address = email.trim();
    if (!address) return refuse("empty");
    if (!isAddress(address)) return refuse("invalid");
    // Nobody sees this field. A robot that fills in everything gets no thank-you for it, and a person the way to write.
    if (new FormData(event.currentTarget).get("leave_empty")) return refuse("failed");

    setProblem(undefined);
    setIsSending(true);
    const answer = await joinTest({ platform, email: address, lang });
    setIsSending(false);
    if (answer !== "ok") return refuse(answer);
    setIsDone(true);
    onDone?.();
  };

  if (isDone && platform) {
    const words = t.thanks;
    return (
      <div className="jn jn-thanks">
        <Phone platform={platform} />
        <h2 ref={thanks} tabIndex={-1}>
          {t.done}
        </h2>
        <p>
          {words.before} <bdi>{email.trim()}</bdi> {words.after}
        </p>
        {children}
      </div>
    );
  }

  return (
    <form className="jn" noValidate onSubmit={send}>
      {title && <h2>{title}</h2>}
      <fieldset>
        <legend>{t.phone}</legend>
        <div className="jn-phones">
          {PLATFORMS.map((name) => (
            <label key={name} className="jn-phone">
              <input type="radio" name="phone" value={name} checked={platform === name} onChange={() => setPlatform(name)} />
              <span className="jn-name">{t.phones[name].name}</span>
              <span className="jn-when">{t.phones[name].when}</span>
              <Phone platform={name} />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="jn-fold" data-open={platform ? "" : undefined} inert={!platform}>
        <div className="jn-rest" hidden={platform !== "iphone"}>
          <p className="jn-hint">{t.phones.iphone.hint}</p>
          <a className="button" href={APP_STORE_URL} data-store="">
            {store}
          </a>
        </div>
        <div className="jn-rest" hidden={platform === "iphone"}>
          <label className="jn-label" htmlFor={`${id}-email`}>
            {t.email}
          </label>
          <input
            ref={field}
            id={`${id}-email`}
            className="jn-email"
            type="email"
            name="email"
            dir="ltr"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setProblem(undefined);
            }}
            aria-invalid={problem === "empty" || problem === "invalid" || undefined}
            aria-describedby={`${id}-hint ${id}-problem`}
          />
          <p id={`${id}-hint`} className="jn-hint">
            {t.phones.android.hint}
          </p>
          <p id={`${id}-problem`} className="jn-problem" role="alert">
            {problem && t.problems[problem]}
            {(problem === "busy" || problem === "failed") && (
              <>
                {" "}
                {t.orWrite} <a href={mailto(SUBJECT)}>{EMAIL}</a>
              </>
            )}
          </p>
          <input className="only-read" type="text" name="leave_empty" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="button" aria-disabled={isSending || undefined}>
            {isSending ? t.sending : t.send}
          </button>
          <p className="jn-use">
            {t.use}{" "}
            {/* In a tab of its own: what is written here stays. */}
            <a href={to(lang, "/plantai/privacy")} target="_blank">
              {t.privacy}
            </a>
          </p>
        </div>
      </div>
    </form>
  );
}
