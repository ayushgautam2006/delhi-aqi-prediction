/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone', // lean Docker image — only ships files needed at runtime
  webpack: (config) => {
    // Prevent webpack from trying to process native .node binaries
    // (onnxruntime-node and any other native modules left in node_modules)
    config.externals.push('onnxruntime-node');
    return config;
  },
};

module.exports = nextConfig;
