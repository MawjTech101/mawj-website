import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

/** The public site lives under app/[lang]. English has no prefix, so "/about" is served from "/en/about". */
const ENGLISH_WITHOUT_PREFIX = "/:path((?!en$|en/|ar$|ar/|admin$|admin/|_next/|.*\\.[a-z0-9]+$).+)";

/** The blog appears with its first post, see content/blog/README.md. */
const hasPosts = readdirSync("content/blog").some((file) => file.endsWith(".md") && file !== "README.md");

const nextConfig: NextConfig = {
  // Allow phones/other devices on the LAN to load dev assets (e.g. http://192.168.1.137:3000)
  allowedDevOrigins: ["192.168.1.137", "192.168.1.*"],

  // The pages have two root layouts, [lang] and admin, so the 404 page has to bring its own.
  experimental: { globalNotFound: true },

  async redirects() {
    return [
      // Mawj makes its own apps now. Nothing is for sale any more.
      { source: "/services", destination: "/", permanent: true },

      // Both apps have pages of their own.
      { source: "/portfolio/plant-ai", destination: "/plantai", permanent: true },
      { source: "/portfolio/native", destination: "/native", permanent: true },

      // Hidden, see archive/README.md. Not permanent: browsers would remember it after the pages come back.
      { source: "/portfolio/:path*", destination: "/", permanent: false },
      { source: "/agents", destination: "/", permanent: false },
      ...(hasPosts
        ? []
        : [
            { source: "/blog/:path*", destination: "/", permanent: false },
            { source: "/ar/blog/:path*", destination: "/ar", permanent: false },
          ]),

      // The pages of the old admin area.
      ...["login", "services", "projects", "founders", "contact", "site-content"].map((page) => ({
        source: `/admin/${page}/:path*`,
        destination: "/admin",
        permanent: false,
      })),

      // One address for every English page.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },

  /** Things can be changed in the dashboard, so no other website may show it inside its own pages. */
  async headers() {
    const headers = [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }];
    return [{ source: "/admin/:path*", headers }];
  },

  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: ENGLISH_WITHOUT_PREFIX, destination: "/en/:path" },
    ];
  },
};

export default nextConfig;
