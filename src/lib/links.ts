/** A page of this website, or an address elsewhere. Everything else, such as "Not yet", is no link. */
export function isLink(address: string): boolean {
  return /^\/(?!\/)[^\s"<>\\]*$/.test(address) || (/^https:\/\/[^\s"<>\\]+$/.test(address) && URL.canParse(address));
}

const addressOf = (...links: ({ address: string } | undefined)[]): string | undefined =>
  links.map((link) => link?.address.trim() ?? "").find(isLink);

/** A place for a next link in which nobody has written a name or a text yet. */
const isUntouched = <T extends { address: string }>(link: T, start: T | undefined): boolean =>
  start !== undefined &&
  !isLink(start.address) &&
  (Object.keys(start) as (keyof T)[]).every((key) => key === "address" || link[key] === start[key]);

/**
 * The links that are ready. An address that is missing in this language is taken from the other, and the words as well
 * when nobody has written them here. `start` is what stood there at the beginning.
 */
export function readyLinks<T extends { address: string }>(own: readonly T[], other: readonly T[], start: readonly T[]): T[] {
  return own.flatMap((link, i) => {
    const theirs = other[i] ?? link;
    const address = addressOf(link, theirs);
    return address ? [{ ...(isUntouched(link, start[i]) ? theirs : link), address }] : [];
  });
}

/** Every place where people find us. One without an address has none yet. */
export function placesOf(own: readonly { name: string; address: string }[], other: readonly { address: string }[]): { name: string; address?: string }[] {
  return own.map((place, i) => ({ name: place.name, address: addressOf(place, other[i]) }));
}
