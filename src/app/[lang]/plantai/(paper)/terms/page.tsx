import type { Metadata } from "next";
import { PaperPage } from "@/components/site/PaperPage";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { readPaper } from "@/lib/paper";

const PATH = "/plantai/terms";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai/terms">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({
    lang,
    path: PATH,
    title: "Plant AI Terms of Service",
    description: "The agreement between you and the maker of Plant AI.",
  });
}

export default async function TermsPage({ params }: PageProps<"/[lang]/plantai/terms">) {
  const { lang } = (await params) as { lang: Lang };
  return <PaperPage lang={lang} path={PATH} {...readPaper("terms-of-service.md")} />;
}
