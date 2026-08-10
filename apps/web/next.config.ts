import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: [
    "@bg-eraser/shared",
    "@bg-eraser/broker-catalog",
    "@bg-eraser/db",
    "@bg-eraser/jobs",
  ],
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
