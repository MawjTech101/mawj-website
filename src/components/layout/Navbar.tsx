"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_ITEMS, SOCIAL_LINKS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLocale();

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 py-3.5 bg-mawj-dark/80 backdrop-blur-xl border-b border-mawj-dark-border">
      {/* Logo */}
      <Link href="/" className="flex items-center shrink-0">
        <Image
          src="/logo.svg"
          alt="Mawj"
          width={111}
          height={27}
          priority
          className="h-6 w-auto"
        />
      </Link>

      {/* Desktop nav */}
      <div className="hidden md:flex items-center gap-7">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`text-[13px] font-medium transition-colors duration-150 ${
              pathname === item.href || pathname.startsWith(item.href + "/")
                ? "text-mawj-purple"
                : "text-mawj-text-secondary hover:text-white"
            }`}
          >
            {t(item.label, item.labelAr)}
          </Link>
        ))}

        {/* Language toggle + Social icons */}
        <div className="flex items-center gap-3 ml-2 border-l border-mawj-dark-border pl-5">
          <button
            onClick={toggleLocale}
            className="text-[12px] font-semibold px-2.5 py-1 rounded-md border border-mawj-dark-border text-mawj-text-secondary hover:border-mawj-purple hover:text-mawj-purple transition-all cursor-pointer"
            aria-label="Toggle language"
          >
            {locale === "en" ? "ع" : "EN"}
          </button>
          {Object.entries(SOCIAL_LINKS).map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="text-mawj-text-secondary hover:text-mawj-purple transition-colors"
            >
              <SocialIconSmall name={name} />
            </a>
          ))}
        </div>

        <Button href="/contact">{t("Get in Touch", "تواصل معنا")}</Button>
      </div>

      {/* Mobile hamburger */}
      <button
        className="md:hidden flex flex-col gap-1.5 p-2"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        <span
          className={`block w-6 h-0.5 bg-white transition-all duration-200 ${
            mobileOpen ? "rotate-45 translate-y-2" : ""
          }`}
        />
        <span
          className={`block w-6 h-0.5 bg-white transition-all duration-200 ${
            mobileOpen ? "opacity-0" : ""
          }`}
        />
        <span
          className={`block w-6 h-0.5 bg-white transition-all duration-200 ${
            mobileOpen ? "-rotate-45 -translate-y-2" : ""
          }`}
        />
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-0 top-[57px] z-40 bg-mawj-dark/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col items-center gap-8 pt-12">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`text-lg font-medium transition-colors ${
                    pathname === item.href
                      ? "text-mawj-purple"
                      : "text-mawj-text-secondary hover:text-mawj-purple"
                  }`}
                >
                  {t(item.label, item.labelAr)}
                </Link>
              ))}
              <button
                onClick={toggleLocale}
                className="text-sm font-semibold px-4 py-2 rounded-md border border-mawj-dark-border text-mawj-text-secondary hover:border-mawj-purple hover:text-mawj-purple transition-all cursor-pointer"
              >
                {locale === "en" ? "العربية" : "English"}
              </button>
              <Button href="/contact" onClick={() => setMobileOpen(false)}>
                {t("Get in Touch", "تواصل معنا")}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function SocialIconSmall({ name }: { name: string }) {
  const size = "w-4 h-4";
  switch (name) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={size}>
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25v-8.5A4.25 4.25 0 0 0 16.25 3.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={size}>
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={size}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={size}>
          <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
        </svg>
      );
    default:
      return null;
  }
}
