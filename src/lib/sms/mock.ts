/**
 * Mock SMS provider — 开发期 fallback
 *
 * - 把验证码打到服务端控制台（dev 时直接能看到）
 * - 同时挂在 globalThis 上供测试读取最近一次的 code（按手机号索引）
 *
 * 安全约束：peekLastMockCode 只在非生产环境可用，生产环境会抛错。
 */

import type { SendCodeResult } from "./index";

interface MockState {
  lastCodes: Map<string, { code: string; at: number }>;
}

const globalForMock = globalThis as unknown as {
  __mindscapeMockSms?: MockState;
};

const state: MockState =
  globalForMock.__mindscapeMockSms ?? {
    lastCodes: new Map(),
  };

if (process.env.NODE_ENV !== "production") {
  globalForMock.__mindscapeMockSms = state;
}

export function sendViaMock(
  phone: string,
  code: string,
): Promise<SendCodeResult> {
  state.lastCodes.set(phone, { code, at: Date.now() });

  console.log(
    `\n📱 [MockSMS] 验证码已"发送"到 ${phone}\n   code: ${code}\n   （生产请配置 TENCENT_* 凭据切到真实发送）\n`,
  );

  return Promise.resolve({ ok: true, provider: "mock" });
}

/**
 * 仅供开发 / 测试读取：返回该手机号最新的 mock 验证码（如果存在）。
 * 生产环境调用会抛错。
 */
export function peekLastMockCode(phone: string): string | null {
  if (process.env.NODE_ENV === "production") {
    throw new Error("peekLastMockCode 不允许在生产环境调用");
  }
  return state.lastCodes.get(phone)?.code ?? null;
}
