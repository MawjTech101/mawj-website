"use client";

import { useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/layout/LogoMark";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_ITEMS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Bumping this key remounts the logo so its left-to-right draw animation replays
  const [logoDraw, setLogoDraw] = useState(0);
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLocale();

  return (
    <>
      {/* Floating centered pill navbar */}
      <nav className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-5 px-5 py-3.5 bg-[rgba(20,19,19,0.6)] backdrop-blur-xl backdrop-saturate-150 rounded-2xl border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)] max-w-[calc(100vw-2rem)] overflow-hidden">
        {/* Logo — the wave draws itself in left to right (Mawj text stays static), replays on hover */}
        <Link
          href="/"
          className="flex items-center gap-1.5 shrink-0"
          onMouseEnter={() => setLogoDraw((k) => k + 1)}
        >
          <LogoMark drawKey={logoDraw} className="h-[17px] w-auto" />
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "text-mawj-purple"
                  : "text-[#a8a4a3] hover:text-white"
              }`}
            >
              {t(item.label, item.labelAr)}
            </Link>
          ))}
        </div>

        {/* Social icons + language toggle */}
        <div className="hidden md:flex items-center gap-3.5">
          <button
            onClick={toggleLocale}
            className="text-[12px] font-semibold px-2.5 py-1 rounded-md border border-white/10 text-[#a8a4a3] hover:border-mawj-purple/60 hover:text-mawj-purple transition-all duration-200 cursor-pointer"
            aria-label="Toggle language"
          >
            {locale === "en" ? "ع" : "EN"}
          </button>
          {SOCIAL_ICONS.map((icon) => (
            <a
              key={icon.name}
              href={icon.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={icon.name}
              className="text-[#a8a4a3] hover:text-mawj-purple transition-colors duration-200"
            >
              {icon.svg}
            </a>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span
            className={`block w-5 h-0.5 bg-[#a8a4a3] transition-all duration-300 ease-out origin-center ${
              mobileOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-5 h-0.5 bg-[#a8a4a3] transition-all duration-300 ease-out ${
              mobileOpen ? "opacity-0 scale-x-0" : ""
            }`}
          />
          <span
            className={`block w-5 h-0.5 bg-[#a8a4a3] transition-all duration-300 ease-out origin-center ${
              mobileOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 top-0 z-40 bg-mawj-dark/95 backdrop-blur-2xl md:hidden"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut", delay: 0.05 }}
              className="flex flex-col items-center gap-8 pt-28"
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`text-lg font-medium transition-colors duration-200 ${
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
                className="text-sm font-semibold px-4 py-2 rounded-md border border-mawj-dark-border text-mawj-text-secondary hover:border-mawj-purple hover:text-mawj-purple transition-all duration-200 cursor-pointer"
              >
                {locale === "en" ? "العربية" : "English"}
              </button>
              <Button href="/contact" onClick={() => setMobileOpen(false)}>
                {t("Get in Touch", "تواصل معنا")}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const iconCls = "w-[15px] h-[15px]";

const SOCIAL_ICONS = [
  {
    name: "GitHub",
    url: "https://github.com/mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    url: "https://linkedin.com/company/mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    url: "https://instagram.com/mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25v-8.5A4.25 4.25 0 0 0 16.25 3.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
      </svg>
    ),
  },
  {
    name: "X",
    url: "https://x.com/mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    url: "https://facebook.com/mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    url: "https://youtube.com/@mawjtech",
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconCls}>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];
