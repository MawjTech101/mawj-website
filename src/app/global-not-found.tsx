import type { Metadata } from "next";
import { Space_Grotesk, Tajawal } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { Wave } from "@/components/site/Wave";
import "@/styles/base.css";
import "@/styles/contact.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const tajawal = Tajawal({ weight: ["500"], subsets: ["arabic"], variable: "--font-arabic", display: "swap" });

export const metadata: Metadata = { title: "Nothing here | Mawj", robots: { index: false } };

/** One page for every address that does not exist. It cannot know the language, so it speaks both. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${tajawal.variable}`}>
      <body>
        <main className="ct">
          <Wave kind="rest" className="ct-wave" />
          <div className="ct-in">
            <Logo className="ct-logo" />
            <h1>Nothing here</h1>
            <p>
              <Link className="text-link" href="/">
                Go to the home page
              </Link>
            </p>
            <p lang="ar" dir="rtl">
              لا شيء هنا.{" "}
              <Link className="text-link" href="/ar">
                إلى الصفحة الرئيسية
              </Link>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
