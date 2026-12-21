"use client";

import { useEffect, useRef } from "react";
import type { PostText } from "@/lib/blog";
import type { Objection } from "@/lib/dashboard/posts";
import type { Lang } from "@/lib/lang";
import { Details } from "./Details";

interface DetailsSheetProps {
  text: PostText;
  isAddressFixed: boolean;
  onChange: (next: Partial<PostText>) => void;
  onLang: (lang: Lang) => void;
  objectionAt: (field: keyof PostText) => Objection | null;
  onOffline: (() => void) | undefined;
  onDelete: (() => void) | undefined;
  onClose: () => void;
}

/** What is set once, out of the way of the text: who, in which language, at which address. */
export function DetailsSheet({ onClose, ...details }: DetailsSheetProps) {
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => sheet.current?.showModal(), []);

  return (
    <dialog
      ref={sheet}
      className="ad-sheet"
      aria-labelledby="details-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && sheet.current?.close()}
    >
      <div className="ad-sheet-in">
        <h2 id="details-title">Details</h2>
        <Details {...details} />
        <button type="button" className="button" onClick={() => sheet.current?.close()}>
          Done
        </button>
      </div>
    </dialog>
  );
}
