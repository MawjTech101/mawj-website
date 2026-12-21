"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/Logo";
import { useGround, useMenu } from "@/components/site/use-bar";

const GROUPS = [
  {
    name: "Plant AI",
    pages: [
      { path: "/admin/overview", label: "Overview" },
      { path: "/admin/testers", label: "Testers" },
      { path: "/admin/codes", label: "Codes" },
    ],
  },
  {
    name: "Website",
    pages: [
      { path: "/admin/texts", label: "Texts" },
      { path: "/admin/blog", label: "Blog" },
    ],
  },
];

/** The bar of the website, with the pages of the dashboard in it. */
export function AdminBar({ onSignOut }: { onSignOut: () => void }) {
  const path = usePathname();
  const { folded, light } = useGround(path);
  const { open, setOpen, toggle } = useMenu();
  const close = () => setOpen(false);

  return (
    <header className="bar ad-bar" data-folded={folded || undefined} data-light={light || undefined} data-open={open || undefined}>
      <Link href="/admin/overview" className="bar-logo" aria-label="Mawj, the dashboard" onClick={close}>
        <Logo />
      </Link>
      <div className="bar-side">
        <button
          ref={toggle}
          type="button"
          className="bar-toggle"
          aria-expanded={open}
          aria-controls="ad-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <div id="ad-nav" className="bar-menu">
          {GROUPS.map((group) => (
            <nav key={group.name} className="bar-nav" aria-label={group.name}>
              <span className="ad-bar-group" aria-hidden="true">
                {group.name}
              </span>
              {group.pages.map(({ path: target, label }) => (
                <Link
                  key={target}
                  href={target}
                  aria-current={path === target || path.startsWith(`${target}/`) ? "page" : undefined}
                  onClick={close}
                >
                  {label}
                </Link>
              ))}
            </nav>
          ))}
          <button type="button" className="ad-bar-out" data-leaves="" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
