import type { Metadata } from "next";
import { Inter, Space_Grotesk, Tajawal } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/base.css";
import "@/styles/cards.css";
import "@/styles/blog.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-read", display: "swap" });
const tajawal = Tajawal({ weight: ["400", "500", "700"], subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** A window inside the dashboard, with the styles of the blog and nothing else. */
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} ${tajawal.variable}`} suppressHydrationWarning>
      <body className="blog">{children}</body>
    </html>
  );
}
