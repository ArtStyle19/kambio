import type { NextConfig } from "next";

const INTERNAL_API_URL = process.env.INTERNAL_API_URL ?? "http://localhost:8000";

function getRemotePatterns() {
  const patterns: {
    protocol: "http" | "https";
    hostname: string;
    port?: string;
    pathname: string;
  }[] = [
    {
      protocol: "http",
      hostname: "localhost",
      port: "8000",
      pathname: "/static/**",
    },
  ];

  const frontendUrl = process.env.FRONTEND_URL;
  if (frontendUrl) {
    try {
      const u = new URL(frontendUrl);
      patterns.push({
        protocol: u.protocol.replace(":", "") as "https" | "http",
        hostname: u.hostname,
        pathname: "/static/**",
      });
    } catch {}
  }

  const apiUrl = process.env.API_URL;
  if (apiUrl) {
    try {
      const u = new URL(apiUrl);
      patterns.push({
        protocol: u.protocol.replace(":", "") as "https" | "http",
        hostname: u.hostname,
        pathname: "/static/**",
      });
    } catch {}
  }

  return patterns;
}

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: getRemotePatterns(),
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${INTERNAL_API_URL}/api/:path*`,
      },
      {
        source: "/static/:path*",
        destination: `${INTERNAL_API_URL}/static/:path*`,
      },
    ];
  },
};

export default nextConfig;
