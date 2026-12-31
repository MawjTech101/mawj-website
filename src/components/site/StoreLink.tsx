import type { Lang } from "@/lib/lang";
import { APP_STORE_URL } from "@/lib/source";
import { contentOf } from "@/lib/website";

interface StoreLinkProps {
  lang: Lang;
  className?: string;
  /** The Enter key opens it, too. */
  onEnter?: boolean;
}

/** Plant AI in the App Store. Arrival.tsx adds where the visitor came from. */
export async function StoreLink({ lang, className, onEnter }: StoreLinkProps) {
  const { store } = await contentOf("plantai", lang);
  return (
    <a className={className} href={APP_STORE_URL} data-store="" data-key={onEnter ? "Enter" : undefined}>
      {store}
    </a>
  );
}
