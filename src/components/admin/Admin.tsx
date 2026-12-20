"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { checkAdmin, plantAi, signOut, type Trouble } from "@/lib/plantai-admin";
import { Frame } from "./Frame";
import { forgetReadings } from "./overview/use-reading";
import { SignIn } from "./SignIn";

/** The server is asked first. Until it has said yes, there is only the door. */
export function Admin({ children }: { children: ReactNode }) {
  /** Undefined until the browser has looked for an earlier sign-in. */
  const [session, setSession] = useState<Session | null>();
  /** The account that the server knows as an admin. */
  const [admin, setAdmin] = useState<string>();
  const [stranger, setStranger] = useState<string>();
  const [hasNoAnswer, setHasNoAnswer] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const user = session?.user;
  const userId = user?.id;
  const email = user?.email ?? "This address";

  useEffect(() => {
    const { data } = plantAi().auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  const leave = useCallback(
    (trouble: Exclude<Trouble, "failed">) => {
      setStranger(trouble === "refused" ? email : undefined);
      setAdmin(undefined);
      forgetReadings();
      void signOut().then(() => setSession(null));
    },
    [email],
  );

  useEffect(() => {
    if (!userId) return;
    let isGone = false;
    void checkAdmin().then((result) => {
      if (isGone) return;
      setHasNoAnswer(!result.ok && result.trouble === "failed");
      if (result.ok) setAdmin(userId);
      else if (result.trouble !== "failed") leave(result.trouble);
    });
    return () => {
      isGone = true;
    };
  }, [userId, attempt, leave]);

  if (userId && admin === userId) {
    return (
      <Frame key={userId} leave={leave}>
        {children}
      </Frame>
    );
  }
  const onRetry = userId && hasNoAnswer ? () => setAttempt((n) => n + 1) : undefined;
  return <SignIn isOpen={session === null} stranger={stranger} onRetry={onRetry} />;
}
