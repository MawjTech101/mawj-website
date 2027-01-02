import type { ReactNode } from "react";

interface CardProps {
  /** Also the address of the card on the page, such as #errors. */
  id: string;
  title: string;
  /** One line about what is counted. */
  note?: ReactNode;
  /** How much of the row it takes, out of twelve. */
  width: 4 | 6 | 8 | 12;
  children: ReactNode;
}

/** One part of the overview with its headline. */
export function Card({ id, title, note, width, children }: CardProps) {
  return (
    <section id={id} className="ad-card" data-width={width} aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`}>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}
