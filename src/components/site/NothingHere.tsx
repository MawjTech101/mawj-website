import Link from "next/link";
import { Chapter } from "./Chapter";
import { Logo } from "./Logo";

/** For every address that does not exist. It cannot know the language, so it speaks both. Escape leads home. */
export function NothingHere() {
  return (
    <Chapter shot="lost" ground="dark" holds={["Escape"]} className="lost">
      <div className="side">
        <Logo className="lost-logo" />
        <h1 lang="en">Nothing here</h1>
        <p className="keys" lang="en" dir="ltr">
          <Link className="button key" href="/" data-key="Escape">
            <span className="for-keys">Press Esc</span>
            <span className="for-touch">Go home</span>
          </Link>
          <span className="for-keys">to go to the home page</span>
        </p>
        <p lang="ar" dir="rtl">
          لا شيء هنا.{" "}
          <Link className="text-link" href="/ar">
            إلى الصفحة الرئيسية
          </Link>
        </p>
      </div>
    </Chapter>
  );
}
