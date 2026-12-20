import type { Both } from "@/lib/lang";

interface BlogContent {
  title: string;
  description: string;
  headline: string;
  lead: string;
  back: string;
  minutes: (count: number) => string;
  by: string;
  contents: string;
  english: string;
}

export const BLOG: Both<BlogContent> = {
  en: {
    title: "Blog",
    description: "How we make our apps, told by the two who make them.",
    headline: "How we make it",
    lead: "Short notes from the two of us, about what we decided and why.",
    back: "All posts",
    minutes: (count) => `${count} min read`,
    by: "Written by",
    contents: "In this post",
    english: "",
  },
  ar: {
    title: "المدونة",
    description: "كيف نصنع تطبيقاتنا، كما نرويه نحن الاثنان.",
    headline: "كيف نصنعها",
    lead: "ملاحظات قصيرة منا نحن الاثنين، عما قررناه ولماذا.",
    back: "كل المقالات",
    minutes: (count) => `${count} دقائق قراءة`,
    by: "كتبه",
    contents: "في هذا المقال",
    english: "المقالات متوفرة بالإنجليزية فقط.",
  },
};
