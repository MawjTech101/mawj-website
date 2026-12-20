"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { to, withoutLang, type Lang } from "@/lib/lang";
import { EMAIL, mailto, type NAV } from "@/lib/site";
import { Logo } from "./Logo";
import { useGround, useMenu } from "./use-bar";

const WORDS = {
  en: { home: "Mawj, home", main: "Main", menu: "Menu", close: "Close", mail: "Write to us", other: "العربية", short: "ع" },
  ar: { home: "موج، الصفحة الرئيسية", main: "القائمة الرئيسية", menu: "القائمة", close: "إغلاق", mail: "راسلنا", other: "English", short: "EN" },
};

interface BarProps {
  lang: Lang;
  nav: typeof NAV;
}

export function Bar({ lang, nav }: BarProps) {
  const path = withoutLang(usePathname());
  const { folded, light } = useGround(path);
  const { open, setOpen, toggle } = useMenu();
  const t = WORDS[lang];
  const other: Lang = lang === "en" ? "ar" : "en";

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
