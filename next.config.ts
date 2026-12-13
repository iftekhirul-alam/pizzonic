import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Seeded menu photography.
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // ImgBB uploads returned by the server-side proxy.
      {
        protocol: "https",
        hostname: "i.ibb.co",
      },
      {
        protocol: "https",
        hostname: "ibb.co",
      },
      // Vendors and customers may paste any https image URL, so allow all
      // remaining hosts. The demo has no fixed image partner.
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
}

export default nextConfig
