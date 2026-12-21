"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { changePassword } from "@/lib/plantai-reset";
import type { RecoveryTokens } from "@/lib/plantai-reset";
import { readLink } from "@/lib/reset-password";
import { ResetForm } from "./ResetForm";

type View = { name: "loading" } | { name: "form"; tokens: RecoveryTokens } | { name: "done" } | { name: "expired" };

/** The page that the reset mail leads to. The tokens live in this component's memory and nowhere else. */
export function ResetPassword() {
  const [view, setView] = useState<View>({ name: "loading" });
  const isRead = useRef(false);

  useEffect(() => {
    // Strict mode runs this twice, and the second time the address is already clean.
    if (isRead.current) return;
    isRead.current = true;
    const link = readLink(window.location.hash, window.location.search);
    window.history.replaceState(null, "", window.location.pathname);
    setView(link.kind === "recovery" ? { name: "form", tokens: link } : { name: "expired" });
  }, []);

  return (
    <main className="rp">
      <section className="rp-card" aria-live="polite">
        <Logo className="rp-logo" />
        {view.name === "form" && (
          <ResetForm
            onSubmit={(password) => changePassword(view.tokens, password)}
            onDone={() => setView({ name: "done" })}
            onExpired={() => setView({ name: "expired" })}
          />
        )}
        {view.name === "done" && (
          <>
            <h1>Password changed</h1>
            <p>Your password is changed. Open Plant AI and sign in with your new password.</p>
          </>
        )}
        {view.name === "expired" && (
          <>
            <h1>Link expired</h1>
            <p>This link has expired or was already used. In Plant AI, tap Forgot password to get a new one.</p>
          </>
        )}
      </section>
    </main>
  );
}
