"use client";

import Link from "next/link";
import { NAV_ITEMS, SOCIAL_LINKS, CONTACT_INFO, SITE_CONFIG } from "@/lib/constants";
import { useLocale } from "@/lib/locale-context";

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="relative border-t border-mawj-dark-border bg-mawj-dark-surface">
      {/* Animated purple glow line at top — breathing wave */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-purple/40 to-transparent animate-[glow-wave_4s_ease-in-out_infinite]" />
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] blur-sm bg-mawj-purple/20 animate-[glow-wave_4s_ease-in-out_infinite_0.5s]" />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-5 group">
              <span className="font-display font-bold text-2xl text-white group-hover:text-mawj-purple transition-colors duration-200">
                {SITE_CONFIG.name}
              </span>
              <span className="font-arabic text-lg text-mawj-text-secondary">
                {SITE_CONFIG.nameAr}
              </span>
            </Link>
            <p className="text-sm text-mawj-text-secondary/80 leading-relaxed max-w-[260px]">
              {t(SITE_CONFIG.tagline, SITE_CONFIG.taglineAr)}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display font-semibold text-xs text-white/50 mb-5 uppercase tracking-[0.15em]">
              {t("Navigate", "التنقل")}
            </h4>
            <ul className="space-y-3.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-mawj-text-secondary hover:text-white hover:translate-x-0.5 transition-all duration-200 inline-block"
                  >
                    {t(item.label, item.labelAr)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-xs text-white/50 mb-5 uppercase tracking-[0.15em]">
              {t("Contact", "تواصل")}
            </h4>
            <ul className="space-y-3.5 text-sm text-mawj-text-secondary">
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-white transition-colors duration-200"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${CONTACT_INFO.whatsapp.replace(/\+/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors duration-200"
                >
                  WhatsApp
                </a>
              </li>
              <li className="text-mawj-text-secondary/70">{t(CONTACT_INFO.location, CONTACT_INFO.locationAr)}</li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-display font-semibold text-xs text-white/50 mb-5 uppercase tracking-[0.15em]">
              {t("Follow Us", "تابعنا")}
            </h4>
            <div className="flex gap-3">
              <SocialIcon href={SOCIAL_LINKS.instagram} label="Instagram">
                <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5A4.25 4.25 0 0 0 20.5 16.25v-8.5A4.25 4.25 0 0 0 16.25 3.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
              </SocialIcon>
              <SocialIcon href={SOCIAL_LINKS.linkedin} label="LinkedIn">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </SocialIcon>
              <SocialIcon href={SOCIAL_LINKS.x} label="X">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </SocialIcon>
              <SocialIcon href={SOCIAL_LINKS.tiktok} label="TikTok">
                <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
              </SocialIcon>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-mawj-gray/70">
            &copy; {new Date().getFullYear()} Mawj. {t("All rights reserved.", "جميع الحقوق محفوظة.")}
          </p>
          <p className="text-xs text-mawj-gray/50 font-mono tracking-wide">
            {t(SITE_CONFIG.tagline, SITE_CONFIG.taglineAr)}
          </p>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="w-10 h-10 flex items-center justify-center rounded-lg border border-white/[0.08] text-mawj-text-secondary hover:border-mawj-purple/50 hover:text-mawj-purple hover:bg-mawj-purple/[0.06] hover:scale-105 transition-all duration-200"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        {children}
      </svg>
    </a>
  );
}
