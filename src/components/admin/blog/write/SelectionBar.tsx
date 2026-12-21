"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { useState, type FormEvent } from "react";

export const isAllowed = (url: string) => /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|mailto:[^\s]+)$/.test(url);

/** "example.com" is meant as https://example.com. */
export const asAddress = (text: string) => {
  const url = text.trim();
  // Another kind of address, such as javascript:, stays as it is and is refused.
  if (url === "" || /^(https?:\/\/|\/|mailto:)/.test(url) || /^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
  return url.includes("@") && !url.includes("/") ? `mailto:${url}` : `https://${url}`;
};

/** What the marked words can become. */
export function useMarks(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: now }) => ({
      bold: now.isActive("bold"),
      italic: now.isActive("italic"),
      link: now.isActive("link"),
      heading: now.isActive("heading", { level: 2 }),
      small: now.isActive("heading", { level: 3 }),
      quote: now.isActive("blockquote"),
      href: (now.getAttributes("link").href as string | undefined) ?? "",
    }),
  });
}

/** Medium's way: marked words get a small bar above them. */
export function SelectionBar({ editor }: { editor: Editor }) {
  const marks = useMarks(editor);
  const [link, setLink] = useState<string>();
  const [problem, setProblem] = useState(false);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const url = asAddress(link ?? "");
    if (url === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else if (!isAllowed(url)) return setProblem(true);
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setLink(undefined);
    setProblem(false);
  };

  return (
    <BubbleMenu
      editor={editor}
      className="ad-bubble"
      // On a phone the bar above the keyboard does the same, and the phone has its own menu for marked words.
      shouldShow={({ editor: now, from, to }) => from !== to && !now.isActive("picture") && !window.matchMedia("(pointer: coarse)").matches}
      options={{ placement: "top", onHide: () => setLink(undefined) }}
    >
      {link === undefined ? (
        <div role="toolbar" aria-label="The marked words">
          <Tool label="Bold" isOn={marks.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
            <b>B</b>
          </Tool>
          <Tool label="Italic" isOn={marks.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
            <i>i</i>
          </Tool>
          <Tool label="Link" isOn={marks.link} onClick={() => setLink(marks.href)}>
            Link
          </Tool>
          <Tool label="Heading" isOn={marks.heading} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            H
          </Tool>
          <Tool label="Small heading" isOn={marks.small} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            h
          </Tool>
          <Tool label="Quote" isOn={marks.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
            &ldquo;
          </Tool>
        </div>
      ) : (
        <form className="ad-bubble-link" onSubmit={save}>
          <input
            autoFocus
            type="text"
            inputMode="url"
            aria-label="Address of the link"
            placeholder="https://"
            value={link}
            aria-invalid={problem || undefined}
            onChange={(event) => {
              setLink(event.target.value);
              setProblem(false);
            }}
            onKeyDown={(event) => event.key === "Escape" && setLink(undefined)}
          />
          <button type="submit">{link.trim() === "" && marks.link ? "Remove" : "Set"}</button>
          {problem && <p role="alert">Only https://, mail, or one of our pages.</p>}
        </form>
      )}
    </BubbleMenu>
  );
}

interface ToolProps {
  label: string;
  isOn: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function Tool({ label, isOn, onClick, children }: ToolProps) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={isOn} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}
