/** @type {import('next').NextConfig} */
const nextConfig = {
  // Middleware runs on Node.js runtime (not edge) to avoid SDK issues
  experimental: {},
}
module.exports = nextConfig
