"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Dock } from "@/components/admin/Dock";
import { Head } from "@/components/admin/Head";
import { useAsk } from "@/components/admin/use-ask";
import { slugOf, type PostText } from "@/lib/blog";
import { isSame, objectionTo, textOf, type AdminPost, type Objection } from "@/lib/dashboard/posts";
import { deletePost, savePost, setPostStatus, type SaveResult } from "@/lib/dashboard/posts-api";
import { refreshBlog } from "@/lib/dashboard/refresh";
import { dayText, sinceText } from "@/lib/dashboard/visits";
import { to, type Lang } from "@/lib/lang";
import { Details } from "./Details";
import { GrowingText } from "./GrowingText";
import { PictureField } from "./PictureField";
import { Preview } from "./Preview";
import { TextField } from "./TextField";
import { useKept } from "./use-kept";

const AUTHORS: Record<Lang, string> = { en: "Mohammad and Sham", ar: "محمد وشام" };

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

const NO_ANSWER = "Not saved. Check your connection and try again. What you wrote is kept in this browser.";
const GONE = "Somebody has deleted this post. What you wrote is kept in this browser.";

/** An Arabic title has no Latin letters, so the day stands in for it. */
const addressFor = (title: string): string =>
  slugOf(title) || (title.trim() && `post-${new Date().toISOString().slice(0, 10)}`);

const isOnline = (post: AdminPost | undefined) => post?.status === "published";

interface EditorProps {
  /** Without it a new post begins. */
  post: AdminPost | undefined;
  others: AdminPost[];
}

