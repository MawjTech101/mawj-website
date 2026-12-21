"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Dock } from "@/components/admin/Dock";
import { Head } from "@/components/admin/Head";
import { useAsk } from "@/components/admin/use-ask";
import { PostFacts } from "@/components/site/PostView";
import { BLOG } from "@/content/blog";
import { slugOf, toPost, type PostText } from "@/lib/blog";
import { isSame, objectionTo, picturesOf, textOf, type AdminPost, type Objection } from "@/lib/dashboard/posts";
import { deletePost, removePictures, savePost, setPostStatus, type SaveResult } from "@/lib/dashboard/posts-api";
import { refreshBlog } from "@/lib/dashboard/refresh";
import { dayText, sinceText } from "@/lib/dashboard/visits";
import { dirOf, to, type Lang } from "@/lib/lang";
import { DetailsSheet } from "./DetailsSheet";
import { GrowingText } from "./GrowingText";
import { PictureField } from "./PictureField";
import { useKept } from "./use-kept";

/** The editor is large, and only this page needs it. */
const Writing = dynamic(() => import("./write/Writing").then((module) => module.Writing), {
  ssr: false,
  loading: () => <div className="ad-rich ad-rich-waiting" />,
});

const AUTHORS: Record<Lang, string> = { en: "Mohammad and Sham", ar: "محمد وشام" };
/** A draft saves itself after this pause in writing. */
const QUIET_MS = 2500;
/** The database keeps at most so many signs, and the editor says so before. */
const LONGEST = 60_000;
const NEAR_LONGEST = 54_000;

const EMPTY: PostText = {
  slug: "",
  lang: "en",
  title: "",
  description: "",
  body: "",
  picture: "",
  picture_alt: "",
  author: AUTHORS.en,
};

const NO_ANSWER = "Not saved. Check your connection. What you wrote is kept in this browser.";
const GONE = "Somebody has deleted this post. What you wrote is kept in this browser.";

/** An Arabic title has no Latin letters, so the day stands in for it. */
const addressFor = (title: string): string => slugOf(title) || (title.trim() && `post-${new Date().toISOString().slice(0, 10)}`);

const isOnline = (post: AdminPost | undefined) => post?.status === "published";

const CLOCK = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

interface EditorProps {
  /** Without it a new post begins. */
  post: AdminPost | undefined;
  others: AdminPost[];
}

