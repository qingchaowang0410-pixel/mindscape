/**
 * POST /api/auth/sms/send
 *
 * Body: { phone: string }（11 位中国大陆手机号）
 *
 * 流程：
 *   1. 校验手机号格式
 *   2. 限流：同手机号 1h ≤ 5 次
 *   3. 生成 6 位验证码 + 哈希入库（TTL 5 分钟）
 *   4. 调 SMS provider 发送（腾讯云 / mock 由 env 决定）
 *
 * 返回：{ ok, provider, devCode? }（devCode 仅在 mock + 非生产时回显，便于联调）
 */

import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/client";
import {
  CODE_SEND_MAX_PER_WINDOW,
  CODE_SEND_WINDOW_MS,
  computeExpiresAt,
  generateCode,
  hashCode,
} from "@/lib/auth/codes";
import {
  sendVerificationCode,
  tencentSmsConfigured,
} from "@/lib/sms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  phone: z.string().regex(/^1\d{10}$/, "手机号格式不正确（11 位中国大陆手机号）"),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof BodySchema>;
  try {
    const json = await req.json();
    body = BodySchema.parse(json);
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

  const { phone } = body;

  // 限流：1 小时窗口内 ≤ 5 次
  const windowStart = new Date(Date.now() - CODE_SEND_WINDOW_MS);
  const recentCount = await prisma.verificationCode.count({
    where: { phone, createdAt: { gte: windowStart } },
  });

  if (recentCount >= CODE_SEND_MAX_PER_WINDOW) {
    return Response.json(
      {
        ok: false,
        error: "rate_limited",
        message: "发送过于频繁，请 1 小时后再试",
      },
      { status: 429 },
    );
  }

  // 生成 + 入库
  const code = generateCode();
  const codeHash = hashCode(code);
  const expiresAt = computeExpiresAt();

  await prisma.verificationCode.create({
    data: { phone, codeHash, expiresAt },
  });

  // 发送
  const sendResult = await sendVerificationCode(phone, code);
  if (!sendResult.ok) {
    return Response.json(
      {
        ok: false,
        error: "sms_failed",
        message: sendResult.error,
      },
      { status: 502 },
    );
  }

  const isMock = !tencentSmsConfigured();
  return Response.json({
    ok: true,
    provider: sendResult.provider,
    // 仅 mock + 非生产时回显，便于本地联调；真实发送或生产环境绝不返回
    devCode: isMock && process.env.NODE_ENV !== "production" ? code : undefined,
  });
}
