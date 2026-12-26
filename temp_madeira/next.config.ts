import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Движок сцены и модель слуха тяжёлые и меняются редко, пусть браузер их запоминает.
  async headers() {
    return ["/cesium/:path*", "/voice/:path*"].map((source) => ({ source, headers: [{ key: "cache-control", value: "public, max-age=604800" }] }));
  },
};

export default nextConfig;
