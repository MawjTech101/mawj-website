/** Takes the article out of a foreign web page, as HTML with nothing in it but text, links and pictures. */

const KEPT_TAGS = new Set([
  "p", "h1", "h2", "h3", "h4", "ul", "ol", "li", "a", "strong", "em", "u", "code", "pre", "blockquote", "br", "hr", "img",
]);
const RENAMED: Record<string, string> = { b: "strong", i: "em" };
const DROPPED_WITH_CONTENT = ["script", "style", "nav", "footer", "header", "button", "svg", "figure", "iframe", "object", "template", "noscript"];

function attribute(tag: string, name: string): string {
  return new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(tag)?.slice(2).find(Boolean) ?? "";
}

const quote = (value: string) => value.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Every tag is written anew. So no attribute gets through that is not named here, no onerror and no javascript: link. */
function cleanTag(tag: string): string {
  const found = /^<(\/?)([a-z][a-z0-9]*)/i.exec(tag);
  if (!found) return "";
  const name = RENAMED[found[2].toLowerCase()] ?? found[2].toLowerCase();
  if (!KEPT_TAGS.has(name)) return "";
  if (found[1]) return `</${name}>`;
  if (name === "a") {
    const href = attribute(tag, "href");
    return /^https?:\/\//i.test(href) ? `<a href="${quote(href)}">` : "<a>";
  }
  if (name === "img") {
    const src = attribute(tag, "src");
    return /^https:\/\//i.test(src) ? `<img src="${quote(src)}" alt="${quote(attribute(tag, "alt"))}">` : "";
  }
  return `<${name}>`;
}

export function articleHtml(page: string): string {
  let body = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(page)?.[1] ?? page;
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  for (const tag of DROPPED_WITH_CONTENT) {
    body = body.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}\\s*>`, "gi"), "");
  }
  return body
    .replace(/<[^>]*>/g, cleanTag)
    .replace(/<(?![a-z/])/gi, "&lt;")
    .replace(/<[^>]*$/, "")
    .replace(/<p>\s*<\/p>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function metaContent(page: string, name: string): string {
  for (const [tag] of page.matchAll(/<meta\b[^>]*>/gi)) {
    if (attribute(tag, "property") === name || attribute(tag, "name") === name) return attribute(tag, "content");
  }
  return "";
}

export function pageTitle(page: string): string {
  return /<title[^>]*>([^<]+)<\/title>/i.exec(page)?.[1].trim() ?? "";
}
