import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  // The dev server is opened on http://kindred.local (see infra/Caddyfile), not only localhost.
  allowedDevOrigins: ["kindred.local"],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