/** One page: the cover, the title, the short description and the text, as the post will look. */
export function Editor({ post, others }: EditorProps) {
  const { leave, say } = useAccess();
  const router = useRouter();
  const [saved, setSaved] = useState(post);
  const [savedAt, setSavedAt] = useState<Date>();
  const [text, setText] = useState<PostText>(() => (post ? textOf(post) : EMPTY));
  /** The editor begins once with this text. Taking up a kept text begins it again. */
  const [start, setStart] = useState({ body: text.body, round: 0 });
  const [objection, setObjection] = useState<Objection | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [ask, dialog] = useAsk();
  const { offer, forget, take } = useKept(post?.id, saved ?? EMPTY, text);
  const isChanged = !isSame(text, saved ?? EMPTY);
  const online = isOnline(saved);
  /** Pictures that may have to go: those of the post, and every one sent while writing. */
  const pictures = useRef(new Set(post ? picturesOf(post) : []));
  const latest = useRef({ text, saved, others });
  useEffect(() => {
    latest.current = { text, saved, others };
  });

  const change = useCallback((next: Partial<PostText>) => {
    setText((now) => ({ ...now, ...next }));
    setObjection((now) => (now && now.field in next ? null : now));
  }, []);

  const changeTitle = (title: string) => {
    const isFollowing = !online && (text.slug === "" || text.slug === addressFor(text.title));
    change({ title, ...(isFollowing ? { slug: addressFor(title) } : {}) });
  };

  const changeLang = (lang: Lang) => change({ lang, ...(text.author === AUTHORS[text.lang] ? { author: AUTHORS[lang] } : {}) });

  const object = (next: Objection) => {
    setObjection(next);
    if (["author", "slug", "lang"].includes(next.field)) setIsDetailsOpen(true);
    requestAnimationFrame(() => {
      const field = document.getElementById(`post-${next.field}`);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
    });
  };

  const explain = (result: Exclude<SaveResult, { ok: true }>, isQuiet: boolean) => {
    if ("objection" in result) return isQuiet ? setObjection(result.objection) : object(result.objection);
    if (result.trouble === "gone") return say(GONE);
    if (result.trouble === "failed") return isQuiet ? undefined : say(NO_ANSWER);
    leave(result.trouble);
  };

  /** Pictures that none of `keep` and no other post shows. */
  const sweep = useCallback((keep: (PostText | undefined)[]) => {
    const used = new Set(keep.flatMap((one) => (one ? picturesOf(one) : [])));
    const away = [...pictures.current].filter((path) => !used.has(path));
    away.forEach((path) => pictures.current.delete(path));
    if (away.length > 0) void removePictures(away, latest.current.others);
  }, []);
  // Leaving the page: what is written now and what is saved may stay, the rest goes. Undo cannot bring it back any more.
  useEffect(() => () => sweep([latest.current.text, latest.current.saved]), [sweep]);

  /** Saves, and with `status` puts the post online or takes it offline. `isQuiet`: the draft saves itself. */
  const save = async (status: AdminPost["status"], isQuiet = false) => {
    if (isBusy) return;
    if (!text.title.trim() && !text.slug) return isQuiet ? undefined : object({ field: "title", text: "Give it a title first." });
    const wrong = objectionTo(text, status === "published");
    if (wrong) return isQuiet ? setObjection(wrong) : object(wrong);
    setIsBusy(true);
    if (!isQuiet) setObjection(null);
    const result = await savePost(text, saved?.id);
    const isStatusNew = result.ok && status !== (saved?.status ?? "draft");
    const last = isStatusNew && result.ok ? await setPostStatus(result.id, status) : result;
    setIsBusy(false);

    if (result.ok) {
      const now = new Date();
      const isDone = last.ok ? status : (saved?.status ?? "draft");
      const day = isDone === "published" ? (saved?.published_on ?? now.toISOString().slice(0, 10)) : (saved?.published_on ?? null);
      setSaved({ ...text, id: result.id, status: isDone, published_on: day, updated_at: now.toISOString() });
      setSavedAt(now);
      if (!saved) window.history.replaceState(null, "", `/admin/blog/${result.id}`);
      if (online || isDone === "published") refreshBlog(text.slug, isStatusNew && !others.some(isOnline));
      // Only on purpose: after a quiet save, Ctrl+Z may still bring a picture back.
      if (!isQuiet) sweep([text]);
    }
    if (!last.ok) return explain(last, isQuiet);
    if (isQuiet) return;
    if (status === "published") say(online ? "Saved. On the website in about a minute." : "Published. On the website in about a minute.");
    else say(online ? "Offline in about a minute. The text stays here as a draft." : "Saved as a draft.");
  };

  // A draft saves itself while somebody writes. A post that is online changes only when it is saved on purpose.
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    if (online || !isChanged || offer) return;
    const timer = setTimeout(() => void saveRef.current("draft", true), QUIET_MS);
    return () => clearTimeout(timer);
  }, [text, online, isChanged, offer]);

  const remove = async () => {
    if (!saved) return;
    const isDone = await ask({
      title: "Delete this post?",
      text: online ? "It goes from the website, and nobody can get it back." : "Nobody can get it back.",
      confirm: "Delete",
      cancel: "Keep",
      onConfirm: async () => {
        const result = await deletePost(saved, others);
        if (result.ok) return null;
        if (result.trouble !== "failed") leave(result.trouble);
        return "Not deleted. Check your connection and try again.";
      },
    });
    if (!isDone) return;
    pictures.current.clear();
    forget();
    if (online) refreshBlog(saved.slug, !others.some(isOnline));
    say("The post is deleted.");
    router.push("/admin/blog");
  };

  const now = new Date();
  const length = text.body.length;
  const state = isBusy
    ? "Saving"
    : objection && !isChanged
      ? "Saved"
      : isChanged
        ? online
          ? "Not saved"
          : objection
            ? "Not saved yet"
            : "Writing"
        : savedAt
          ? `Saved ${CLOCK.format(savedAt)}`
          : saved
            ? "Saved"
            : "New";
  const facts = (() => {
    try {
      return toPost({ ...text, body: text.body || "x" }, saved?.published_on ?? now.toISOString().slice(0, 10));
    } catch {
      return null;
    }
  })();

  return (
    <>
      <Head>
        <p className="ad-back">
          <Link href="/admin/blog">All posts</Link>
          <span>
            {online && saved?.published_on ? `Online since ${dayText(new Date(`${saved.published_on}T12:00:00Z`), now)}` : "Draft"}
          </span>
          {online && saved && (
            <a href={to(saved.lang, `/blog/${saved.slug}`)} target="_blank">
              Open it
            </a>
          )}
        </p>
        <h1 className="ad-write-title">{saved ? (online ? "Changes go online when you save them" : "It saves itself while you write") : "A new post"}</h1>
      </Head>

      {offer && (
        <div className="ad-in ad-offer" role="status">
          <p>You wrote more here, until {sinceText(new Date(offer.at), now)}, and did not save it.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setText(offer.text);
              setStart((then) => ({ body: offer.text.body, round: then.round + 1 }));
              take();
            }}
          >
            Go on with it
          </button>
          <button type="button" className="ad-quiet" onClick={forget}>
            Throw it away
          </button>
        </div>
      )}

      <article className="blog ad-page" lang={text.lang} dir={dirOf(text.lang)}>
        <PictureField
          text={text}
          onChange={change}
          objectionAt={(field) => (objection?.field === field ? objection : null)}
          onUploaded={(path) => pictures.current.add(path)}
        />
        <div className="bl-body">
          <div className="bl-text">
            <GrowingText
              id="post-title"
              className="ad-title-field"
              rows={1}
              dir="auto"
              aria-label="Title"
              placeholder="Title"
              value={text.title}
              aria-invalid={objection?.field === "title" || undefined}
              aria-describedby="title-problem"
              onChange={(event) => changeTitle(event.target.value.replace(/\n/g, " "))}
            />
            <p id="title-problem" className="ad-problem" role="alert">
              {objection?.field === "title" && objection.text}
            </p>
            <p className="bl-by">
              {facts && <PostFacts post={facts} t={BLOG[text.lang]} />}
              <span>
                {BLOG[text.lang].by} {text.author}
              </span>
            </p>
            <GrowingText
              id="post-description"
              className="ad-lead-field"
              rows={1}
              dir="auto"
              aria-label="Short description, for the list of posts and for Google"
              placeholder="In one or two sentences: what is it about? For the list of posts and for Google."
              value={text.description}
              aria-invalid={objection?.field === "description" || undefined}
              aria-describedby="description-problem"
              onChange={(event) => change({ description: event.target.value.replace(/\n/g, " ") })}
            />
            <p id="description-problem" className="ad-problem" role="alert">
              {objection?.field === "description" && objection.text}
            </p>
            <div id="post-body" tabIndex={-1} className="ad-body-anchor" />
            <Writing
              key={start.round}
              body={start.body}
              lang={text.lang}
              onChange={(body) => change({ body })}
              onUploaded={(path) => pictures.current.add(path)}
            />
            <p className="ad-problem" role="alert">
              {objection?.field === "body" && (
                <>
                  {objection.line && `Line ${objection.line}: `}
                  {objection.text}
                </>
              )}
            </p>
            {length > NEAR_LONGEST && (
              <p className="ad-aside" role="status">
                {length.toLocaleString("en-US")} of {LONGEST.toLocaleString("en-US")} signs. A longer post does not fit.
              </p>
            )}
          </div>
        </div>
      </article>

      <Dock state={state}>
        <button type="button" className="ad-dock-quiet" aria-haspopup="dialog" onClick={() => setIsDetailsOpen(true)}>
          Details
        </button>
        <button type="button" className="button" aria-disabled={isBusy || undefined} onClick={() => void save("published")}>
          {online ? "Save" : "Publish"}
        </button>
      </Dock>
      {isDetailsOpen && (
        <DetailsSheet
          text={text}
          isAddressFixed={online}
          onChange={change}
          onLang={changeLang}
          objectionAt={(field) => (objection?.field === field ? objection : null)}
          onOffline={online ? () => void save("draft") : undefined}
          onDelete={saved ? () => void remove() : undefined}
          onClose={() => setIsDetailsOpen(false)}
        />
      )}
      {dialog}
    </>
  );
}
