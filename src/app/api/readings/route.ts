/**
 * Readings API
 *   - POST /api/readings  → 保存一次抽牌（登录态用户）
 *   - GET  /api/readings  → 列出当前用户最近的抽牌记录
 *
 * 历史只存最小集：seed / 牌阵 / 问题 / 锚点 / cards JSON / 时段。
 * AI 解读文本不缓存，详情页按 seed + cards 重新调 DeepSeek 生成。
 */

import { NextRequest } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CardSchema = z.object({
  position: z.string().max(40),
  card: z.string().max(40),
  orientation: z.enum(["正位", "逆位"]),
  isMajor: z.boolean(),
});

const SaveBodySchema = z.object({
  spread: z.string().min(1).max(20),
  spreadName: z.string().min(1).max(40),
  seed: z.number().finite(),
  question: z.string().max(200),
  anchor: z.string().max(500).optional().default(""),
  cards: z.array(CardSchema).min(1).max(10),
  timeFactor: z.enum(["morning", "afternoon", "night"]),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "unauthorized", message: "请先登录" },
      { status: 401 },
    );
  }

  let body: z.infer<typeof SaveBodySchema>;
  try {
    body = SaveBodySchema.parse(await req.json());
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: "invalid_request",
        message: err instanceof Error ? err.message : "请求体格式错误",
      },
      { status: 400 },
    );
  }

  const reading = await prisma.reading.create({
    data: {
      userId: session.user.id,
      spread: body.spread,
      spreadName: body.spreadName,
      seed: body.seed,
      question: body.question,
      anchor: body.anchor || null,
      cardsJson: JSON.stringify(body.cards),
      timeFactor: body.timeFactor,
    },
  });

  return Response.json({ ok: true, id: reading.id });
}

const ListQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { ok: false, error: "unauthorized", message: "请先登录" },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  const parsed = ListQuerySchema.safeParse({
    cursor: url.searchParams.get("cursor") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "invalid_request", message: "查询参数格式错误" },
      { status: 400 },
    );
  }

  const { cursor, limit } = parsed.data;

  const readings = await prisma.reading.findMany({
    where: { userId: session.user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      spread: true,
      spreadName: true,
      question: true,
      seed: true,
      timeFactor: true,
      createdAt: true,
    },
  });

  const hasMore = readings.length > limit;
  const items = hasMore ? readings.slice(0, limit) : readings;

  return Response.json({
    ok: true,
    items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
  });
}
