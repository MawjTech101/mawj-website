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
      // Collect all blocks until closing ```
      let codeContent = block;
      if (!block.slice(3).includes("```")) {
        // Multi-block code fence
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

      // Parse language and code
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
          className="mb-4 rounded-xl overflow-hidden text-sm [&_pre]:p-4 [&_pre]:overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
      continue;
    }

    // Horizontal rule
    if (block.trim() === "---" || block.trim() === "***" || block.trim() === "___") {
      elements.push(
        <hr key={`hr-${elements.length}`} className="border-mawj-dark-border my-8" />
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
          className="border-l-2 border-mawj-purple pl-4 my-4 text-mawj-text-secondary italic"
          dangerouslySetInnerHTML={{ __html: inlineFormat(quoteText) }}
        />
      );
      i++;
      continue;
    }

    // h1
    if (block.startsWith("# ") && !block.startsWith("## ") && !block.startsWith("### ")) {
      // Skip h1 — title shown separately
      i++;
      continue;
    }

    // h2
    if (block.startsWith("## ") && !block.startsWith("### ")) {
      elements.push(
        <h2 key={`h2-${elements.length}`} className="font-display font-bold text-2xl mt-10 mb-4">
          {block.replace("## ", "")}
        </h2>
      );
      i++;
      continue;
    }

    // h3
    if (block.startsWith("### ")) {
      elements.push(
        <h3 key={`h3-${elements.length}`} className="font-display font-semibold text-xl mt-8 mb-3">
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
        <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 mb-4 text-mawj-text-secondary">
          {items.map((item, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
          ))}
        </ul>
      );
      i++;
      continue;
    }

    // Ordered list
    if (block.match(/^\d+\./)) {
      const items = block.split("\n").map((line) => line.replace(/^\d+\.\s*/, ""));
      elements.push(
        <ol key={`ol-${elements.length}`} className="list-decimal list-inside space-y-2 mb-4 text-mawj-text-secondary">
          {items.map((item, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
          ))}
        </ol>
      );
      i++;
      continue;
    }

    // Paragraph (default)
    elements.push(
      <p
        key={`p-${elements.length}`}
        className="text-mawj-text-secondary leading-relaxed mb-4"
        dangerouslySetInnerHTML={{ __html: inlineFormat(block) }}
      />
    );
    i++;
  }

  return <>{elements}</>;
}

/** Format inline markdown: bold, inline code */
function inlineFormat(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code class="bg-mawj-dark-surface text-mawj-purple px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/\*\*(.*?)\*\*/g, "<strong class='text-white'>$1</strong>");
}
