import type { ContentName } from "@/content";
import { draftKey, textNow, tidy, type Drafts } from "@/lib/dashboard/drafts";
import { FIELDS, fieldsOf, type Field } from "@/lib/dashboard/fields";
import { dirOf, type Lang } from "@/lib/lang";
import type { Changes } from "@/lib/texts";
import { GrowingText } from "../blog/GrowingText";

interface PageTextsProps {
  page: ContentName;
  lang: Lang;
  originals: ReadonlyMap<string, string>;
  saved: Changes;
  drafts: Drafts;
  /** `now` is what stands on the website. */
  onChange: (key: string, text: string, now: string) => void;
}

/** The texts of one page in one language, in groups with the headings that the page has. */
export function PageTexts({ page, lang, originals, saved, drafts, onChange }: PageTextsProps) {
  const texts = new Map([...originals].filter(([key]) => key.startsWith(`${page}.`)));
  const { groups, unseen } = FIELDS[page];
  const row = (field: Field) => (
    <TextRow key={field.key} field={field} lang={lang} original={originals.get(field.key) ?? ""} saved={saved.get(field.key)} draft={drafts.get(draftKey(lang, field.key))} onChange={onChange} />
  );

  return (
    <div className="ad-page-texts">
      {groups.map(({ title, entries }) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          {fieldsOf(page, entries, texts).map(row)}
        </section>
      ))}
      <details className="ad-unseen">
        <summary>For Google, and for people who do not see the pictures</summary>
        {fieldsOf(page, unseen, texts).map(row)}
      </details>
    </div>
  );
}

interface TextRowProps {
  field: Field;
  lang: Lang;
  original: string;
  saved: string | undefined;
  draft: string | undefined;
  onChange: (key: string, text: string, now: string) => void;
}

/** One text, at about the size that it has on the page. A text of the owner says so, and leads back to the original. */
function TextRow({ field, lang, original, saved, draft, onChange }: TextRowProps) {
  const now = textNow(new Map(saved === undefined ? [] : [[field.key, saved]]), new Map([[field.key, original]]), field.key);
  const shown = draft ?? now;
  const isOwn = shown.trim() !== original.trim();
  const id = `text-${field.key.replaceAll(".", "-")}`;

  return (
    <div className="ad-text-row" data-size={field.size} data-own={isOwn || undefined} data-draft={draft !== undefined || undefined}>
      <label htmlFor={id}>
        {field.name}
        {draft !== undefined ? <small>Not saved</small> : isOwn && <small>Yours</small>}
      </label>
      <div>
        <GrowingText
          id={id}
          rows={1}
          lang={lang}
          dir={dirOf(lang)}
          value={shown}
          aria-describedby={isOwn ? `${id}-original` : undefined}
          onChange={(event) => onChange(field.key, tidy(event.target.value), now)}
        />
        {isOwn && (
          <p id={`${id}-original`} className="ad-original">
            <span>Was: </span>
            <span lang={lang} dir={dirOf(lang)}>
              {original}
            </span>{" "}
            <button type="button" className="ad-quiet" onClick={() => onChange(field.key, original, now)}>
              Back to the original
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
