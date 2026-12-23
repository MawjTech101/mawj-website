import { to, type Lang } from "@/lib/lang";
import { contentOf } from "@/lib/website";

interface JoinLinkProps {
  lang: Lang;
  className?: string;
  /** The Enter key opens it, too. */
  onEnter?: boolean;
}

/** Opens the panel of JoinDialog.tsx. As long as the script is not there, it is a link to the page with the same form. */
export async function JoinLink({ lang, className, onEnter }: JoinLinkProps) {
  const { action } = await contentOf("join", lang);
  return (
    <a className={className} href={to(lang, "/plantai/test")} data-join="" data-key={onEnter ? "Enter" : undefined} aria-haspopup="dialog">
      {action}
    </a>
  );
}
