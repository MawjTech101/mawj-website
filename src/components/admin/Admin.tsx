"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { plantAi } from "@/lib/plantai-admin";
import { SignIn } from "./SignIn";
import { Testers } from "./Testers";

interface Access {
  session: Session | null;
  /** Came with a link from a mail that does not work any more. */
  linkFailed: boolean;
}

export function Admin() {
  const [access, setAccess] = useState<Access>();

  useEffect(() => {
    const linkFailed = new URLSearchParams(window.location.hash.slice(1)).has("error");
    if (linkFailed) window.history.replaceState(null, "", window.location.pathname);
    const { data } = plantAi().auth.onAuthStateChange((event, session) => {
      setAccess({ session, linkFailed: linkFailed && event === "INITIAL_SESSION" });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Only this device. The owner may be signed in on the phone as well.
  const signOut = () => plantAi().auth.signOut({ scope: "local" });

  return (
    <>
      <header className="ad-top">
        <Logo className="ad-logo" />
        {access?.session && (
          <button type="button" className="ad-quiet" onClick={signOut}>
            Sign out
          </button>
        )}
      </header>
      <main className="ad-main">
        {!access && <p role="status">One moment</p>}
        {access && !access.session && <SignIn linkFailed={access.linkFailed} />}
        {access?.session && <Testers key={access.session.user.id} onSignedOut={signOut} />}
      </main>
    </>
  );
}
