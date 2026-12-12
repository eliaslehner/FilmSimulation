import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  // Photos are processed in the browser; the server image optimizer is unused.
  images: { unoptimized: true },
};

export default nextConfig;
