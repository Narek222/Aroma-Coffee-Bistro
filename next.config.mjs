/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['192.168.11.54'],
  devIndicators: false,
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // Admin-created menu items may use any https image URL.
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
