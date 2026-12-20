import type { PostText } from "@/lib/blog";
import type { Objection } from "@/lib/dashboard/posts";
import { to, type Lang } from "@/lib/lang";

const LANGUAGES: { lang: Lang; label: string }[] = [
  { lang: "en", label: "English" },
  { lang: "ar", label: "Arabic" },
];

interface DetailsProps {
  text: PostText;
  /** People may have the link already, so a post that is online keeps its address and its language. */
  isAddressFixed: boolean;
  onChange: (next: Partial<PostText>) => void;
  onLang: (lang: Lang) => void;
  objectionAt: (field: keyof PostText) => Objection | null;
  onOffline: (() => void) | undefined;
  onDelete: (() => void) | undefined;
}

/** What is set once: who, in which language, at which address. And the ways to put a post away. */
export function Details({ text, isAddressFixed, onChange, onLang, objectionAt, onOffline, onDelete }: DetailsProps) {
  return (
    <div className="ad-details">
      <div className="ad-field">
        <label htmlFor="post-author">Written by</label>
        <input
          id="post-author"
          type="text"
          dir="auto"
          value={text.author}
          aria-invalid={objectionAt("author") ? true : undefined}
          aria-describedby="author-problem"
          onChange={(event) => onChange({ author: event.target.value })}
        />
        <p id="author-problem" className="ad-problem" role="alert">
          {objectionAt("author")?.text}
        </p>
      </div>

      <fieldset className="ad-choices" disabled={isAddressFixed}>
        <legend>Language</legend>
        <div>
          {LANGUAGES.map(({ lang, label }) => (
            <label key={lang}>
              <input type="radio" name="lang" checked={text.lang === lang} onChange={() => onLang(lang)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ad-field">
        <label htmlFor="post-slug">Address</label>
        <div className="ad-address">
          <span>mawjtech.com{to(text.lang, "/blog/")}</span>
          <input
            id="post-slug"
            type="text"
            dir="ltr"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={isAddressFixed}
            value={text.slug}
            aria-invalid={objectionAt("slug") ? true : undefined}
            aria-describedby="slug-hint slug-problem"
            onChange={(event) => onChange({ slug: event.target.value.toLowerCase().replace(/\s+/g, "-") })}
          />
        </div>
        <p id="slug-hint" className="ad-aside">
          {isAddressFixed ? "It stays as long as the post is online, because others may have the link." : "It comes from the title. You can change it until you publish."}
        </p>
        <p id="slug-problem" className="ad-problem" role="alert">
          {objectionAt("slug")?.text}
        </p>
      </div>

      {(onOffline || onDelete) && (
        <p className="ad-away">
          {onOffline && (
            <button type="button" className="ad-quiet" onClick={onOffline}>
              Take it offline
            </button>
          )}
          {onDelete && (
            <button type="button" className="ad-quiet ad-quiet-danger" onClick={onDelete}>
              Delete the post
            </button>
          )}
        </p>
      )}
    </div>
  );
}
