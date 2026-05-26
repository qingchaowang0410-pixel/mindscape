/**
 * 单条历史详情 / 删除
 *   - GET    /api/readings/:id  → 返回详情（含 cards 反序列化）
 *   - DELETE /api/readings/:id  → 软删除（设 deletedAt）
 */

import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Next.js 16：动态路由 params 是 Promise
type RouteParams = Promise<{ id: string }>;

export async function GET(
  _req: NextRequest,
  { params }: { params: RouteParams },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "unauthorized", message: "请先登录" },
      { status: 401 },
    );
  }

  const { id } = await params;
  const reading = await prisma.reading.findFirst({
    where: { id, userId: session.user.id, deletedAt: null },
  });

  if (!reading) {
    return Response.json(
      { ok: false, error: "not_found", message: "记录不存在或已删除" },
      { status: 404 },
    );
  }

  return Response.json({
    ok: true,
    reading: {
      id: reading.id,
      spread: reading.spread,
      spreadName: reading.spreadName,
      seed: reading.seed,
      question: reading.question,
      anchor: reading.anchor,
      cards: JSON.parse(reading.cardsJson) as unknown,
      timeFactor: reading.timeFactor,
      createdAt: reading.createdAt,
    },
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: RouteParams },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "unauthorized", message: "请先登录" },
      { status: 401 },
    );
  }

  const { id } = await params;
  const result = await prisma.reading.updateMany({
    where: { id, userId: session.user.id, deletedAt: null },
    data: { deletedAt: new Date() },
  });

  if (result.count === 0) {
    return Response.json(
      { ok: false, error: "not_found", message: "记录不存在或已删除" },
      { status: 404 },
    );
  }

  return Response.json({ ok: true });
}
