/**
 * 客户端 SSE 消费工具：调用 /api/reading 并把流式文本通过 onChunk 推给调用方。
 *
 * 用法见 src/app/demo/DemoClient.tsx 的 startReading()
 */

import type { DrawResult } from "@/lib/tarot";

export interface StreamReadingInput {
  draw: DrawResult;
  /** 用户提供的"近期一周做了/回避了什么"，可空 */
  anchor?: string;
  /** 每次新 token 触发 */
  onChunk: (delta: string) => void;
  /** 流自然结束时触发 */
  onDone?: () => void;
  /** 出错时触发（包含网络错误、API 错误、解析错误） */
  onError?: (message: string) => void;
  /** 用于取消的 AbortSignal */
  signal?: AbortSignal;
}

export async function startReading(input: StreamReadingInput): Promise<void> {
  const { draw, anchor, onChunk, onDone, onError, signal } = input;

  let response: Response;
  try {
    response = await fetch("/api/reading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        spreadName: draw.spreadName,
        cards: draw.cards,
        question: draw.question,
        timeFactorLabel: draw.timeFactorLabel,
        anchor,
      }),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) return;
    onError?.(err instanceof Error ? err.message : "网络请求失败");
    return;
  }

  if (!response.ok || !response.body) {
    onError?.(`服务返回错误（HTTP ${response.status}）`);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE event 之间用空行（\n\n）分隔
      let eventEnd: number;
      while ((eventEnd = buffer.indexOf("\n\n")) !== -1) {
        const rawEvent = buffer.slice(0, eventEnd);
        buffer = buffer.slice(eventEnd + 2);

        let eventName = "message";
        let dataLine = "";
        for (const line of rawEvent.split("\n")) {
          if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            dataLine += line.slice(5).trim();
          }
        }

        if (eventName === "chunk") {
          try {
            const delta = JSON.parse(dataLine) as string;
            if (typeof delta === "string") onChunk(delta);
          } catch {
            // 忽略损坏 chunk
          }
        } else if (eventName === "done") {
          onDone?.();
          return;
        } else if (eventName === "error") {
          try {
            const parsed = JSON.parse(dataLine) as { message?: string };
            onError?.(parsed.message ?? "AI 解读出错");
          } catch {
            onError?.("AI 解读出错");
          }
          return;
        }
      }
    }
    onDone?.();
  } catch (err) {
    if (signal?.aborted) return;
    onError?.(err instanceof Error ? err.message : "流读取失败");
  } finally {
    reader.releaseLock();
  }
}
