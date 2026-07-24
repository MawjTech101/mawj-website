import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow phones/other devices on the LAN to load dev assets (e.g. http://192.168.1.137:3000)
  allowedDevOrigins: ["192.168.1.137", "192.168.1.*"],
  async redirects() {
    return [
      {
        // Native lives on its own subdomain; send the portfolio entry straight there.
        // 307 (permanent: false) so it isn't cached forever by browsers if we revert.
        source: "/portfolio/native",
        destination: "https://native.mawjtech.com/",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "izoqmhazkczvyuokzafg.supabase.co",
      },
      {
        protocol: "https",
        hostname: "miro.medium.com",
      },
    ],
  },
};

export default nextConfig;
