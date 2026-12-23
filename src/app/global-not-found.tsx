import type { Metadata } from "next";
import { Space_Grotesk, Tajawal } from "next/font/google";
import { OceanCanvas } from "@/components/ocean/OceanCanvas";
import { NothingHere } from "@/components/site/NothingHere";
import "@/styles/base.css";
import "@/styles/sea.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap" });
const tajawal = Tajawal({ weight: ["500", "700"], subsets: ["arabic"], variable: "--font-arabic", display: "swap" });

export const metadata: Metadata = { title: "Nothing here | Mawj", robots: { index: false } };

/** One page for every address that does not exist. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`js ${spaceGrotesk.variable} ${tajawal.variable}`}>
      <body className="site">
        <OceanCanvas lang="en" />
        <main>
          <NothingHere />
        </main>
      </body>
    </html>
  );
}
