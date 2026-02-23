import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/login",
        destination: `${process.env.NEXT_PUBLIC_CONVEX_SITE_URL}/api/login`,
      },
    ];
  },
};

export default nextConfig;
