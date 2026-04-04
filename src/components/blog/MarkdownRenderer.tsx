import { codeToHtml } from "shiki";

interface MarkdownRendererProps {
  content: string;
}

export async function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = content.split("\n\n");
  const elements: React.ReactNode[] = [];

  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];

    // Code blocks (``` ... ```)
    if (block.startsWith("```")) {
      let codeContent = block;
      if (!block.slice(3).includes("```")) {
        let j = i + 1;
        while (j < blocks.length && !blocks[j].includes("```")) {
          codeContent += "\n\n" + blocks[j];
          j++;
        }
        if (j < blocks.length) {
          codeContent += "\n\n" + blocks[j];
        }
        i = j + 1;
      } else {
        i++;
      }

      const firstLine = codeContent.split("\n")[0];
      const lang = firstLine.replace("```", "").trim() || "text";
      const code = codeContent
        .split("\n")
        .slice(1)
        .join("\n")
        .replace(/```\s*$/, "")
        .trim();

      const html = await codeToHtml(code, {
        lang,
        theme: "vitesse-dark",
      });

      elements.push(
        <div
          key={`code-${elements.length}`}
          className="my-8 rounded-xl overflow-hidden text-sm border border-mawj-dark-border [&_pre]:p-5 [&_pre]:overflow-x-auto [&_pre]:bg-[#121212]!"
        >
          {/* Language label */}
          <div className="px-4 py-2 bg-mawj-dark-surface border-b border-mawj-dark-border">
            <span className="text-[11px] font-mono text-mawj-gray uppercase tracking-wider">
              {lang}
            </span>
          </div>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (
      block.trim() === "---" ||
      block.trim() === "***" ||
      block.trim() === "___"
    ) {
      elements.push(
        <hr
          key={`hr-${elements.length}`}
          className="border-none h-px bg-gradient-to-r from-transparent via-mawj-dark-border to-transparent my-12"
        />
      );
      i++;
      continue;
    }

    // Blockquote
    if (block.startsWith("> ")) {
      const quoteText = block
        .split("\n")
        .map((line) => line.replace(/^>\s?/, ""))
        .join("\n");
      elements.push(
        <blockquote
          key={`bq-${elements.length}`}
          className="border-l-2 border-mawj-purple pl-5 my-8 py-1 text-white/80 italic text-lg leading-relaxed"
          dangerouslySetInnerHTML={{ __html: inlineFormat(quoteText) }}
        />
      );
      i++;
      continue;
    }

    // h1 -- skip, title shown separately
    if (
      block.startsWith("# ") &&
      !block.startsWith("## ") &&
      !block.startsWith("### ")
    ) {
      i++;
      continue;
    }

    // h2
    if (block.startsWith("## ") && !block.startsWith("### ")) {
      elements.push(
        <h2
          key={`h2-${elements.length}`}
          className="font-display font-bold text-2xl md:text-[28px] mt-14 mb-5 text-white leading-tight"
        >
          {block.replace("## ", "")}
        </h2>
      );
      i++;
      continue;
    }

    // h3
    if (block.startsWith("### ")) {
      elements.push(
        <h3
          key={`h3-${elements.length}`}
          className="font-display font-semibold text-xl mt-10 mb-4 text-white leading-snug"
        >
          {block.replace("### ", "")}
        </h3>
      );
      i++;
      continue;
    }

    // Unordered list
    if (block.startsWith("- ")) {
      const items = block.split("\n").map((line) => line.replace(/^- /, ""));
      elements.push(
        <ul
          key={`ul-${elements.length}`}
          className="space-y-2.5 mb-6 ml-1"
        >
          {items.map((item, j) => (
            <li
              key={j}
              className="flex gap-3 text-mawj-text-secondary leading-relaxed"
            >
              <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-mawj-purple/60 shrink-0" />
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ul>
      );
      i++;
      continue;
    }

    // Ordered list
    if (block.match(/^\d+\./)) {
      const items = block
        .split("\n")
        .map((line) => line.replace(/^\d+\.\s*/, ""));
      elements.push(
        <ol
          key={`ol-${elements.length}`}
          className="space-y-3 mb-6 ml-1 counter-reset-list"
        >
          {items.map((item, j) => (
            <li
              key={j}
              className="flex gap-3 text-mawj-text-secondary leading-relaxed"
            >
              <span className="mt-0.5 w-6 h-6 rounded-full bg-mawj-purple/10 text-mawj-purple text-xs font-mono flex items-center justify-center shrink-0">
                {j + 1}
              </span>
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ol>
      );
      i++;
      continue;
    }

    // Image: ![alt](src)
    const imageMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      elements.push(
        <figure key={`img-${elements.length}`} className="my-8">
          <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-mawj-dark-border bg-mawj-dark-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageMatch[2]}
              alt={imageMatch[1]}
              className="w-full h-full object-cover"
            />
          </div>
          {imageMatch[1] && (
            <figcaption className="mt-3 text-center text-xs text-mawj-gray">
              {imageMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      i++;
      continue;
    }

    // Paragraph (default)
    elements.push(
      <p
        key={`p-${elements.length}`}
        className="text-mawj-text-secondary text-[17px] leading-[1.8] mb-6"
        dangerouslySetInnerHTML={{ __html: inlineFormat(block) }}
      />
    );
    i++;
  }

  return <>{elements}</>;
}

/** Format inline markdown: bold, italic, inline code, links */
function inlineFormat(text: string): string {
  return (
    text
      // Links: [text](url)
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" class="text-mawj-purple underline underline-offset-2 decoration-mawj-purple/30 hover:decoration-mawj-purple transition-colors" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      // Inline code
      .replace(
        /`([^`]+)`/g,
        '<code class="bg-mawj-dark-surface text-mawj-purple px-1.5 py-0.5 rounded text-[0.9em] font-mono border border-mawj-dark-border">$1</code>'
      )
      // Bold
      .replace(
        /\*\*(.*?)\*\*/g,
        "<strong class='text-white font-semibold'>$1</strong>"
      )
      // Italic
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
  );
}
