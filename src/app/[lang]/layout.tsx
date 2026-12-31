import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Tajawal } from "next/font/google";
import { notFound } from "next/navigation";
import { JoinDialog } from "@/components/join/JoinDialog";
import { OceanCanvas } from "@/components/ocean/OceanCanvas";
import { Arrival } from "@/components/site/Arrival";
import { Bar } from "@/components/site/Bar";
import { BEFORE_PAINT, Follow } from "@/components/site/Follow";
import { Footer } from "@/components/site/Footer";
import { LANGS, dirOf, isLang } from "@/lib/lang";
import { BLOG_NAV, EMAIL, NAV, SITE_URL } from "@/lib/site";
import { contentOf, sitePosts } from "@/lib/website";
import "@/styles/base.css";
import "@/styles/bar.css";
import "@/styles/join.css";
import "@/styles/sea.css";
import "@/styles/sea-bar.css";

// Only what every page needs is loaded ahead. Other letters, and Arabic, come when a page has them.
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const tajawal = Tajawal({
  weight: ["400", "500", "700"],
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Mawj", template: "%s | Mawj" },
  applicationName: "Mawj",
};

export const viewport: Viewport = { themeColor: "#17053a", colorScheme: "dark" };

/** What search engines are told about Mawj. */
const ORGANIZATION = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Mawj",
  alternateName: "موج",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  email: EMAIL,
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const SKIP = { en: "Skip to the content", ar: "انتقل إلى المحتوى" };

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [shared, join, { store }] = await Promise.all([contentOf("shared", lang), contentOf("join", lang), contentOf("plantai", lang)]);
  const nav = (await sitePosts()).length > 0 ? [...NAV, BLOG_NAV] : NAV;

  return (
    <html lang={lang} dir={dirOf(lang)} className={`${spaceGrotesk.variable} ${tajawal.variable}`} suppressHydrationWarning>
      <body className="site">
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
        <a className="skip" href="#main">
          {SKIP[lang]}
        </a>
        <OceanCanvas lang={lang} />
        <Bar lang={lang} nav={nav} t={shared} />
        <main id="main">{children}</main>
        <Footer lang={lang} nav={nav} t={shared} />
        <JoinDialog lang={lang} t={join} store={store} />
        <Follow />
        <Arrival />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORGANIZATION }} />
      </body>
    </html>
  );
}
