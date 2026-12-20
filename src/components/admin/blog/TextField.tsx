"use client";

import { useRef, type KeyboardEvent } from "react";
import type { PostText } from "@/lib/blog";
import type { Objection } from "@/lib/dashboard/posts";
import { placeOf, toBold, toHeading, toLink, toList, type Edit } from "@/lib/dashboard/writing";
import { GrowingText } from "./GrowingText";

type Make = (text: string, from: number, to: number) => Edit;

const TOOLS: { label: string; make: Make; key?: string }[] = [
  { label: "Heading", make: toHeading },
  { label: "Bold", make: toBold, key: "b" },
  { label: "List", make: toList },
  { label: "Link", make: toLink, key: "k" },
];

interface TextFieldProps {
  text: PostText;
  onChange: (body: string) => void;
  objection: Objection | null;
}

/** The text with a few buttons above it. They write the signs that the website reads. */
export function TextField({ text, onChange, objection }: TextFieldProps) {
  const area = useRef<HTMLTextAreaElement | null>(null);

  const apply = (make: Make) => {
    const field = area.current;
    if (!field) return;
    const { from, to, insert, select } = make(field.value, field.selectionStart, field.selectionEnd);
    field.focus();
    field.setSelectionRange(from, to);
    // Typed by the browser, so that Ctrl+Z takes it back as well.
    if (!document.execCommand("insertText", false, insert)) {
      field.setRangeText(insert, from, to);
      onChange(field.value);
    }
    field.setSelectionRange(...select);
  };

  const onKey = (event: KeyboardEvent) => {
    const tool = (event.ctrlKey || event.metaKey) && !event.shiftKey && TOOLS.find(({ key }) => key === event.key.toLowerCase());
    if (!tool) return;
    event.preventDefault();
    apply(tool.make);
  };

  const goThere = () => {
    if (!area.current || !objection?.line) return;
    area.current.focus();
    area.current.setSelectionRange(...placeOf(area.current.value, objection.line));
  };

  return (
    <div className="ad-field ad-text">
      <label htmlFor="post-body">Text</label>
      <p id="body-problem" className="ad-problem" role="alert">
        {objection && (
          <>
            {objection.line && `Line ${objection.line}: `}
            {objection.text}
            {objection.line && (
              <button type="button" className="ad-quiet" onClick={goThere}>
                Show me
              </button>
            )}
          </>
        )}
      </p>
      <div className="ad-tools" role="toolbar" aria-label="For the marked words" aria-controls="post-body">
        {TOOLS.map(({ label, make }) => (
          // The text keeps its marked words.
          <button key={label} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => apply(make)}>
            {label}
          </button>
        ))}
      </div>
      <GrowingText
        onField={(field) => {
          area.current = field;
        }}
        id="post-body"
        dir="auto"
        lang={text.lang}
        value={text.body}
        aria-invalid={objection ? true : undefined}
        aria-describedby="body-problem"
        onKeyDown={onKey}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
