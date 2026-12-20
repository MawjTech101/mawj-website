import Link from "next/link";
import { Logo } from "./Logo";
import { Wave } from "./Wave";

/** For every address that does not exist. It cannot know the language, so it speaks both. */
export function NothingHere() {
  return (
    <div className="ct" data-ground="dark">
      <Wave kind="rest" className="ct-wave" />
      <div className="ct-in">
        <Logo className="ct-logo" />
        <h1 lang="en">Nothing here</h1>
        <p lang="en" dir="ltr">
          <Link className="text-link" href="/">
            Go to the home page
          </Link>
        </p>
        <p lang="ar" dir="rtl">
          لا شيء هنا.{" "}
          <Link className="text-link" href="/ar">
            إلى الصفحة الرئيسية
          </Link>
        </p>
      </div>
    </div>
  );
}
