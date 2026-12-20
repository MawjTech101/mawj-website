import type { Both } from "@/lib/lang";

export interface BlogContent {
  title: string;
  description: string;
  headline: string;
  lead: string;
  back: string;
  /** Stands behind "3 minutes". */
  toRead: string;
  by: string;
  contents: string;
  /** Where the posts are only in the other language. */
  otherLanguage: string;
}

export const BLOG: Both<BlogContent> = {
  en: {
    title: "Blog",
    description: "How we make our apps, told by the two who make them.",
    headline: "How we make it",
    lead: "Short notes from the two of us, about what we decided and why.",
    back: "All posts",
    toRead: "to read",
    by: "Written by",
    contents: "In this post",
    otherLanguage: "So far only in Arabic.",
  },
  ar: {
    title: "المدونة",
    description: "كيف نصنع تطبيقاتنا، كما نرويه نحن الاثنان.",
    headline: "كيف نصنعها",
    lead: "ملاحظات قصيرة منا نحن الاثنين، عما قررناه ولماذا.",
    back: "كل المقالات",
    toRead: "للقراءة",
    by: "كتبه",
    contents: "في هذا المقال",
    otherLanguage: "متوفرة بالإنجليزية فقط حتى الآن.",
  },
};
