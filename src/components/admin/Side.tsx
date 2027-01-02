"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/Logo";
import { useMenu } from "@/components/site/use-bar";
import { Icon, type IconName } from "./icons";

interface Page {
  path: string;
  label: string;
  icon: IconName;
}

const GROUPS: { name: string; pages: Page[] }[] = [
  {
    name: "Plant AI",
    pages: [
      { path: "/admin/overview", label: "Overview", icon: "overview" },
      { path: "/admin/testers", label: "Testers", icon: "testers" },
      { path: "/admin/codes", label: "Codes", icon: "codes" },
    ],
  },
  {
    name: "Website",
    pages: [
      { path: "/admin/texts", label: "Texts", icon: "texts" },
      { path: "/admin/blog", label: "Blog", icon: "blog" },
    ],
  },
];

interface SideProps {
  /** How many testers can be invited. */
  waiting: number;
  onSignOut: () => void;
}

/** All pages of the dashboard, beside the work. On a phone they fold into a bar above it. */
export function Side({ waiting, onSignOut }: SideProps) {
  const path = usePathname();
  const { open, setOpen, toggle } = useMenu();
  const close = () => setOpen(false);

  return (
    <header className="ad-side" data-open={open || undefined}>
      <div className="ad-side-top">
        <Link href="/admin/overview" aria-label="Mawj, the dashboard" onClick={close}>
          <Logo />
        </Link>
        <button
          ref={toggle}
          type="button"
          aria-label={open ? "Close the menu" : "Open the menu"}
          aria-expanded={open}
          aria-controls="ad-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
      </div>
      <div id="ad-nav" className="ad-side-in">
        {GROUPS.map(({ name, pages }) => (
          <nav key={name} aria-label={name}>
            <p aria-hidden="true">{name}</p>
            {pages.map(({ path: target, label, icon }) => (
              <Link
                key={target}
                href={target}
                aria-current={path === target || path.startsWith(`${target}/`) ? "page" : undefined}
                onClick={close}
              >
                <Icon name={icon} />
                {label}
                {target === "/admin/testers" && waiting > 0 && (
                  <span className="ad-side-count">
                    {waiting}
                    <span className="only-read"> waiting</span>
                  </span>
                )}
              </Link>
            ))}
          </nav>
        ))}
        <div className="ad-side-end">
          <a href="/" target="_blank">
            <Icon name="away" />
            Open the website
          </a>
          <button type="button" onClick={onSignOut}>
            <Icon name="out" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
