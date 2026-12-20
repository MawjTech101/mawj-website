import Link from "next/link";
import type { SharedContent } from "@/content/shared";
import { to, type Lang } from "@/lib/lang";
import { EMAIL, LEGAL_NAV, mailto, type NAV } from "@/lib/site";
import { Edge } from "./Edge";
import { Logo } from "./Logo";

interface FooterProps {
  lang: Lang;
  nav: typeof NAV;
  t: SharedContent;
}

export function Footer({ lang, nav, t }: FooterProps) {
  return (
    <footer className="foot" data-ground="dark">
      <div className="foot-edge">
        <Edge />
      </div>
      <div className="foot-links">
        <nav aria-labelledby="foot-mawj">
          <h2 id="foot-mawj">{t.footer.mawj}</h2>
          <ul>
            {nav.map((item) => (
              <li key={item.path}>
                <Link href={to(lang, item.path)}>{t.menu[item.name]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="foot-app">
          <h2 id="foot-app">{t.footer.app}</h2>
          <ul>
            {LEGAL_NAV.map((item) => (
              <li key={item.path}>
                <Link href={to(lang, item.path)}>{t.legal[item.name]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t.footer.mail}</h2>
          <ul>
            <li>
              <a href={mailto()}>
                <bdi>{EMAIL}</bdi>
              </a>
            </li>
            <li>{t.footer.place}</li>
          </ul>
        </div>
      </div>
      <Logo className="foot-logo" />
      <p className="foot-year">
        <bdi dir="ltr">© {new Date().getFullYear()} Mawj</bdi>
      </p>
    </footer>
  );
}
