"use client";

import { useParams } from "next/navigation";
import { EMAIL, mailto } from "@/lib/site";

const WORDS = {
  en: { title: "This did not load", text: "Please try it again in a minute. If it stays like this, write to", again: "Try again" },
  ar: { title: "لم تُحمَّل الصفحة", text: "حاول مرة أخرى بعد دقيقة. وإن بقي الأمر هكذا فاكتب إلى", again: "حاول مرة أخرى" },
};

/** Only for a page that nobody has opened yet, while the database gives no answer. The others stay as they were. */
export default function PageError() {
  const t = useParams<{ lang: string }>()?.lang === "ar" ? WORDS.ar : WORDS.en;
  return (
    <div className="ct" data-ground="dark">
      <div className="ct-in">
        <h1>{t.title}</h1>
        <p>
          {t.text} <a href={mailto()}>{EMAIL}</a>
        </p>
        <p>
          <button type="button" className="button" onClick={() => window.location.reload()}>
            {t.again}
          </button>
        </p>
      </div>
    </div>
  );
}
