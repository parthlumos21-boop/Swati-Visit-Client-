/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  webpack: (config, { dev, isServer }) => {
    // Prevent chunk load timeout and collision
    config.output.chunkLoadingGlobal = "webpackChunkSwatiVisitor";
    return config;
  },
};

export default nextConfig;
