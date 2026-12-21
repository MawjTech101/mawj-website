import { Extension, Node, mergeAttributes, type Editor, type Range } from "@tiptap/core";
import Blockquote from "@tiptap/extension-blockquote";
import ListItem from "@tiptap/extension-list-item";
import { Fragment } from "@tiptap/pm/model";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import { ReactNodeViewRenderer } from "@tiptap/react";
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from "@tiptap/suggestion";
import { PictureView } from "./PictureView";
import { ACTIONS, type Action } from "./actions";

/** A point of a list holds one paragraph: lists inside lists are not something the website shows. */
export const OnePointListItem = ListItem.extend({ content: "paragraph" });

/** A quote is one paragraph. Enter leads out of it, as in Medium. */
export const OneParagraphQuote = Blockquote.extend({
  content: "paragraph",
  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      Enter: ({ editor }) => {
        const { $from } = editor.state.selection;
        if ($from.depth < 2 || $from.node(1).type.name !== "blockquote") return false;
        const after = $from.after(1);
        return editor.chain().insertContentAt(after, { type: "paragraph" }).setTextSelection(after + 1).run();
      },
    };
  },
});

/** A picture in the text: from the bucket, with what it shows, a caption, its size and its width. */
export const Picture = Node.create({
  name: "picture",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      caption: { default: "" },
      width: { default: 1600 },
      height: { default: 1067 },
      wide: { default: false },
    };
  },

  parseHTML() {
    return [{ tag: "figure[data-picture]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes, { "data-picture": "" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(PictureView);
  },
});

/** What the "/" menu shows while somebody types. Set by the editor, read by its menu. */
export interface SlashState {
  items: Action[];
  rect: DOMRect | null;
  command: (action: Action) => void;
}

interface SlashOptions {
  onShow: (state: SlashState | null) => void;
  /** Gives the keys to the menu while it is open. True when the menu used the key. */
  onKey: (event: KeyboardEvent) => boolean;
}

/** Notion's way: "/" at the beginning of a line or after a space opens the same choices as "+". */
export const SlashCommand = Extension.create<SlashOptions>({
  name: "slashCommand",

  addOptions() {
    return { onShow: () => {}, onKey: () => false };
  },

  addProseMirrorPlugins() {
    const { onShow, onKey } = this.options;
    const show = (props: SuggestionProps<Action, Action>) =>
      onShow({ items: props.items, rect: props.clientRect?.() ?? null, command: props.command });
    return [
      Suggestion<Action, Action>({
        editor: this.editor,
        char: "/",
        startOfLine: false,
        allowSpaces: false,
        items: ({ query }) => ACTIONS.filter((action) => action.name.toLowerCase().startsWith(query.toLowerCase().trim())),
        command: ({ editor, range, props }) => {
          editor.chain().focus().deleteRange(range).run();
          props.run(editor);
        },
        render: () => ({
          onStart: show,
          onUpdate: show,
          onKeyDown: ({ event }: SuggestionKeyDownProps) => {
            if (event.key === "Escape") {
              onShow(null);
              return true;
            }
            return onKey(event);
          },
          onExit: () => onShow(null),
        }),
      }),
    ];
  },
});

/** Moves the part around the cursor one place up or down: the keyboard's way to drag. */
export function moveBlock(editor: Editor, step: -1 | 1): boolean {
  const { state, view } = editor;
  const { $from } = state.selection;
  if ($from.depth < 1) return false;
  const index = $from.index(0);
  const target = index + step;
  if (target < 0 || target >= state.doc.childCount) return false;
  const node = state.doc.child(index);
  const start = $from.before(1);
  const offset = state.selection.from - start;
  const tr = state.tr.delete(start, start + node.nodeSize);
  const place = step === -1 ? start - state.doc.child(target).nodeSize : start + state.doc.child(target).nodeSize;
  tr.insert(place, Fragment.from(node));
  tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(place + offset, tr.doc.content.size))));
  view.dispatch(tr.scrollIntoView());
  return true;
}

export const MoveBlocks = Extension.create({
  name: "moveBlocks",
  addKeyboardShortcuts() {
    return {
      "Alt-ArrowUp": ({ editor }) => moveBlock(editor, -1),
      "Alt-ArrowDown": ({ editor }) => moveBlock(editor, 1),
    };
  },
});

export type { Range };

/** What the "/" menu shows and which item is chosen, outside of React: the editor changes it, the menu reads it. */
export function createSlashStore() {
  let now: { state: SlashState | null; chosen: number } = { state: null, chosen: 0 };
  const listeners = new Set<() => void>();
  const set = (next: typeof now) => {
    now = next;
    listeners.forEach((listener) => listener());
  };
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot: () => now,
    show: (state: SlashState | null) => set({ state, chosen: 0 }),
    choose: (chosen: number) => set({ ...now, chosen }),
    /** The keys of the menu while it is open. True when it used the key. */
    key: (event: KeyboardEvent): boolean => {
      const { state, chosen } = now;
      if (!state || state.items.length === 0) return false;
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (step !== 0) {
        set({ state, chosen: (chosen + step + state.items.length) % state.items.length });
        return true;
      }
      if (event.key !== "Enter" && event.key !== "Tab") return false;
      state.command(state.items[chosen]);
      return true;
    },
  };
}

export type SlashStore = ReturnType<typeof createSlashStore>;

/** Lets ProseMirror move the part at `pos` when it is dropped somewhere else. */
export function startDragging(editor: Editor, pos: number, data: DataTransfer): void {
  const { view } = editor;
  const selection = NodeSelection.create(view.state.doc, pos);
  view.dispatch(view.state.tr.setSelection(selection));
  const slice = selection.content();
  data.effectAllowed = "move";
  data.setData("text/plain", slice.content.textBetween(0, slice.content.size, " "));
  const dom = view.nodeDOM(pos);
  if (dom instanceof HTMLElement) data.setDragImage(dom, 0, 0);
  view.dragging = { slice, move: true };
}
