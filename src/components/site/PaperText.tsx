import Image from "next/image";
import Link from "next/link";
import { pictureAddress } from "@/lib/blog";
import { parseInline, type Inline, type InlineRules } from "@/lib/inline";
import type { Block } from "@/lib/paper";

/** The legal texts link to each other by the names of their files. */
const PAGES: Record<string, string> = {
  "privacy-policy.md": "/plantai/privacy",
  "terms-of-service.md": "/plantai/terms",
  "support.md": "/plantai/support",
};

function Words({ parts }: { parts: Inline[] }) {
  return parts.map((part, i) => {
    switch (part.kind) {
      case "text":
        return part.text;
      case "bold":
        return (
          <strong key={i}>
            <Words parts={part.children} />
          </strong>
        );
      case "italic":
        return (
          <em key={i}>
            <Words parts={part.children} />
          </em>
        );
      default: {
        const page = PAGES[part.href] ?? (part.href.startsWith("/") ? part.href : null);
        const words = <Words parts={part.children} />;
        return page ? (
          <Link key={i} href={page}>
            {words}
          </Link>
        ) : (
          <a key={i} href={part.href}>
            {words}
          </a>
        );
      }
    }
  });
}

interface PaperTextProps {
  blocks: Block[];
  /** Posts have italic, the legal texts do not. */
  rules?: InlineRules;
}

/** Paragraphs, lists and, in posts, what the editor can make. Only text: never HTML. */
export function PaperText({ blocks, rules = { italic: false } }: PaperTextProps) {
  const words = (text: string) => <Words parts={parseInline(text, rules)} />;
  return blocks.map((block, i) => {
    switch (block.kind) {
      case "text":
        return <p key={i}>{words(block.text)}</p>;
      case "subheading":
        return <h3 key={i}>{words(block.text)}</h3>;
      case "quote":
        return (
          <blockquote key={i}>
            <p>{words(block.text)}</p>
          </blockquote>
        );
      case "rule":
        return <hr key={i} />;
      case "picture":
        return (
          <figure key={i} className="bl-figure" data-wide={block.wide || undefined}>
            <Image
              src={pictureAddress(block.src)}
              alt={block.alt}
              width={block.width}
              height={block.height}
              sizes={block.wide ? "(max-width: 1080px) 100vw, 1080px" : "(max-width: 760px) 100vw, 680px"}
            />
            {block.caption && <figcaption>{words(block.caption)}</figcaption>}
          </figure>
        );
      default: {
        const List = block.kind === "ordered" ? "ol" : "ul";
        return (
          <List key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{words(item)}</li>
            ))}
          </List>
        );
      }
    }
  });
}
