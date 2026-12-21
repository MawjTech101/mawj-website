import type { Editor } from "@tiptap/core";

/** One thing to put into the text. The "+", the "/" menu and the bar on a phone offer the same ones. */
export interface Action {
  name: string;
  /** What it makes, in a few words. */
  hint: string;
  /** Markdown that does the same while typing. */
  keys?: string;
  run: (editor: Editor) => void;
}

/** Set by the editor: opens the dialog to choose a picture. */
let choosePicture: (editor: Editor) => void = () => {};
export const onChoosePicture = (open: (editor: Editor) => void) => {
  choosePicture = open;
};

export const ACTIONS: Action[] = [
  { name: "Heading", hint: "A new part of the post", keys: "## ", run: (e) => e.chain().focus().setHeading({ level: 2 }).run() },
  { name: "Small heading", hint: "Inside a part", keys: "### ", run: (e) => e.chain().focus().setHeading({ level: 3 }).run() },
  { name: "List", hint: "Points with a dash", keys: "- ", run: (e) => e.chain().focus().toggleBulletList().run() },
  { name: "Numbered list", hint: "Steps, one after the other", keys: "1. ", run: (e) => e.chain().focus().toggleOrderedList().run() },
  { name: "Quote", hint: "Words of somebody", keys: "> ", run: (e) => e.chain().focus().toggleBlockquote().run() },
  { name: "Picture", hint: "Upload one, or drop it here", run: (e) => choosePicture(e) },
  { name: "Line", hint: "Between two parts", keys: "---", run: (e) => e.chain().focus().setHorizontalRule().run() },
];
