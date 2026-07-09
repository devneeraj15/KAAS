import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true
  },
  // Base path prefix for GitHub Pages hosting subdirectories
  basePath: isProd ? "/KAAS" : "",
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
