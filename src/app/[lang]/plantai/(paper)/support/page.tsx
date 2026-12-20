import type { Metadata } from "next";
import { PaperPage } from "@/components/site/PaperPage";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { readPaper } from "@/lib/legal";

const PATH = "/plantai/support";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai/support">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({
    lang,
    path: PATH,
    title: "Plant AI support",
    description: "How to reach us, delete your account or a plant, and cancel Premium.",
  });
}

export default async function SupportPage({ params }: PageProps<"/[lang]/plantai/support">) {
  const { lang } = (await params) as { lang: Lang };
  return <PaperPage lang={lang} path={PATH} {...readPaper("support.md")} />;
}
