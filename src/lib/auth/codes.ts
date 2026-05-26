/**
 * 验证码工具：生成 / 哈希 / 校验
 *
 * - 6 位数字
 * - 用 SHA-256 哈希存库（不存明文）
 * - TTL 5 分钟
 * - 同手机号 1 小时内最多发送 5 次（应用层限流，在 send API 里检查）
 */

import { createHash, randomInt } from "node:crypto";

export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 5 * 60 * 1000; // 5 分钟
export const CODE_SEND_WINDOW_MS = 60 * 60 * 1000; // 1 小时
export const CODE_SEND_MAX_PER_WINDOW = 5;

/** 生成 6 位数字验证码（首位不为 0） */
export function generateCode(): string {
  // randomInt(min, max) → [min, max)
  // 首位 1-9：1×10^(n-1) ≤ x < 10^n
  const min = 10 ** (CODE_LENGTH - 1);
  const max = 10 ** CODE_LENGTH;
  return String(randomInt(min, max));
}

/** SHA-256 哈希（hex） */
export function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

/** 计算过期时间戳 */
export function computeExpiresAt(now: Date = new Date()): Date {
  return new Date(now.getTime() + CODE_TTL_MS);
}
