/**
 * SMS 抽象层：自动根据 env 选择 provider
 *
 * - 凭据齐全 → 腾讯云 SMS（真实发送）
 * - 凭据缺失 → MockSms（验证码打到服务端控制台 + globalThis 内存暂存供测试读取）
 *
 * 这样开发期零依赖，凭据到位后只换 env 即可切到生产模式。
 */

import { sendViaTencent } from "./tencent";
import { sendViaMock } from "./mock";

export type SendCodeResult =
  | { ok: true; provider: "tencent" | "mock" }
  | { ok: false; provider: "tencent" | "mock"; error: string };

/**
 * 是否所有腾讯云短信凭据都已配置。
 */
export function tencentSmsConfigured(): boolean {
  return Boolean(
    process.env.TENCENT_SECRET_ID &&
      process.env.TENCENT_SECRET_KEY &&
      process.env.TENCENT_SMS_SDK_APP_ID &&
      process.env.TENCENT_SMS_SIGN_NAME &&
      process.env.TENCENT_SMS_TEMPLATE_ID,
  );
}

/**
 * 把 6 位验证码发到指定手机号。
 * Provider 由环境变量自动选择。
 */
export async function sendVerificationCode(
  phone: string,
  code: string,
): Promise<SendCodeResult> {
  if (tencentSmsConfigured()) {
    return sendViaTencent(phone, code);
  }
  return sendViaMock(phone, code);
}

export { peekLastMockCode } from "./mock";
