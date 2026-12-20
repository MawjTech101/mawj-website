import Link from "next/link";
import { to, type Lang } from "@/lib/lang";
import { EMAIL, LEGAL_NAV, mailto, type NAV } from "@/lib/site";
import { Edge } from "./Edge";
import { Logo } from "./Logo";

const WORDS = {
  en: { mawj: "Mawj", app: "Plant AI", mail: "Write to us", place: "Istanbul, Turkey" },
  ar: { mawj: "موج", app: "Plant AI", mail: "راسلنا", place: "إسطنبول، تركيا" },
};

interface FooterProps {
  lang: Lang;
  nav: typeof NAV;
}

export function Footer({ lang, nav }: FooterProps) {
  const t = WORDS[lang];
  return (
    <footer className="foot" data-ground="dark">
      <div className="foot-edge">
        <Edge />
      </div>
      <div className="foot-links">
        <nav aria-labelledby="foot-mawj">
          <h2 id="foot-mawj">{t.mawj}</h2>
          <ul>
            {nav.map((item) => (
              <li key={item.path}>
                <Link href={to(lang, item.path)}>{item.label[lang]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="foot-app">
          <h2 id="foot-app">{t.app}</h2>
          <ul>
            {LEGAL_NAV.map((item) => (
              <li key={item.path}>
                <Link href={to(lang, item.path)}>{item.label[lang]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t.mail}</h2>
          <ul>
            <li>
              <a href={mailto()}>
                <bdi>{EMAIL}</bdi>
              </a>
            </li>
            <li>{t.place}</li>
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
