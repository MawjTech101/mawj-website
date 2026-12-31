"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { JoinContent } from "@/content/join";
import type { Lang } from "@/lib/lang";
import { JoinForm } from "./JoinForm";

/** A click that should stay in this window: no new tab, no download. */
const isPlain = (event: MouseEvent) =>
  event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

/** One panel for the whole website. Every link with data-join opens it. */
export function JoinDialog({ lang, t, store }: { lang: Lang; t: JoinContent; store: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isDone = useRef(false);
  const [round, setRound] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!isPlain(event) || !(event.target as Element).closest("a[data-join]")) return;
      event.preventDefault();
      dialog.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const open = dialog.current;
    return () => open?.close();
  }, [pathname]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="join"
      aria-label={t.action}
      onClick={(event) => event.target === event.currentTarget && close()}
      // Closing keeps what was written. Only after a sign-up the next one starts empty.
      onClose={() => {
        if (isDone.current) setRound((n) => n + 1);
        isDone.current = false;
      }}
    >
      <div className="join-in">
        <JoinForm key={round} lang={lang} t={t} store={store} title={t.title} onDone={() => (isDone.current = true)}>
          <button type="button" className="button" onClick={close}>
            {t.close}
          </button>
        </JoinForm>
        <button type="button" className="join-close" aria-label={t.close} onClick={close}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
