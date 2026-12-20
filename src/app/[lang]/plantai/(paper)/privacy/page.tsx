import type { Metadata } from "next";
import { PaperPage } from "@/components/site/PaperPage";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { readPaper } from "@/lib/paper";

const PATH = "/plantai/privacy";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai/privacy">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({
    lang,
    path: PATH,
    title: "Plant AI Privacy Policy",
    description: "Which data Plant AI uses, why, who receives it and how you can delete it.",
  });
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/plantai/privacy">) {
  const { lang } = (await params) as { lang: Lang };
  return <PaperPage lang={lang} path={PATH} {...readPaper("privacy-policy.md")} />;
}
