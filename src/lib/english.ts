/** The public site lives under app/[lang]. English has no prefix, so "/about" is served from "/en/about". */
const WITHOUT_PREFIX = "/:path((?!en$|en/|ar$|ar/|admin$|admin/|api/|reset-password$|reset-password/|_next/|.*\\.[a-z0-9]+$).+)";

/**
 * These have to run first ("beforeFiles"). For a click Vercel turns "/about" into "/about.rsc", and a rule that comes
 * later takes that for a file: every click then got an error, and the browser loaded the whole page again.
 */
export const ENGLISH_REWRITES = {
  beforeFiles: [
    { source: "/", destination: "/en" },
    { source: WITHOUT_PREFIX, destination: "/en/:path" },
  ],
};
