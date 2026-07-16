/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone', // lean Docker image — only ships files needed at runtime
};

module.exports = nextConfig;
