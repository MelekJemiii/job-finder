import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose'],
  // The names of the pages in the first version.
  redirects: async () => [
    { source: '/tracker', destination: '/trips', permanent: true },
    { source: '/profile', destination: '/passport', permanent: true },
  ],
};

export default nextConfig;
