import type { NextConfig } from 'next';
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
});

const nextConfig: NextConfig = {
  // next-pwa uses webpack; turbopack: {} silences the Turbopack/webpack conflict warning in Next.js 16
  turbopack: {},
};
module.exports = withPWA(nextConfig);
