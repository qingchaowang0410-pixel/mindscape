import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 生产用 standalone 模式：build 产物自带最小 node_modules，
  // Docker 镜像可瘦到 ~150MB（vs 800MB+ 全量 node_modules）
  output: "standalone",

  // X-Powered-By: Next.js 头去掉（安全），其他强加固头通过 Nginx 设
  poweredByHeader: false,

  // 生产期建议打开（Next.js 默认就开），明确写出来防止误关
  reactStrictMode: true,

  experimental: {
    // App Router 默认开了 ppr 之类的可在这儿调
  },
};

export default nextConfig;
