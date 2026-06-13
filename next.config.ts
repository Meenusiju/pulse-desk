import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "mastra",
    "@mastra/core",
    "@mastra/mcp",
    "@mastra/memory",
    "@mastra/libsql",
    "better-sqlite3",
  ],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
