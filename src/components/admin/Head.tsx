import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAccess } from "./access";

/** The head of a page: its name, one line about how things stand, and what can be done here. */
export function Head({ children }: { children: ReactNode }) {
  const { headPlace } = useAccess();
  return headPlace && createPortal(children, headPlace);
}
