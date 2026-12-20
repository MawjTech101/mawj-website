import type { Kind } from "./offer.ts";

const MAX_PEOPLE = 50;
const ADDRESS = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** "Sara Ali <sara@example.com>", as a mail program writes it. */
const IN_BRACKETS = /[^,;\n<>]*<([^<>]*)>/g;
const IN_QUOTES = /"[^"]*"/g;
const BETWEEN = /[\s,;]+/;

/**
 * The addresses in a text that was typed or pasted, each of them once. Between
 * them can be commas, spaces or lines, and names before them in the way of mail
 * programs. Any other word stays in the list, so that the owner sees it.
 */
export function addressesIn(text: string): string[] {
  const words = text
    .replace(IN_QUOTES, " ")
    .replace(IN_BRACKETS, " $1 ")
    .split(BETWEEN)
    .filter((word) => word !== "");
  const seen = new Set<string>();
  return words.filter((word) => {
    const address = word.toLowerCase();
    const isNew = !seen.has(address);
    seen.add(address);
    return isNew;
  });
}

/** What is wrong with the list, or null. */
export function addressProblem(addresses: readonly string[], kind: Kind): string | null {
  if (addresses.length === 0) return "Enter an email address";
  if (kind === "email" && addresses.length > 1) return "Use one address";
  if (addresses.length > MAX_PEOPLE) {
    return `Use ${MAX_PEOPLE} addresses or fewer`;
  }
  const wrong = addresses.find((address) => !ADDRESS.test(address));
  return wrong === undefined ? null : wrongAddress(wrong);
}

export const wrongAddress = (address: string | undefined): string => {
  const text = "This is not an email address.";
  return address === undefined ? text : `${address}: ${text}`;
};
