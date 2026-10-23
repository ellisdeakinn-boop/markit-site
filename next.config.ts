import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  // Client launch packs are static HTML in public/<client>/index.html, unlisted and noindex.
  async rewrites() {
    return [{ source: "/four-flippers", destination: "/four-flippers/index.html" }];
  },
};

export default nextConfig;
