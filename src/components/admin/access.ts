import { createContext, use } from "react";
import type { Step } from "@/lib/dashboard/access";
import type { Server } from "@/lib/dashboard/server";
import type { Trouble } from "@/lib/plantai-admin";
import type { TesterList } from "./testers/use-testers";

/** What every page of the dashboard may ask of the frame around it. */
export interface Access {
  /** Back to the door: the session is too old, or the account is no admin any more. */
  leave: (trouble: Exclude<Trouble, "failed">) => void;
  /** What stands before Overview and Codes. Undefined until somebody has looked. */
  step: Step | undefined;
  /** Asks the server again. */
  look: () => void;
  /** The functions behind the second step. A refusal leads to a new look. */
  server: Server;
  testers: TesterList;
  /** When the owner was here before. Null the first time. */
  before: Date | null;
  /** Says at the lower edge what was done, for a moment. Some things can be undone. */
  say: (text: string, undo?: () => void) => void;
  /** The place in the night for the headline of a page. */
  headPlace: HTMLElement | null;
}

const AccessContext = createContext<Access | null>(null);

export const AccessProvider = AccessContext.Provider;

export function useAccess(): Access {
  const access = use(AccessContext);
  if (!access) throw new Error("Only inside the dashboard");
  return access;
}
