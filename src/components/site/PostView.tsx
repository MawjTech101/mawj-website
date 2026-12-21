import Image from "next/image";
import type { BlogContent } from "@/content/blog";
import type { Post } from "@/lib/blog";
import { parseInline, plainText } from "@/lib/inline";
import { dirOf, type Lang } from "@/lib/lang";
import { PaperText } from "./PaperText";

const POST_RULES = { italic: true };

/** Latin digits also in Arabic, as on the rest of the website. */
const LOCALES: Record<Lang, string> = { en: "en-GB", ar: "ar-u-nu-latn" };

interface PostProps {
  post: Post;
  /** In the language of the post, which is not always that of the page. */
  t: BlogContent;
}

/** The day of a post, and how long it takes to read it. */
export function PostFacts({ post, t }: PostProps) {
  const day = new Intl.DateTimeFormat(LOCALES[post.lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const minutes = new Intl.NumberFormat(LOCALES[post.lang], { style: "unit", unit: "minute", unitDisplay: "long" });
  return (
    <>
      <time dateTime={post.date}>{day.format(new Date(post.date))}</time>
      <span>
        {minutes.format(post.minutes)} {t.toRead}
      </span>
    </>
  );
}

/** A post with its picture. The dashboard shows it in the same way, next to the text that is being written. */
export function PostView({ post, t }: PostProps) {
  return (
    <>
      {post.picture && (
        <Image
          className="bl-picture wave-cut"
          src={post.picture}
          alt={post.pictureAlt}
          width={1200}
          height={800}
          loading="eager"
          sizes="(max-width: 1080px) 100vw, 1080px"
        />
      )}
      <div className="bl-body" lang={post.lang} dir={dirOf(post.lang)}>
        {post.sections.length > 1 && (
          <nav className="bl-contents" aria-label={t.contents}>
            <ul>
              {post.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{plainText(parseInline(section.title))}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="bl-text">
          <h1>{post.title}</h1>
          <p className="bl-by">
            <PostFacts post={post} t={t} />
            <span>
              {t.by} {post.author}
            </span>
          </p>
          <PaperText blocks={post.intro} rules={POST_RULES} />
          {post.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}>{plainText(parseInline(section.title))}</h2>
              <PaperText blocks={section.blocks} rules={POST_RULES} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
