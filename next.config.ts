import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportación estática para alojarla en /cerca (Apache, sin Node).
  output: "export",
  basePath: "/cerca",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
