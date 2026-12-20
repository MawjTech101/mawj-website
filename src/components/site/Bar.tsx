"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { to, withoutLang, type Lang } from "@/lib/lang";
import { EMAIL, mailto, type NAV } from "@/lib/site";
import { Logo } from "./Logo";

const FOLD_AFTER_PX = 80;
/** The middle of the bar, from the top of the window. What lies there decides whether the bar is light or dark. */
const BAR_MIDDLE_PX = 44;

const WORDS = {
  en: { home: "Mawj, home", main: "Main", menu: "Menu", close: "Close", mail: "Write to us", other: "العربية", short: "ع" },
  ar: { home: "موج، الصفحة الرئيسية", main: "القائمة الرئيسية", menu: "القائمة", close: "إغلاق", mail: "راسلنا", other: "English", short: "EN" },
};

/** Parts with a light ground carry data-ground="light". Later parts lie above earlier ones, so the last one counts. */
function isOnLight(): boolean {
  const under = Array.from(document.querySelectorAll<HTMLElement>("[data-ground]")).findLast((part) => {
    const box = part.getBoundingClientRect();
    return box.top <= BAR_MIDDLE_PX && box.bottom > BAR_MIDDLE_PX;
  });
  return under?.dataset.ground === "light";
}

interface BarProps {
  lang: Lang;
  nav: typeof NAV;
}

export function Bar({ lang, nav }: BarProps) {
  const path = withoutLang(usePathname());
  const [folded, setFolded] = useState(false);
  const [light, setLight] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const t = WORDS[lang];
  const other: Lang = lang === "en" ? "ar" : "en";

  useEffect(() => {
    const look = () => {
      setFolded(window.scrollY > FOLD_AFTER_PX);
      setLight(isOnLight());
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    return () => {
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
    };
  }, [path]);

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
  const close = () => setOpen(false);

  return (
    <header className="bar" data-folded={folded || undefined} data-light={light || undefined} data-open={open || undefined}>
      <Link href={to(lang, "/")} className="bar-logo" aria-label={t.home} onClick={close}>
        <Logo />
      </Link>

      <div className="bar-side">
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
        <div id="bar-nav" className="bar-menu">
          <nav className="bar-nav" aria-label={t.main}>
            {nav.map((item) => (
              <Link
                key={item.path}
                href={to(lang, item.path)}
                aria-current={isHere(item.path) ? "page" : undefined}
                onClick={close}
              >
                {item.label[lang]}
              </Link>
            ))}
          </nav>
          {/* A plain link: each language is a document of its own, with its own direction. */}
          <a className="bar-lang" href={to(other, path)} hrefLang={other} lang={other} aria-label={t.other}>
            <span className="bar-short">{t.short}</span>
            <span className="bar-long">{t.other}</span>
          </a>
          <a className="bar-mail" href={mailto()} aria-label={`${t.mail}: ${EMAIL}`}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
              <path d="m3.5 6 6.5 5 6.5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="bar-long" dir="ltr">
              {EMAIL}
            </span>
          </a>
        </div>
      </div>
    </header>
  );
}
