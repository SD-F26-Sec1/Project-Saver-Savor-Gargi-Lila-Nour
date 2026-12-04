import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",                 //this builds a static site into the out folder
  images: { unoptimized: true },    //this lets next/image work without a server
  experimental: {
    agentFeedback: true,
  },
  //cacheComponents: true,
  //partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
