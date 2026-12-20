import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Admin } from "@/components/admin/Admin";
import { BEFORE_PAINT } from "@/components/site/Follow";
import "@/styles/base.css";
import "@/styles/bar.css";
import "@/styles/admin.css";
import "@/styles/admin-overview.css";
import "@/styles/admin-testers.css";
import "@/styles/admin-codes.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dashboard | Mawj", template: "%s | Mawj dashboard" },
  robots: { index: false, follow: false },
  // Google wants to see which website asks, and gets the address without the path.
  referrer: "strict-origin-when-cross-origin",
};

export const viewport: Viewport = { themeColor: "#0a0710" };

/** The owner's pages, outside the public website and in English only. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} admin`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
        <Admin>{children}</Admin>
      </body>
    </html>
  );
}
