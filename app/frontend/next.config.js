/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone', // produces a lean self-contained build for Docker
  experimental: {
    serverComponentsExternalPackages: ['onnxruntime-node'],
  },
};

module.exports = nextConfig;
