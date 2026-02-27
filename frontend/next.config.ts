import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // In production with NGINX, API calls will be proxied directly by NGINX
  // so we don't need rewrites in production mode
  async rewrites() {
    if (process.env.NODE_ENV === 'production') {
      return [];
    }
    return [
      {
        source: '/api/:path*',
        destination: process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/:path*` : 'http://localhost:8000/api/:path*',
      },
    ];
  },
};

export default nextConfig;
