"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { to, withoutLang, type Lang } from "@/lib/lang";
import { JOIN_TEST, NAV } from "@/lib/site";
import { Logo } from "./Logo";

const FOLD_AFTER_PX = 80;

const WORDS = {
  en: { home: "Mawj, home", main: "Main", menu: "Menu", close: "Close", test: "Join the test", other: "العربية", short: "ع" },
  ar: { home: "موج، الصفحة الرئيسية", main: "القائمة الرئيسية", menu: "القائمة", close: "إغلاق", test: "انضم إلى الاختبار", other: "English", short: "EN" },
};

export function Bar({ lang }: { lang: Lang }) {
  const path = withoutLang(usePathname());
  const [folded, setFolded] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const t = WORDS[lang];
  const other: Lang = lang === "en" ? "ar" : "en";

  useEffect(() => {
    const look = () => setFolded(window.scrollY > FOLD_AFTER_PX);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isHere = (target: string) => path === target || path.startsWith(`${target}/`);

  return (
    <header className="bar" data-folded={folded || undefined} data-open={open || undefined}>
      <div className="bar-row">
        <Link href={to(lang, "/")} className="bar-logo" aria-label={t.home} onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav id="bar-nav" className="bar-nav" aria-label={t.main}>
          {NAV.map((item) => (
            <Link
              key={item.path}
              href={to(lang, item.path)}
              aria-current={isHere(item.path) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label[lang]}
            </Link>
          ))}
          {/* A plain link: each language is a document of its own, with its own direction. */}
          <a className="bar-lang" href={to(other, path)} hrefLang={other} lang={other} aria-label={t.other}>
            <span className="bar-lang-short">{t.short}</span>
            <span className="bar-lang-long">{t.other}</span>
          </a>
        </nav>

        <a className="bar-test" href={JOIN_TEST}>
          {t.test}
        </a>

        <button
          ref={toggle}
          type="button"
          className="bar-toggle"
          aria-expanded={open}
          aria-controls="bar-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? t.close : t.menu}
        </button>
      </div>
    </header>
  );
}
