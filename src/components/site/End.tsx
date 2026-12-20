import type { ReactNode } from "react";
import { Edge } from "./Edge";
import { Wave } from "./Wave";

interface EndProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** The last part of a page: the wave of Mawj comes once more and goes down into the footer. */
export function End({ id, title, children }: EndProps) {
  return (
    <section className="end" data-ground="dark" aria-labelledby={id}>
      <div className="end-still" aria-hidden="true">
        <Edge />
      </div>
      <Wave kind="calm" className="end-wave" />
      <div className="end-text">
        <h2 id={id}>{title}</h2>
        {children}
      </div>
    </section>
  );
}
