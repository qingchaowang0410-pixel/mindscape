/**
 * DeepSeek API 客户端 — 流式 chat completion
 *
 * - 用 fetch + ReadableStream，不引第三方 SDK
 * - OpenAI 兼容协议（SSE）
 * - DeepSeek 对长 system prompt 自动应用 prompt caching（按 8K token 块）
 */

export interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface DeepSeekStreamOptions {
  messages: DeepSeekMessage[];
  model?: string;
  /** sampling temperature，塔罗解读建议 0.8（既不死板也不天马行空） */
  temperature?: number;
  /** 最大输出 tokens，默认 2048（足够一次完整解读） */
  maxTokens?: number;
  /** 客户端中止信号 */
  signal?: AbortSignal;
}

const API_BASE = process.env.DEEPSEEK_API_BASE ?? "https://api.deepseek.com";
const API_KEY = process.env.DEEPSEEK_API_KEY ?? "";
const DEFAULT_MODEL = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";

if (!API_KEY) {
  console.warn(
    "[deepseek] DEEPSEEK_API_KEY 未设置；解读 API 调用会失败。请在 .env.local 配置。",
  );
}

/**
 * 调用 DeepSeek chat/completions（流式）。
 * 返回一个 async generator，逐 token 吐出内容文本。
 *
 * @throws Error 当 HTTP 状态非 2xx 或 API 返回错误时
 *
 * @example
 * for await (const delta of streamChatCompletion({ messages: [...] })) {
 *   process.stdout.write(delta);
 * }
 */
export async function* streamChatCompletion(
  options: DeepSeekStreamOptions,
): AsyncGenerator<string, void, unknown> {
  const {
    messages,
    model = DEFAULT_MODEL,
    temperature = 0.8,
    maxTokens = 2048,
    signal,
  } = options;

  if (!API_KEY) {
    throw new Error("DEEPSEEK_API_KEY 未配置，无法调用 AI 解读");
  }

  const response = await fetch(`${API_BASE}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "<unreadable body>");
    throw new Error(
      `DeepSeek API 错误 ${response.status}: ${errorText.slice(0, 200)}`,
    );
  }

  if (!response.body) {
    throw new Error("DeepSeek 响应缺少 body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE 一次可能有多条 event，按 \n 切分逐条处理
      let lineEnd: number;
      while ((lineEnd = buffer.indexOf("\n")) !== -1) {
        const rawLine = buffer.slice(0, lineEnd).trim();
        buffer = buffer.slice(lineEnd + 1);

        if (!rawLine) continue;
        if (!rawLine.startsWith("data:")) continue;

        const data = rawLine.slice(5).trim();
        if (data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) yield delta;
        } catch {
          // 忽略空行 / keep-alive / 解析失败的片段
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
