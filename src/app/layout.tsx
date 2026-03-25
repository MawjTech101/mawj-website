import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LocaleProvider } from "@/lib/locale-context";
import { JsonLd } from "@/components/seo/JsonLd";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  variable: "--font-ibm-plex-sans-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mawj | Inventing the Future with Code",
    template: "%s | Mawj",
  },
  description:
    "Mawj is a software engineering and AI company. We build intelligent software, from consulting to custom projects to SaaS products.",
  metadataBase: new URL("https://mawjtech.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://mawjtech.com",
    siteName: "Mawj",
    title: "Mawj | Inventing the Future with Code",
    description:
      "Software engineering and AI company. Consulting, custom projects, and SaaS products.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mawj | Inventing the Future with Code",
    description:
      "Software engineering and AI company. Consulting, custom projects, and SaaS products.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexSansArabic.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Mawj",
            url: "https://mawjtech.com",
            logo: "https://mawjtech.com/logo.svg",
            description: "Software engineering and AI company",
            sameAs: [],
          }}
        />
        <LocaleProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
