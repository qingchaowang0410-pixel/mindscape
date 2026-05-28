/**
 * GET /api/health
 *
 * 给负载均衡器 / 监控用。返回：
 *   - 200 + { ok: true } 当应用 + 数据库都健康
 *   - 503 + { ok: false, db?: "down" } 数据库不可达
 *
 * 不缓存，每次实时检查。
 */

import { prisma } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  try {
    // 最轻的 ping：执行 1 条 select 1
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({
      ok: true,
      db: "up",
      uptimeMs: Math.round(process.uptime() * 1000),
      checkedMs: Date.now() - startedAt,
      version: process.env.npm_package_version ?? "0.1.0",
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        db: "down",
        error: err instanceof Error ? err.message : "unknown",
      },
      { status: 503 },
    );
  }
}
