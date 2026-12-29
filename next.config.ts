import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  turbopack: {rules: {"*.css": {loaders: ["@tailwindcss/turbopack"]}}},
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
