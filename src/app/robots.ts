/**
 * /robots.txt — Next.js App Router metadata route
 * https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 */

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/spreads", "/about", "/draw/single", "/draw/three", "/draw/diamond", "/draw/celtic", "/privacy", "/terms"],
        disallow: [
          "/api/", // 不让爬虫扫 API
          "/history", // 用户私人区
          "/login",   // 登录页无 SEO 价值
          "/demo",    // 工程预览页
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
