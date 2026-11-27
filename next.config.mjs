/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Add the hosts your real business photos/logos are served from.
    remotePatterns: [],
  },
  transpilePackages: ["three"],
};

export default nextConfig;
