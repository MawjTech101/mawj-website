import Link from "next/link";
import type { Block } from "@/lib/paper";
import { mailto } from "@/lib/site";

/** The files link to each other by name. */
const PAGES: Record<string, string> = {
  "privacy-policy.md": "/plantai/privacy",
  "terms-of-service.md": "/plantai/terms",
  "support.md": "/plantai/support",
};

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+[^\s).,]|[\w.+-]+@[\w-]+\.[a-z]{2,})/g;

function Inline({ text }: { text: string }) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const page = PAGES[link[2]];
      if (page) return <Link key={i} href={page}>{link[1]}</Link>;
      return <a key={i} href={link[2]}>{link[1]}</a>;
    }
    if (/^https?:/.test(part)) return <a key={i} href={part}>{part}</a>;
    if (/^[\w.+-]+@[\w-]+\.[a-z]{2,}$/.test(part)) return <a key={i} href={mailto()}>{part}</a>;
    return part;
  });
}

export function PaperText({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) =>
    block.kind === "text" ? (
      <p key={i}>
        <Inline text={block.text} />
      </p>
    ) : (
      <ul key={i}>
        {block.items.map((item) => (
          <li key={item}>
            <Inline text={item} />
          </li>
        ))}
      </ul>
    ),
  );
}
