import { Inter } from "next/font/google";
import "@/styles/cards.css";
import "@/styles/blog.css";

// A typeface made for long texts, only where there are some.
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-read", display: "swap" });

export default function BlogLayout({ children }: LayoutProps<"/[lang]/blog">) {
  return (
    <div className={`${inter.variable} blog`} data-ground="light">
      {children}
    </div>
  );
}
