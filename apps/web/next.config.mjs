import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@sms-app/core'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@sms-app/core': path.resolve(__dirname, '../../packages/core/src/index.ts'),
    };
    return config;
  },
};

export default nextConfig;
