"use client";

import { useId, useState, type ReactNode } from "react";

interface TurnCardProps {
  /** Which colours the card has, see src/styles/cards.css. */
  world: "deep" | "night" | "lime";
  title: string;
  text: string;
  turn: string;
  back: string;
  children: ReactNode;
}

/** A tall card. The front shows, the back explains, a tap turns it. */
export function TurnCard({ world, title, text, turn, back, children }: TurnCardProps) {
  const [turned, setTurned] = useState(false);
  const id = useId();

  return (
    <div className="turn" data-world={world} data-turned={turned || undefined}>
      <div className="turn-card">
        <div className="turn-front" inert={turned}>
          <h3>{title}</h3>
          <div className="turn-scene">{children}</div>
        </div>
        <div className="turn-back" id={id} aria-hidden={!turned}>
          <p>{text}</p>
        </div>
      </div>
      <button type="button" className="turn-button" aria-expanded={turned} aria-controls={id} onClick={() => setTurned((value) => !value)}>
        <span className="only-read">{turned ? `${back}: ${title}` : `${turn}: ${title}`}</span>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M16.5 8A7 7 0 0 0 4 6.2M3.5 12A7 7 0 0 0 16 13.8M4 2.8v3.4h3.4M16 17.2v-3.4h-3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
