/**
 * 腾讯云短信 provider — 真实发送
 *
 * 使用 tencentcloud-sdk-nodejs-sms（已在依赖里）。
 *
 * 凭据从 env 取：TENCENT_SECRET_ID / TENCENT_SECRET_KEY /
 * TENCENT_SMS_SDK_APP_ID / TENCENT_SMS_SIGN_NAME / TENCENT_SMS_TEMPLATE_ID /
 * TENCENT_SMS_REGION（可选，默认 ap-guangzhou）
 *
 * 模板约定：模板中只有 1 个占位符 {1} → 验证码。
 * 例：「您的心境验证码是 {1}，5 分钟内有效，请勿泄露。」
 */

import type { SendCodeResult } from "./index";

// 懒加载 SDK：本模块在 mock 模式下根本不会被 import 链触达 SDK 调用，
// 但 require 时为了快速失败仍可加载。
// 改成 dynamic import 避免类型推断时强依赖。

export async function sendViaTencent(
  phone: string,
  code: string,
): Promise<SendCodeResult> {
  try {
    const { sms } = await import("tencentcloud-sdk-nodejs-sms");
    const SmsClient = sms.v20210111.Client;

    const client = new SmsClient({
      credential: {
        secretId: process.env.TENCENT_SECRET_ID ?? "",
        secretKey: process.env.TENCENT_SECRET_KEY ?? "",
      },
      region: process.env.TENCENT_SMS_REGION ?? "ap-guangzhou",
      profile: {
        signMethod: "HmacSHA256",
        httpProfile: { reqMethod: "POST", reqTimeout: 30 },
      },
    });

    // 中国大陆手机号需要 +86 前缀
    const e164 = phone.startsWith("+") ? phone : `+86${phone}`;

    const resp = await client.SendSms({
      SmsSdkAppId: process.env.TENCENT_SMS_SDK_APP_ID ?? "",
      SignName: process.env.TENCENT_SMS_SIGN_NAME ?? "",
      TemplateId: process.env.TENCENT_SMS_TEMPLATE_ID ?? "",
      TemplateParamSet: [code],
      PhoneNumberSet: [e164],
    });

    const status = resp.SendStatusSet?.[0];
    if (status && status.Code === "Ok") {
      return { ok: true, provider: "tencent" };
    }
    return {
      ok: false,
      provider: "tencent",
      error: `腾讯云 SMS 返回错误：${status?.Code ?? "Unknown"} ${status?.Message ?? ""}`.trim(),
    };
  } catch (err) {
    return {
      ok: false,
      provider: "tencent",
      error: err instanceof Error ? err.message : "腾讯云 SMS 调用异常",
    };
  }
}
