import type { Metadata } from "next";
import { PaperPage } from "@/components/site/PaperPage";
import { PaperText } from "@/components/site/PaperText";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { readPaper } from "@/lib/legal";
import type { Block } from "@/lib/paper";
import { mailto } from "@/lib/site";

const PATH = "/plantai/delete-account";
const SECTION = "delete-your-account-and-your-data";
const WITHOUT_THE_APP = "**Without the app:**";
const SUBJECT = "Delete my Plant AI account";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai/delete-account">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({
    lang,
    path: PATH,
    title: "Delete your Plant AI account",
    description: "How to delete your Plant AI account and your data, in the app or without it.",
  });
}

const isWithoutTheApp = (block: Block) => block.kind === "text" && block.text.startsWith(WITHOUT_THE_APP);

/** The stores link here. It is the first section of the support page, with the way without the app on top. */
export default async function DeleteAccountPage({ params }: PageProps<"/[lang]/plantai/delete-account">) {
  const { lang } = (await params) as { lang: Lang };
  const support = readPaper("support.md");
  const section = support.sections.find(({ id }) => id === SECTION);
  const withoutTheApp = section?.blocks.filter(isWithoutTheApp) ?? [];
  if (!section || withoutTheApp.length !== 1 || !JSON.stringify(withoutTheApp).includes(SUBJECT)) {
    throw new Error("support.md no longer says how to delete an account without the app. Adapt delete-account/page.tsx.");
  }

  return (
    <PaperPage lang={lang} path={PATH} title="Delete your Plant AI account" intro={support.intro.slice(0, 1)} sections={[]}>
      <div className="paper-call">
        <PaperText blocks={withoutTheApp} />
        <a className="button paper-button" href={mailto(SUBJECT)}>
          Write the mail
        </a>
      </div>
      <PaperText blocks={section.blocks.filter((block) => !isWithoutTheApp(block))} />
    </PaperPage>
  );
}
