import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: [
    "@unlistd/shared",
    "@unlistd/broker-catalog",
    "@unlistd/db",
    "@unlistd/jobs",
  ],
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
