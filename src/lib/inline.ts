/**
 * The words inside a paragraph: **bold**, _italic_, [links](https://example.com), and addresses that become links by
 * themselves. A backslash keeps a sign as it is: \* \_ \[. Nothing else, and never HTML.
 */
export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; children: Inline[] }
  | { kind: "italic"; children: Inline[] }
  | { kind: "link"; href: string; children: Inline[] };

/** Signs that a backslash can keep. */
export const ESCAPABLE = "\\*_[]()!#>-+.|<{}`";

const ADDRESS = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]|[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,})/gi;

/** The legal texts have no italic: an underscore there is an underscore. */
export interface InlineRules {
  italic: boolean;
}

/** Where the closing sign is, or -1. A sign after a backslash does not count. */
function closing(text: string, sign: string, from: number): number {
  for (let i = from; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text.startsWith(sign, i)) return i;
  }
  return -1;
}

/** A link: its text, its address and where it ends, or null. */
function linkAt(text: string, at: number): { label: string; href: string; end: number } | null {
  const middle = closing(text, "](", at + 1);
  if (middle === -1 || text.slice(at + 1, middle).includes("\n")) return null;
  const match = /^\]\(([^\s()]+)\)/.exec(text.slice(middle));
  return match ? { label: text.slice(at + 1, middle), href: match[1], end: middle + match[0].length } : null;
}

function withAddresses(text: string): Inline[] {
  return text.split(ADDRESS).flatMap((part, i): Inline[] => {
    if (part === "") return [];
    if (i % 2 === 0) return [{ kind: "text", text: part }];
    const href = part.includes("@") && !part.startsWith("http") ? `mailto:${part}` : part;
    return [{ kind: "link", href, children: [{ kind: "text", text: part }] }];
  });
}

export function parseInline(text: string, rules: InlineRules = { italic: true }, isInLink = false): Inline[] {
  const result: Inline[] = [];
  let plain = "";
  const flush = () => {
    if (plain) result.push(...(isInLink ? [{ kind: "text" as const, text: plain }] : withAddresses(plain)));
    plain = "";
  };
  for (let i = 0; i < text.length; i++) {
    const sign = text[i];
    if (sign === "\\" && ESCAPABLE.includes(text[i + 1] ?? "")) {
      plain += text[++i];
      continue;
    }
    if (text.startsWith("**", i)) {
      const end = closing(text, "**", i + 2);
      if (end > i + 2) {
        flush();
        result.push({ kind: "bold", children: parseInline(text.slice(i + 2, end), rules, isInLink) });
        i = end + 1;
        continue;
      }
    }
    if (sign === "_" && rules.italic) {
      const end = closing(text, "_", i + 1);
      if (end > i + 1) {
        flush();
        result.push({ kind: "italic", children: parseInline(text.slice(i + 1, end), rules, isInLink) });
        i = end;
        continue;
      }
    }
    if (sign === "[" && !isInLink) {
      const link = linkAt(text, i);
      if (link) {
        flush();
        result.push({ kind: "link", href: link.href, children: parseInline(link.label, rules, true) });
        i = link.end - 1;
        continue;
      }
    }
    plain += sign;
  }
  flush();
  return result;
}

/** The words without their signs, such as for counting them. */
export const plainText = (parts: Inline[]): string =>
  parts.map((part) => (part.kind === "text" ? part.text : plainText(part.children))).join("");

/** Writes a sign as itself, so that it does not begin bold, italic or a link. */
export const escapeText = (text: string): string => text.replace(/[\\*_[\]<]/g, (sign) => `\\${sign}`);
