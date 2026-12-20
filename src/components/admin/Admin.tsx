"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { plantAi } from "@/lib/plantai-admin";
import { SignIn } from "./SignIn";
import { Testers } from "./Testers";

export function Admin() {
  /** Undefined until the browser has looked for an earlier sign-in. */
  const [session, setSession] = useState<Session | null>();

  useEffect(() => {
    const { data } = plantAi().auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  // Only this device. The owner may be signed in on the phone as well.
  const signOut = () => plantAi().auth.signOut({ scope: "local" });

  if (!session) return <SignIn isOpen={session === null} />;

  return (
    <>
      <header className="ad-top">
        <Logo className="ad-logo" />
        <button type="button" className="ad-quiet" onClick={signOut}>
          Sign out
        </button>
      </header>
      <main className="ad-main">
        <Testers key={session.user.id} email={session.user.email ?? ""} onSignedOut={signOut} />
      </main>
    </>
  );
}
