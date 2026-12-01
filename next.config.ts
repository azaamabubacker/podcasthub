import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/images.ts',
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
    imageSizes: [160, 240, 320, 400],
  },
  async redirects() {
    return [{ source: '/', destination: '/studios', permanent: false }];
  },
};

export default nextConfig;
