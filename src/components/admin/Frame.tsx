"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Edge } from "@/components/site/Edge";
import { Wave } from "@/components/site/Wave";
import { isLockedOut, stepNow, type Step } from "@/lib/dashboard/access";
import { auth, functions } from "@/lib/dashboard/second-step";
import { nextVisits, readVisits } from "@/lib/dashboard/visits";
import type { Trouble } from "@/lib/plantai-admin";
import { AccessProvider, type Access } from "./access";
import { AdminBar } from "./AdminBar";
import { Said, useSaid } from "./Said";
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

/**
 * The inside: the bar of the website, the night with the wave and the headline of the page in it, and below it the paper
 * with the work. The wave stays when the page changes.
 */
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
      <AdminBar onSignOut={() => leave("signed-out")} />
      <main>
        <div className="ad-night" data-ground="dark">
          <Wave kind="rest" className="ad-wave" />
          <div ref={setHeadPlace} className="ad-in ad-head" />
        </div>
        <div className="ad-paper" data-ground="light">
          <Edge />
          {children}
        </div>
      </main>
      <Said said={said} hush={hush} />
    </AccessProvider>
  );
}
