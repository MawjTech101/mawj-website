import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/base.css";
import "@/styles/admin.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = {
  title: "Dashboard | Mawj",
  robots: { index: false, follow: false },
  // Google wants to see which website asks, and gets the address without the path.
  referrer: "strict-origin-when-cross-origin",
};

export const viewport: Viewport = { themeColor: "#0a0710" };

/** A page for the owner, outside the public website and in English only. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} admin`}>
      <body>{children}</body>
    </html>
  );
}
