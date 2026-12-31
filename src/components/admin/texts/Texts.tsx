"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAccess } from "@/components/admin/access";
import { Count } from "@/components/admin/Count";
import { Dock } from "@/components/admin/Dock";
import { Failed } from "@/components/admin/Failed";
import { Head } from "@/components/admin/Head";
import { useLeaveGuard } from "@/components/admin/use-leave-guard";
import { Waiting } from "@/components/admin/Waiting";
import { CONTENT, type ContentName } from "@/content";
import { changesOf, withDraft, type Drafts } from "@/lib/dashboard/drafts";
import { FIELDS } from "@/lib/dashboard/fields";
import { refresh } from "@/lib/dashboard/refresh";
import { loadTexts, saveTexts } from "@/lib/dashboard/texts-api";
import { LANGS, to, type Lang } from "@/lib/lang";
import { textsIn, type Changes } from "@/lib/texts";
import { PageTexts } from "./PageTexts";

const PAGES = Object.keys(FIELDS) as ContentName[];
const LANGUAGES: Record<Lang, string> = { en: "English", ar: "العربية" };

/** On every page or on several, so all of them are opened again after a change. */
const EVERYWHERE: ContentName[] = ["shared", "join", "plantai", "services"];
const EVERY_PATH = [...new Set(PAGES.map((page) => FIELDS[page].path)), "/plantai/privacy", "/plantai/terms", "/plantai/support", "/plantai/delete-account"];

/** All texts in the code, by language and key. */
const originalsIn = (lang: Lang) => new Map(PAGES.flatMap((page) => [...textsIn(CONTENT[page][lang], page)]));
const ORIGINALS: Record<Lang, ReadonlyMap<string, string>> = { en: originalsIn("en"), ar: originalsIn("ar") };

/** Which page and language were open, so that a reload finds them. */
function place(): { page: ContentName; lang: Lang } {
  const query = new URLSearchParams(window.location.search);
  const page = PAGES.find((one) => one === query.get("page")) ?? "home";
  return { page, lang: query.get("lang") === "ar" ? "ar" : "en" };
}

/** Every word of the website that is not in a post: page by page, in the order in which it stands there. */
export function Texts() {
  const { leave, say } = useAccess();
  const [saved, setSaved] = useState<Record<Lang, Changes>>();
  const [hasFailed, setHasFailed] = useState(false);
  const [drafts, setDrafts] = useState<Drafts>(new Map());
  const [{ page, lang }, setPlace] = useState(place);
  const [isBusy, setIsBusy] = useState(false);
  const guard = useLeaveGuard(drafts.size > 0, {
    title: "Leave without saving?",
    text: `${drafts.size === 1 ? "One change is" : `${drafts.size} changes are`} not saved yet. They would be lost.`,
    confirm: "Leave",
    cancel: "Stay",
  });

  const load = useCallback(() => {
    void loadTexts().then((loaded) => {
      if (loaded.ok) setSaved(loaded.value);
      else if (loaded.trouble !== "failed") leave(loaded.trouble);
      setHasFailed(!loaded.ok);
    });
  }, [leave]);
  useEffect(load, [load]);

  const choose = (next: { page?: ContentName; lang?: Lang }) => {
    const now = { page: next.page ?? page, lang: next.lang ?? lang };
    setPlace(now);
    window.history.replaceState(null, "", `?page=${now.page}&lang=${now.lang}`);
  };

  const yours = useMemo(() => (saved ? saved.en.size + saved.ar.size : 0), [saved]);

  const save = async () => {
    if (!saved || isBusy || drafts.size === 0) return;
    const changes = changesOf(drafts, ORIGINALS);
    setIsBusy(true);
    const result = await saveTexts(changes);
    setIsBusy(false);
    if (!result.ok) {
      if (result.trouble !== "failed") return leave(result.trouble);
      return say("Not saved. Check your connection and try again.");
    }
    const next = { en: new Map(saved.en), ar: new Map(saved.ar) };
    for (const { key, lang: one, value } of changes) {
      if (value === null) next[one].delete(key);
      else next[one].set(key, value);
    }
    setSaved(next);
    setDrafts(new Map());
    const pages = new Set(changes.map(({ key }) => key.split(".")[0] as ContentName));
    refresh(EVERYWHERE.some((one) => pages.has(one)) ? EVERY_PATH : [...new Set([...pages].map((one) => FIELDS[one].path))]);
    say(changes.length === 1 ? "Saved. On the website in about a minute." : `${changes.length} texts saved. On the website in about a minute.`);
  };

  const unsaved = (one: ContentName) => [...drafts.keys()].filter((id) => id.split(" ")[1].startsWith(`${one}.`)).length;

  return (
    <>
      <Head>
        <h1>
          {!saved || yours === 0 ? (
            "Every word on the website"
          ) : (
            <>
              <Count name="texts" value={yours} /> {yours === 1 ? "text is" : "texts are"} yours
            </>
          )}
        </h1>
        <p>
          {saved && yours > 0
            ? "The others are as they were made. A change is on the website in about a minute."
            : "Choose a page and write into it. A change is on the website in about a minute."}
        </p>
        <nav className="ad-pages" aria-label="Pages">
          {PAGES.map((one) => (
            <button key={one} type="button" aria-pressed={one === page} onClick={() => choose({ page: one })}>
              {FIELDS[one].name}
              {unsaved(one) > 0 && (
                <>
                  <span className="ad-dot" aria-hidden="true" />
                  <span className="only-read">, not saved yet</span>
                </>
              )}
            </button>
          ))}
        </nav>
      </Head>

      {!saved && !hasFailed && <Waiting />}
      {!saved && hasFailed && (
        <div className="ad-in ad-parts">
          <Failed text="The texts did not load. Check your connection." onRetry={load} />
        </div>
      )}
      {saved && (
        <div className="ad-in ad-texts">
          <div className="ad-texts-tools">
            <div role="group" aria-label="Language" className="ad-langs">
              {LANGS.map((one) => (
                <button key={one} type="button" lang={one} aria-pressed={one === lang} onClick={() => choose({ lang: one })}>
                  {LANGUAGES[one]}
                </button>
              ))}
            </div>
            <a href={to(lang, FIELDS[page].path)} target="_blank">
              Open the page
            </a>
          </div>
          <PageTexts
            key={`${page}-${lang}`}
            page={page}
            lang={lang}
            originals={ORIGINALS[lang]}
            saved={saved[lang]}
            drafts={drafts}
            onChange={(key, text, now) => setDrafts((all) => withDraft(all, lang, key, text, now))}
          />
        </div>
      )}

      {drafts.size > 0 && (
        <Dock state={isBusy ? "One moment" : drafts.size === 1 ? "1 change" : `${drafts.size} changes`}>
          <button type="button" className="ad-dock-quiet" onClick={() => setDrafts(new Map())}>
            Throw away
          </button>
          <button type="button" className="button" aria-disabled={isBusy || undefined} onClick={() => void save()}>
            Save
          </button>
        </Dock>
      )}
      {guard}
    </>
  );
}

