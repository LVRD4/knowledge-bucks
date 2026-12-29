import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The game is the front door for now. Temporary, so "/" can become a home page later.
  async redirects() {
    return [{ source: "/", destination: "/play", permanent: false }];
  },
};

export default nextConfig;
