/** A page of this website, or an address elsewhere. Everything else, such as "Not yet", is no link. */
export function isLink(address: string): boolean {
  return /^\/(?!\/)[^\s"<>\\]*$/.test(address) || (/^https:\/\/[^\s"<>\\]+$/.test(address) && URL.canParse(address));
}

/** The links that are ready. One that is missing in this language is taken from the other. */
export function readyLinks<T extends { address: string }>(own: readonly T[], other: readonly T[]): T[] {
  return own.flatMap((link, i) => {
    const ready = [link, other[i]].find((one) => one !== undefined && isLink(one.address.trim()));
    return ready ? [{ ...ready, address: ready.address.trim() }] : [];
  });
}
