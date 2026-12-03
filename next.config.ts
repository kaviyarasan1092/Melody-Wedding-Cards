import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // Card uploads (up to 8 SVGs of 1 MB) and bulk ZIP imports (up to 40 MB),
      // plus multipart overhead.
      bodySizeLimit: "42mb",
    },
  },
  images: {
    // Card images are stored as base64 SVG data URIs in MongoDB (no remote
    // host to optimize from), so skip the image optimizer entirely.
    unoptimized: true,
  },
};

export default nextConfig;
