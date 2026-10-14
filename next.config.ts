import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  sassOptions: {
    // Lets any .scss file write `@use "abstracts" as *;`
    loadPaths: [path.join(process.cwd(), "styles")],
  },
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
