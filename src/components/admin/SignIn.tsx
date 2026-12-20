"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { Wave } from "@/components/site/Wave";
import { DOMAIN, isOurs, showGoogleButton } from "@/lib/google-sign-in";
import { plantAi } from "@/lib/plantai-admin";

const PROBLEMS = {
  loading: "Google's button did not load. Check your connection and reload the page.",
  refused: "Signing in did not work. Please try again.",
  stranger: `Only addresses that end in @${DOMAIN} can come in.`,
} as const;

interface SignInProps {
  /** Without it we do not know yet who is there. */
  isOpen: boolean;
  /** The address that was just sent back. */
  stranger?: string;
  /** There when the server gave no answer. */
  onRetry?: () => void;
}

/** The door: the resting wave of the website, and one button. */
export function SignIn({ isOpen, stranger, onRetry }: SignInProps) {
  return (
    <main className="ad-door">
      <Wave kind="rest" className="ad-door-wave" />
      <div className="ad-door-in">
        <Logo className="ad-door-logo" />
        {isOpen && (
          <>
            <h1>Dashboard</h1>
            <GoogleButton stranger={stranger} />
          </>
        )}
        {onRetry && (
          <>
            <p className="ad-door-problem" role="alert">
              The server gave no answer.
            </p>
            <button type="button" className="button ad-door-retry" onClick={onRetry}>
              Try again
            </button>
          </>
        )}
      </div>
    </main>
  );
}

function GoogleButton({ stranger }: { stranger?: string }) {
  const place = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS>();

  useEffect(() => {
    let isGone = false;
    const enter = async (token: string, nonce: string) => {
      if (!isOurs(token)) return setProblem("stranger");
      setProblem(undefined);
      const { error } = await plantAi().auth.signInWithIdToken({ provider: "google", token, nonce });
      if (error && !isGone) setProblem("refused");
    };
    if (place.current) {
      showGoogleButton(place.current, enter).catch(() => {
        if (!isGone) setProblem("loading");
      });
    }
    return () => {
      isGone = true;
    };
  }, []);

  return (
    <>
      <div ref={place} className="ad-google" />
      <p className="ad-door-problem" role="alert">
        {problem ? PROBLEMS[problem] : stranger && `${stranger} has no access.`}
      </p>
    </>
  );
}
