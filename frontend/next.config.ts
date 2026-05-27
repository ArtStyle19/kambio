import type { NextConfig } from "next";

// When running locally, the Next.js server rewrites to the backend on the same machine.
// Through the tunnel (app.guillermo.pe), all /api/* and /static/* calls are still
// server-side rewrites to this internal URL — the browser never contacts the backend directly.
const INTERNAL_API_URL = process.env.INTERNAL_API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Local development
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/static/**",
      },
      // Production tunnel (frontend serves static via /static/* rewrite below)
      {
        protocol: "https",
        hostname: "app.guillermo.pe",
        pathname: "/static/**",
      },
      // Direct API tunnel (partners / any direct API access)
      {
        protocol: "https",
        hostname: "api.guillermo.pe",
        pathname: "/static/**",
      },
    ],
  },
  async rewrites() {
    return [
      // All API calls from the browser go through Next.js → backend internally.
      // This means CORS is never an issue for user-facing API calls.
      {
        source: "/api/:path*",
        destination: `${INTERNAL_API_URL}/api/:path*`,
      },
      // Proxy static files too, so images served by the backend work through the tunnel.
      {
        source: "/static/:path*",
        destination: `${INTERNAL_API_URL}/static/:path*`,
      },
    ];
  },
};

export default nextConfig;