/** Writing on one side, the website on the other. */
export function Editor({ post, others }: EditorProps) {
  const { leave, say } = useAccess();
  const router = useRouter();
  const [saved, setSaved] = useState(post);
  const [text, setText] = useState<PostText>(() => (post ? textOf(post) : EMPTY));
  const [objection, setObjection] = useState<Objection | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [side, setSide] = useState<"write" | "look">("write");
  const [ask, dialog] = useAsk();
  const { offer, forget, take } = useKept(post?.id, saved ?? EMPTY, text);
  const isChanged = !isSame(text, saved ?? EMPTY);
  const online = isOnline(saved);

  const change = (next: Partial<PostText>) => {
    setText((now) => ({ ...now, ...next }));
    if (objection && objection.field in next) setObjection(null);
  };

  /** The address follows the title until the owner gives it one, or the post was online. */
  const changeTitle = (title: string) => {
    const isFollowing = !online && (text.slug === "" || text.slug === addressFor(text.title));
    change({ title, ...(isFollowing ? { slug: addressFor(title) } : {}) });
  };

  const changeLang = (lang: Lang) =>
    change({ lang, ...(text.author === AUTHORS[text.lang] ? { author: AUTHORS[lang] } : {}) });

  /** Leads to the field that needs something. */
  const object = (next: Objection) => {
    setObjection(next);
    setSide("write");
    // The field may be hidden until then.
    requestAnimationFrame(() => {
      const field = document.getElementById(`post-${next.field}`);
      field?.focus({ preventScroll: true });
      (field?.closest(".ad-field") ?? field)?.scrollIntoView({ block: next.field === "title" ? "center" : "start" });
    });
  };

  /** What to say about an answer that is not good. */
  const explain = (result: Exclude<SaveResult, { ok: true }>) => {
    if ("objection" in result) object(result.objection);
    else if (result.trouble === "gone") say(GONE);
    else if (result.trouble === "failed") say(NO_ANSWER);
    else leave(result.trouble);
  };

  /** Saves, and with `status` puts the post online or takes it offline. */
  const save = async (status: AdminPost["status"]) => {
    if (isBusy) return;
    if (!text.title.trim() && !text.slug) return object({ field: "title", text: "Give it a title first." });
    const wrong = objectionTo(text, status === "published");
    if (wrong) return object(wrong);
    setIsBusy(true);
    setObjection(null);
    const result = await savePost(text, saved?.id);
    const isStatusNew = result.ok && status !== (saved?.status ?? "draft");
    const last = isStatusNew && result.ok ? await setPostStatus(result.id, status) : result;
    setIsBusy(false);

    if (result.ok) {
      const now = new Date().toISOString();
      const isDone = last.ok ? status : (saved?.status ?? "draft");
      const day = isDone === "published" ? (saved?.published_on ?? now.slice(0, 10)) : (saved?.published_on ?? null);
      setSaved({ ...text, id: result.id, status: isDone, published_on: day, updated_at: now });
      // The address of the page, so that a reload finds the post. The editor stays as it is.
      if (!saved) window.history.replaceState(null, "", `/admin/blog/${result.id}`);
      if (online || isDone === "published") refreshBlog(text.slug, isStatusNew && !others.some(isOnline));
    }
    if (!last.ok) return explain(last);
    if (status === "published") say(online ? "Saved. On the website in about a minute." : "Published. On the website in about a minute.");
    else say(online ? "Offline in about a minute. The text stays here as a draft." : "Saved as a draft.");
  };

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
    forget();
    if (online) refreshBlog(saved.slug, !others.some(isOnline));
    say("The post is deleted.");
    router.push("/admin/blog");
  };

  const now = new Date();
  const objectionAt = (field: keyof PostText) => (objection?.field === field ? objection : null);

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
        <h1 className="only-read">{saved ? "Change the post" : "New post"}</h1>
        <GrowingText
          id="post-title"
          className="ad-title"
          rows={1}
          dir="auto"
          lang={text.lang}
          aria-label="Title"
          placeholder="Title"
          value={text.title}
          aria-invalid={objectionAt("title") ? true : undefined}
          aria-describedby="title-problem"
          onChange={(event) => changeTitle(event.target.value.replace(/\n/g, " "))}
        />
        <p id="title-problem" className="ad-title-problem" role="alert">
          {objectionAt("title")?.text}
        </p>
      </Head>

      {offer && (
        <div className="ad-in ad-offer" role="status">
          <p>You wrote more here, until {sinceText(new Date(offer.at), now)}, and did not save it.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setText(offer.text);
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

      <div className="ad-sides" role="group" aria-label="What you see">
        <button type="button" aria-pressed={side === "write"} onClick={() => setSide("write")}>
          Write
        </button>
        <button type="button" aria-pressed={side === "look"} onClick={() => setSide("look")}>
          Look at it
        </button>
      </div>

      <div className="ad-editor" data-side={side}>
        <div className="ad-write">
          <div className="ad-field">
            <label htmlFor="post-description">In one or two sentences</label>
            <GrowingText
              id="post-description"
              rows={2}
              dir="auto"
              lang={text.lang}
              value={text.description}
              aria-invalid={objectionAt("description") ? true : undefined}
              aria-describedby="description-hint description-problem"
              onChange={(event) => change({ description: event.target.value.replace(/\n/g, " ") })}
            />
            <p id="description-hint" className="ad-aside">
              For the list of posts and for Google.
            </p>
            <p id="description-problem" className="ad-problem" role="alert">
              {objectionAt("description")?.text}
            </p>
          </div>
          <PictureField text={text} onChange={change} objectionAt={objectionAt} />
          <TextField text={text} onChange={(body) => change({ body })} objection={objectionAt("body")} />
          <Details
            text={text}
            isAddressFixed={online}
            onChange={change}
            onLang={changeLang}
            objectionAt={objectionAt}
            onOffline={online ? () => void save("draft") : undefined}
            onDelete={saved ? () => void remove() : undefined}
          />
        </div>
        <div className="ad-look">
          <Preview text={text} date={saved?.published_on ?? null} />
        </div>
      </div>

      <Dock state={isBusy ? "One moment" : isChanged ? "Unsaved" : saved ? "Saved" : "New"}>
        {!online && (
          <button type="button" className="ad-dock-quiet" aria-disabled={isBusy || undefined} onClick={() => void save("draft")}>
            Save draft
          </button>
        )}
        <button type="button" className="button" aria-disabled={isBusy || undefined} onClick={() => void save("published")}>
          {online ? "Save" : "Publish"}
        </button>
      </Dock>
      {dialog}
    </>
  );
}
