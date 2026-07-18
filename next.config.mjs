/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['motion', 'framer-motion'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
