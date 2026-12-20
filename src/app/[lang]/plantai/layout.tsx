import { Fraunces, Inter } from "next/font/google";

// The typefaces of the app, only for its own pages.
const fraunces = Fraunces({ weight: "600", subsets: ["latin", "latin-ext"], variable: "--font-plant", display: "swap" });
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-plant-text", display: "swap" });

export default function PlantAiLayout({ children }: LayoutProps<"/[lang]/plantai">) {
  return <div className={`${fraunces.variable} ${inter.variable} plantai`}>{children}</div>;
}
