/**
 * POST /api/reading
 *
 * 接收抽牌结果（来自 src/lib/tarot/draw.ts），调用 DeepSeek 流式输出解读，
 * 以 text/event-stream（SSE）推送到客户端。
 *
 * 请求 body：
 * {
 *   spreadName: string,
 *   cards: DrawnCard[],
 *   question: string,
 *   timeFactorLabel: string,
 *   anchor?: string
 * }
 *
 * 响应：text/event-stream
 *   event: chunk\ndata: <文本片段>\n\n     (多个)
 *   event: done\ndata: {"ok": true}\n\n   (流结束)
 *   event: error\ndata: {"message": "..."}\n\n (出错)
 */

import { NextRequest } from "next/server";
import { z } from "zod";
import { streamChatCompletion } from "@/lib/ai/deepseek";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/ai/prompts";

// Edge runtime 可让 SSE 延迟更低；但需要确认 Node API 兼容性，这里用 nodejs 兜底。
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  spreadName: z.string().min(1).max(40),
  cards: z
    .array(
      z.object({
        position: z.string().min(1).max(40),
        card: z.string().min(1).max(40),
        orientation: z.enum(["正位", "逆位"]),
        isMajor: z.boolean(),
      }),
    )
    .min(1)
    .max(10),
  question: z.string().max(200),
  timeFactorLabel: z.string().min(1).max(60),
  anchor: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  let payload: z.infer<typeof BodySchema>;
  try {
    const json = await req.json();
    payload = BodySchema.parse(json);
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "invalid_request",
        message: err instanceof Error ? err.message : "请求体格式错误",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const userMessage = buildUserMessage(payload);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      function send(event: string, data: string) {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${data}\n\n`),
        );
      }

      try {
        for await (const delta of streamChatCompletion({
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userMessage },
          ],
          signal: req.signal,
        })) {
          // 用 JSON.stringify 包一层，避免文本里的换行破坏 SSE 分隔
          send("chunk", JSON.stringify(delta));
        }
        send("done", JSON.stringify({ ok: true }));
      } catch (err) {
        const message = err instanceof Error ? err.message : "未知错误";
        send("error", JSON.stringify({ message }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // 关闭 Nginx 缓冲
    },
  });
}
