/** What /api/upload takes: pictures for a project, by name, size and content. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel ends a request at 4.5 MB

const PATH = /^images\/portfolio\/[a-z0-9-]{1,80}\/(?:gallery\/)?[a-z0-9-]{1,80}\.(?:jpe?g|png|webp|avif|gif)$/i;

export function isAllowedPath(path: string): boolean {
  return PATH.test(path);
}

/** The type of a picture by its first bytes. The type that the browser sends along is only a claim. SVG can hold scripts. */
export function pictureType(bytes: Uint8Array): string | null {
  const text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && text(1, 4) === "PNG") return "image/png";
  if (text(0, 4) === "GIF8") return "image/gif";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  if (text(4, 8) === "ftyp" && /^avi[fs]$/.test(text(8, 12))) return "image/avif";
  return null;
}
