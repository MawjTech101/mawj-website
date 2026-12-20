import { to, type Lang } from "@/lib/lang";
import { contentOf } from "@/lib/website";

/** Opens the panel of JoinDialog.tsx. As long as the script is not there, it is a link to the page with the same form. */
export async function JoinLink({ lang, className }: { lang: Lang; className?: string }) {
  const { action } = await contentOf("join", lang);
  return (
    <a className={className} href={to(lang, "/plantai/test")} data-join="" aria-haspopup="dialog">
      {action}
    </a>
  );
}
