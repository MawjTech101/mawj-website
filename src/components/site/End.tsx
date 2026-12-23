import type { ReactNode } from "react";
import type { Lang } from "@/lib/lang";
import { contentOf } from "@/lib/website";
import { Chapter } from "./Chapter";

interface EndProps {
  lang: Lang;
  id: string;
  title: string;
  text: string;
  /** The way on. It carries data-key="Enter", so the big key in the sea and the one on the keyboard open it, too. */
  children: ReactNode;
  status?: string;
}

/** The last part of a page: the sun comes up, and it is an Enter key. */
export async function End({ lang, id, title, text, children, status }: EndProps) {
  const { enter } = await contentOf("shared", lang);
  return (
    <Chapter shot="sunrise" ground="light" length={1.5} className="end" labelledBy={id}>
      <div className="end-text">
        <h2 id={id}>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="end-way">
        <p className="keys">
          {children}
          <span className="for-keys">{enter}</span>
        </p>
        {status && <p>{status}</p>}
      </div>
    </Chapter>
  );
}
