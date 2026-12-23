"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SharedContent } from "@/content/shared";
import { to, withoutLang, type Lang } from "@/lib/lang";
import { EMAIL, mailto, type NAV } from "@/lib/site";
import { Logo } from "./Logo";
import { SoundButton } from "./SoundButton";
import { useGround, useMenu } from "./use-bar";

/** Each language is named in itself. */
const OTHER = { en: { name: "العربية", short: "ع" }, ar: { name: "English", short: "EN" } };

interface BarProps {
  lang: Lang;
  nav: typeof NAV;
  t: SharedContent;
}

export function Bar({ lang, nav, t }: BarProps) {
  const path = withoutLang(usePathname());
  const { folded, light } = useGround(path);
  const { open, setOpen, toggle } = useMenu();
  const other: Lang = lang === "en" ? "ar" : "en";

  const isHere = (target: string) => path === target || path.startsWith(`${target}/`);
  const close = () => setOpen(false);

  return (
    <header className="bar" data-folded={folded || undefined} data-light={light || undefined} data-open={open || undefined}>
      <Link href={to(lang, "/")} className="bar-logo" aria-label={t.bar.home} onClick={close}>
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
          {open ? t.bar.close : t.bar.open}
        </button>
        <div id="bar-nav" className="bar-menu">
          <nav className="bar-nav" aria-label={t.bar.main}>
            {nav.map((item) => (
              <Link
                key={item.path}
                href={to(lang, item.path)}
                aria-current={isHere(item.path) ? "page" : undefined}
                onClick={close}
              >
                {t.menu[item.name]}
              </Link>
            ))}
          </nav>
          {/* A plain link: each language is a document of its own, with its own direction. */}
          <a className="bar-lang" href={to(other, path)} hrefLang={other} lang={other} aria-label={OTHER[lang].name}>
            <span className="bar-short">{OTHER[lang].short}</span>
            <span className="bar-long">{OTHER[lang].name}</span>
          </a>
          <a className="bar-mail" href={mailto()} aria-label={`${t.bar.mail}: ${EMAIL}`}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
              <path d="m3.5 6 6.5 5 6.5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="bar-long" dir="ltr">
              {EMAIL}
            </span>
          </a>
          <SoundButton name={t.bar.sound} />
        </div>
      </div>
    </header>
  );
}
