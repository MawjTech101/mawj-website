"use client";

import { useSyncExternalStore } from "react";
import { isSoundOn, onSoundChange, toggleSound } from "@/lib/sound";

/** The keys can be heard. Whoever does not want that says so here, and it stays that way. */
export function SoundButton({ name }: { name: string }) {
  const isOn = useSyncExternalStore(onSoundChange, isSoundOn, () => true);
  return (
    <button type="button" className="bar-sound" aria-pressed={isOn} aria-label={name} onClick={toggleSound}>
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 8v4h3l4 3.5v-11L6 8Z" />
        <path d={isOn ? "M13 7.6a3.6 3.6 0 0 1 0 4.8M15.4 5.4a6.6 6.6 0 0 1 0 9.2" : "m13.2 8 4 4m0-4-4 4"} />
      </svg>
      <span className="bar-long">{name}</span>
    </button>
  );
}
