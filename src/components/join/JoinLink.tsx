import { JOIN } from "@/content/join";
import { to, type Lang } from "@/lib/lang";

/** Opens the panel of JoinDialog.tsx. As long as the script is not there, it is a link to the page with the same form. */
export function JoinLink({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <a className={className} href={to(lang, "/plantai/test")} data-join="" aria-haspopup="dialog">
      {JOIN[lang].action}
    </a>
  );
}
