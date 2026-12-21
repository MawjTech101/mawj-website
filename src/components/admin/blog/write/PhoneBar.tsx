"use client";

import type { Editor } from "@tiptap/core";
import { useEffect, useState, type FormEvent } from "react";
import { ACTIONS } from "./actions";
import { asAddress, isAllowed, useMarks } from "./SelectionBar";

/** On a phone the bar sits above the keyboard while the text is being written. */
export function PhoneBar({ editor }: { editor: Editor }) {
  const marks = useMarks(editor);
  const [lift, setLift] = useState<number | null>(null);
  const [link, setLink] = useState<string>();

  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const viewport = window.visualViewport;
    const place = () => {
      // The field of a link takes the focus for a moment, and the bar stays.
      if (!editor.isFocused && !document.activeElement?.closest(".ad-phone-bar")) return setLift(null);
      setLift(viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0);
    };
    editor.on("focus", place);
    editor.on("blur", place);
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    return () => {
      editor.off("focus", place);
      editor.off("blur", place);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
    };
  }, [editor]);

  if (lift === null && link === undefined) return null;
  const keep = (event: React.MouseEvent | React.PointerEvent) => {
    if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
  };
  const picture = ACTIONS.find(({ name }) => name === "Picture");
  const saveLink = (event: FormEvent) => {
    event.preventDefault();
    const url = asAddress(link ?? "");
    if (url !== "" && !isAllowed(url)) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    (url === "" ? chain.unsetLink() : chain.setLink({ href: url })).run();
    setLink(undefined);
  };

  if (link !== undefined) {
    return (
      <form className="ad-phone-bar" style={{ bottom: lift ?? 0 }} onSubmit={saveLink}>
        <input autoFocus type="text" inputMode="url" aria-label="Address of the link" placeholder="https://" value={link} onChange={(event) => setLink(event.target.value)} />
        <button type="submit">Set</button>
        <button type="button" onClick={() => setLink(undefined)}>
          Close
        </button>
      </form>
    );
  }

  return (
    <div className="ad-phone-bar" role="toolbar" aria-label="Format" style={{ bottom: lift ?? 0 }} onPointerDown={keep}>
      <button type="button" aria-pressed={marks.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <b>B</b>
      </button>
      <button type="button" aria-pressed={marks.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <i>i</i>
      </button>
      <button type="button" aria-pressed={marks.link} onClick={() => setLink(marks.href)}>
        Link
      </button>
      <button type="button" aria-pressed={marks.heading} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        H
      </button>
      <button type="button" aria-label="List" onClick={() => editor.chain().focus().toggleBulletList().run()}>
        List
      </button>
      <button type="button" aria-pressed={marks.quote} aria-label="Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        &ldquo;
      </button>
      <button type="button" aria-label="Picture" onClick={() => picture?.run(editor)}>
        Picture
      </button>
    </div>
  );
}
