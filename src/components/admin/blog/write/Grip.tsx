"use client";

import type { Editor } from "@tiptap/core";
import { useEffect, useState, type DragEvent } from "react";
import { startDragging } from "./extensions";

interface Place {
  pos: number;
  top: number;
}

/** A handle beside the part under the mouse. Dragging it moves the part. Alt and the arrows do the same. */
export function Grip({ editor }: { editor: Editor }) {
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(() => {
    const { view } = editor;
    const box = view.dom.parentElement?.parentElement;
    if (!box || window.matchMedia("(pointer: coarse)").matches) return;
    const look = (event: MouseEvent) => {
      const edge = view.dom.getBoundingClientRect();
      const found = view.posAtCoords({ left: edge.left + Math.min(40, edge.width / 2), top: event.clientY });
      if (!found) return;
      const $pos = view.state.doc.resolve(found.pos);
      const pos = $pos.depth === 0 ? found.inside : $pos.before(1);
      const dom = pos >= 0 ? (view.nodeDOM(pos) as HTMLElement | null) : null;
      if (!dom?.getBoundingClientRect) return;
      setPlace({ pos, top: dom.getBoundingClientRect().top - box.getBoundingClientRect().top });
    };
    box.addEventListener("mousemove", look);
    return () => box.removeEventListener("mousemove", look);
  }, [editor]);

  if (!place) return null;

  const start = (event: DragEvent) => startDragging(editor, place.pos, event.dataTransfer);

  return (
    <button
      type="button"
      className="ad-grip"
      draggable
      tabIndex={-1}
      aria-hidden="true"
      title="Drag to move. Or Alt and an arrow."
      style={{ top: place.top }}
      onDragStart={start}
    >
      <svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true">
        {[2, 8, 14].flatMap((y) => [2, 8].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />))}
      </svg>
    </button>
  );
}
