/**
 * Resend 邮件发送器
 *
 * - 凭据未配置 → mock：邮件内容打到服务端控制台 + 内存暂存供 dev 联调
 * - 凭据齐全   → 调用 Resend HTTP API
 *
 * 不依赖 nodemailer / SMTP；Resend 的 HTTP 接口轻便、免费层 3000 封/月。
 */

interface SendResult {
  ok: boolean;
  provider: "resend" | "mock";
  error?: string;
}

interface SendInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export function resendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.AUTH_EMAIL_FROM);
}

interface MockState {
  lastEmails: Map<string, { subject: string; text: string; at: number }>;
}

const globalForMock = globalThis as unknown as {
  __mindscapeMockMail?: MockState;
};

const mockState: MockState =
  globalForMock.__mindscapeMockMail ?? { lastEmails: new Map() };

if (process.env.NODE_ENV !== "production") {
  globalForMock.__mindscapeMockMail = mockState;
}

export async function sendEmail(input: SendInput): Promise<SendResult> {
  if (!resendConfigured()) {
    return sendMock(input);
  }
  return sendViaResend(input);
}

async function sendViaResend(input: SendInput): Promise<SendResult> {
  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.AUTH_EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "<unreadable>");
      return {
        ok: false,
        provider: "resend",
        error: `Resend HTTP ${resp.status}: ${errText.slice(0, 200)}`,
      };
    }

    return { ok: true, provider: "resend" };
  } catch (err) {
    return {
      ok: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Resend 调用异常",
    };
  }
}

function sendMock(input: SendInput): Promise<SendResult> {
  mockState.lastEmails.set(input.to, {
    subject: input.subject,
    text: input.text,
    at: Date.now(),
  });

  console.log(
    `\n📧 [MockEmail] 邮件 "已发送" 到 ${input.to}\n   主题：${input.subject}\n   内容（纯文本）：\n${input.text}\n   （生产请配置 RESEND_API_KEY + AUTH_EMAIL_FROM 切到真实发送）\n`,
  );

  return Promise.resolve({ ok: true, provider: "mock" });
}

/** 仅 dev 用：读取最近一封 mock 邮件的 text（含 magic link） */
export function peekLastMockEmail(to: string): string | null {
  if (process.env.NODE_ENV === "production") {
    throw new Error("peekLastMockEmail 不允许在生产调用");
  }
  return mockState.lastEmails.get(to)?.text ?? null;
}
