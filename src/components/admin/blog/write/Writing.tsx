"use client";

import type { Editor } from "@tiptap/core";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import { FloatingMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useAccess } from "@/components/admin/access";
import { makeSmaller } from "@/lib/dashboard/picture";
import { uploadPicture } from "@/lib/dashboard/posts-api";
import { toDoc, toMarkdown } from "@/lib/dashboard/rich";
import { dirOf, type Lang } from "@/lib/lang";
import { ACTIONS, onChoosePicture, type Action } from "./actions";
import { MoveBlocks, OneParagraphQuote, OnePointListItem, Picture, SlashCommand, createSlashStore, type SlashStore } from "./extensions";
import { Grip } from "./Grip";
import { PhoneBar } from "./PhoneBar";
import { SelectionBar } from "./SelectionBar";

/** Addresses that a link may have: our pages, the web and mail. */
const isAllowed = (url: string) => /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|mailto:[^\s]+)$/.test(url);

interface WritingProps {
  body: string;
  lang: Lang;
  onChange: (body: string) => void;
  /** Every picture that was sent, so that one that is taken out again can go. */
  onUploaded: (path: string) => void;
}

/** The text of the post, written on the page as readers will see it. */
export function Writing({ body, lang, onChange, onUploaded }: WritingProps) {
  const { say } = useAccess();
  const [slash] = useState(createSlashStore);
  const file = useRef<HTMLInputElement>(null);
  const place = useRef<number | null>(null);
  const changes = useRef(onChange);
  useEffect(() => {
    changes.current = onChange;
  });

  /** Makes pictures smaller, sends them, and puts them where they were dropped, pasted or chosen. */
  const addPictures = async (editor: Editor, files: File[], at: number) => {
    const pictures = files.filter((one) => one.type.startsWith("image/"));
    if (pictures.length === 0) return;
    say(pictures.length === 1 ? "The picture is on its way." : `${pictures.length} pictures are on their way.`);
    let position = at;
    for (const one of pictures) {
      const smaller = await makeSmaller(one);
      const src = smaller && (await uploadPicture(smaller.blob));
      if (!smaller) {
        say("This file cannot be read as a picture. Take a JPG, PNG or WebP.");
        continue;
      }
      if (!src) {
        say("The picture did not arrive. Check your connection and try again.");
        continue;
      }
      onUploaded(src);
      const node = { type: "picture", attrs: { src, alt: "", caption: "", width: smaller.width, height: smaller.height, wide: false } };
      editor.chain().insertContentAt(Math.min(position, editor.state.doc.content.size), node).run();
      position = editor.state.selection.to;
    }
    say(pictures.length === 1 ? "The picture is in. Say below it what it shows." : "The pictures are in.");
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        hardBreak: false,
        listItem: false,
        blockquote: false,
        dropcursor: { color: "#7b2ae6", width: 3 },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          defaultProtocol: "https",
          protocols: ["mailto"],
          isAllowedUri: (url) => isAllowed(url),
          shouldAutoLink: (url) => isAllowed(url.startsWith("http") || url.startsWith("mailto:") ? url : `https://${url}`),
        },
      }),
      OnePointListItem,
      OneParagraphQuote,
      Picture,
      MoveBlocks,
      Placeholder.configure({
        placeholder: ({ node, editor: { isEmpty } }) => {
          if (node.type.name === "heading") return node.attrs.level === 3 ? "Small heading" : "Heading";
          return isEmpty ? "Begin here. Type / for headings, lists, pictures and more." : "";
        },
      }),
      SlashCommand.configure({ onShow: slash.show, onKey: slash.key }),
    ],
    content: toDoc(body),
    editorProps: {
      // The bar above and the dock below cover the page there.
      scrollMargin: { top: 110, bottom: 120, left: 0, right: 0 },
      scrollThreshold: { top: 110, bottom: 120, left: 0, right: 0 },
      attributes: {
        class: "bl-text ad-rich",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "The text of the post",
      },
      handleDrop: (view, event) => {
        const files = [...(event.dataTransfer?.files ?? [])];
        if (files.length === 0 || !editorRef.current) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? view.state.selection.to;
        void addPictures(editorRef.current, files, at);
        return true;
      },
      handlePaste: (view, event) => {
        const files = [...(event.clipboardData?.files ?? [])];
        if (files.length === 0 || !editorRef.current) return false;
        void addPictures(editorRef.current, files, view.state.selection.to);
        return true;
      },
    },
    onUpdate: ({ editor: now }) => changes.current(toMarkdown(now.getJSON())),
  });
  const editorRef = useRef<Editor | null>(null);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    onChoosePicture((now) => {
      place.current = now.state.selection.to;
      file.current?.click();
    });
  }, []);

  if (!editor) return <div className="bl-text ad-rich ad-rich-waiting" />;

  return (
    <div className="ad-writing-text" dir={dirOf(lang)} lang={lang}>
      <EditorContent editor={editor} />
      <Grip editor={editor} />
      <SelectionBar editor={editor} />
      <FloatingMenu editor={editor} className="ad-plus" shouldShow={({ editor: now, state }) => {
          const { $from, empty } = state.selection;
          return now.isEditable && empty && $from.depth === 1 && $from.parent.type.name === "paragraph" && $from.parent.content.size === 0;
        }}>
        <Plus editor={editor} />
      </FloatingMenu>
      <PhoneBar editor={editor} />
      <SlashList store={slash} />
      <input
        ref={file}
        className="only-read"
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          void addPictures(editor, files, place.current ?? editor.state.selection.to);
        }}
      />
    </div>
  );
}

/** Medium's way: an empty line offers what can go there. */
/** The list of the "+" needs about this much room. Near the lower edge it opens upwards. */
const LIST_HEIGHT = 380;

function Plus({ editor }: { editor: Editor }) {
  const [opening, setOpening] = useState<"down" | "up">();
  const isOpen = opening !== undefined;
  const toggle = (button: HTMLElement) => {
    if (isOpen) return setOpening(undefined);
    setOpening(button.getBoundingClientRect().bottom + LIST_HEIGHT > window.innerHeight ? "up" : "down");
  };
  return (
    <div className="ad-plus-in">
      <button type="button" className="ad-plus-button" aria-expanded={isOpen} aria-label="Add something" onClick={(event) => toggle(event.currentTarget)}>
        <svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M10 4v12M4 10h12" />
        </svg>
      </button>
      {isOpen && (
        <div className="ad-plus-list" role="menu" data-up={opening === "up" || undefined}>
          {ACTIONS.map((action) => (
            <button
              key={action.name}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpening(undefined);
                action.run(editor);
              }}
            >
              {action.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The choices after "/", under the cursor. Up, down and Enter choose. */
function SlashList({ store }: { store: SlashStore }) {
  const { state, chosen } = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
  const rect = state?.rect;
  if (!state || !rect || state.items.length === 0) return null;
  const onChoose = store.choose;
  return (
    <div className="ad-slash" role="listbox" aria-label="Add" style={{ left: Math.min(rect.left, window.innerWidth - 320), top: rect.bottom + 8 }}>
      {state.items.map((action: Action, i) => (
        <button
          key={action.name}
          type="button"
          role="option"
          aria-selected={i === chosen}
          onMouseEnter={() => onChoose(i)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => state.command(action)}
        >
          <strong>{action.name}</strong>
          <span>{action.hint}</span>
          {action.keys && <kbd>{action.keys}</kbd>}
        </button>
      ))}
    </div>
  );
}

