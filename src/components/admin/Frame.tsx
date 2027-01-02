"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { isLockedOut, stepNow, type Step } from "@/lib/dashboard/access";
import { at } from "@/lib/dashboard/people";
import { auth, functions } from "@/lib/dashboard/second-step";
import { nextVisits, readVisits } from "@/lib/dashboard/visits";
import type { Trouble } from "@/lib/plantai-admin";
import { AccessProvider, type Access } from "./access";
import { Said, useSaid } from "./Said";
import { Side } from "./Side";
import { useTesters } from "./testers/use-testers";

const VISITS = "mawj-dashboard-visits";

/** Notes that somebody is here, and returns when that was before. */
function visit(): Date | null {
  const visits = nextVisits(readVisits(localStorage.getItem(VISITS)), new Date());
  localStorage.setItem(VISITS, JSON.stringify(visits));
  return visits.before === null ? null : new Date(visits.before);
}

interface FrameProps {
  leave: (trouble: Exclude<Trouble, "failed">) => void;
  children: ReactNode;
}

/** The inside: the pages at the side, and the chosen one with its headline above its work. */
export function Frame({ leave, children }: FrameProps) {
  const path = usePathname();
  const [before] = useState(visit);
  const [step, setStep] = useState<Step>();
  const [headPlace, setHeadPlace] = useState<HTMLElement | null>(null);
  const { said, say, hush } = useSaid();
  const testers = useTesters(leave);

  useEffect(() => {
    visit();
    const note = () => void visit();
    document.addEventListener("visibilitychange", note);
    return () => document.removeEventListener("visibilitychange", note);
  }, [path]);

  const look = useCallback(() => {
    void stepNow(auth, functions).then((next) => {
      if (next === "signIn") leave("signed-out");
      else if (next === "closed") leave("refused");
      else setStep(next);
    });
  }, [leave]);

  const server = useMemo(
    () => ({
      async call(...request: Parameters<typeof functions.call>) {
        try {
          return await functions.call(...request);
        } catch (e) {
          if (isLockedOut(e)) look();
          throw e;
        }
      },
    }),
    [look],
  );

  const access = useMemo<Access>(
    () => ({ leave, step, look, server, testers, before, say, headPlace }),
    [leave, step, look, server, testers, before, say, headPlace],
  );

  return (
    <AccessProvider value={access}>
      <div className="ad-shell">
        <Side waiting={testers.all ? at(testers.all, "new").length : 0} onSignOut={() => leave("signed-out")} />
        <main className="ad-main">
          <div ref={setHeadPlace} className="ad-in ad-head" />
          {children}
        </main>
      </div>
      <Said said={said} hush={hush} />
    </AccessProvider>
  );
}
