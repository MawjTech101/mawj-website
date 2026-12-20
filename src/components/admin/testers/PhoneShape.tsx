import type { Platform } from "@/lib/testers";

/** The sleeping phones of the sign-up, small: their cameras tell them apart. */
export function PhoneShape({ platform }: { platform: Platform }) {
  return <span className="ad-phone" data-phone={platform} aria-hidden="true" />;
}
