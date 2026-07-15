"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Splash } from "./Splash";
import { AdamChat } from "@/components/adam/AdamChat";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Splash />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AdamChat />
    </>
  );
}
