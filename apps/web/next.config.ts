import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow cross-package imports in monorepo if needed
  transpilePackages: [],
}

export default nextConfig
