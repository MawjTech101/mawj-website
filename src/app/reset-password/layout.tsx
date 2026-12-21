import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/base.css";
import "@/styles/reset.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = {
  title: "Reset your password | Plant AI",
  robots: { index: false, follow: false },
  // The address carries the tokens until the page removes them; nothing may leave with them.
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#0a0710" };

/** Outside the language routes, so that the address stays exactly /reset-password. English only. */
export default function ResetLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body>{children}</body>
    </html>
  );
}
