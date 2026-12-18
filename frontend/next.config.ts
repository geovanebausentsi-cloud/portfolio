import type { NextConfig } from "next";

// IPs da rede local liberados para testar no celular (só em desenvolvimento).
// Ex.: DEV_ALLOWED_ORIGINS=192.168.1.2 no .env.local
const devAllowedOrigins =
  process.env.DEV_ALLOWED_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  agentRules: false,
  allowedDevOrigins: devAllowedOrigins,
  experimental: {
    agentUpgrade: false,
  },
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