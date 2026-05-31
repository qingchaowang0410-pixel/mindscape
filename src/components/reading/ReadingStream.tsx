"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import { startReading } from "@/lib/ai/streamReading";
import type { DrawResult } from "@/lib/tarot";
import { cn } from "@/lib/cn";

interface ReadingStreamProps {
  draw: DrawResult;
  anchor?: string;
}

type Status = "loading" | "streaming" | "done" | "error";

/**
 * 去除 AI 输出里可能残留的 emoji / 图标符号，保证解读为纯文字排版。
 * 只匹配表情象形字（Extended_Pictographic）、肤色/旗帜修饰符与变体选择符，
 * 不影响中文标点、破折号、箭头等正文符号。
 */
const EMOJI_PATTERN =
  /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}]/gu;

function stripEmoji(input: string): string {
  return input.replace(EMOJI_PATTERN, "");
}

/**
 * 调用 /api/reading 并流式渲染 AI 解读结果。
 * 自动在挂载时启动，组件卸载时 abort。
 */
export function ReadingStream({ draw, anchor }: ReadingStreamProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  // 避免 StrictMode 下双重启动（React 19 + Next.js 默认 strict mode 会 mount 两次）
  const startedRef = useRef(false);
  // 防止 strict-mode 假卸载里 abort 掉真正的请求：用 ref 标记组件存活
  const aliveRef = useRef(true);

  useEffect(() => {
    // 每次 effect 跑时都重置存活标记（strict mode 假卸载后会再次 mount）
    aliveRef.current = true;
    if (startedRef.current) return;
    startedRef.current = true;

    let gotFirstChunk = false;

    startReading({
      draw,
      anchor,
      onChunk: (delta) => {
        if (!aliveRef.current) return;
        if (!gotFirstChunk) {
          gotFirstChunk = true;
          setStatus("streaming");
        }
        setText((prev) => prev + delta);
      },
      onDone: () => {
        if (!aliveRef.current) return;
        setStatus("done");
      },
      onError: (msg) => {
        if (!aliveRef.current) return;
        setErrorMsg(msg);
        setStatus("error");
      },
    });

    return () => {
      // 不真正 abort 请求 —— strict mode 的假卸载会立即触发这里，
      // 但 effect 紧接着重新跑、aliveRef 又置 true，请求依然存活。
      // 真正卸载时，aliveRef 留在 false，state 更新被回调里跳过。
      aliveRef.current = false;
    };
  }, [draw, anchor]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        className={cn(
          "relative bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8",
          status === "error" && "border-error/40",
        )}
      >
        {/* 状态栏 */}
        <header className="flex items-center justify-between mb-5 pb-4 border-b border-border">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-accent">✦</span>
            <span className="font-medium text-text">AI 解读</span>
            <StatusBadge status={status} />
          </div>
          {status === "streaming" && (
            <span className="text-xs text-text-tertiary font-mono">
              {text.length} 字
            </span>
          )}
        </header>

        {/* 内容 */}
        {status === "loading" && (
          <div className="flex items-center gap-3 text-text-secondary italic py-4">
            <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
            正在连接……
          </div>
        )}

        {status === "error" && (
          <div className="text-error text-sm">
            <p className="font-medium mb-2">AI 解读失败</p>
            <p className="text-text-secondary">{errorMsg}</p>
          </div>
        )}

        {(status === "streaming" || status === "done") && (
          <article className="prose-reading">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ children }) => (
                  <h2 className="font-serif text-xl text-text mt-6 mb-2 font-medium">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="font-serif text-lg text-text mt-5 mb-2 font-medium">
                    {children}
                  </h3>
                ),
                hr: () => (
                  <hr className="my-5 border-0 border-t border-border" />
                ),
                strong: ({ children }) => (
                  <strong className="text-text font-semibold">
                    {children}
                  </strong>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 border-accent pl-4 my-4 text-text italic">
                    {children}
                  </blockquote>
                ),
                code: ({ children }) => (
                  <code className="font-mono bg-surface-alt px-1.5 py-0.5 rounded text-sm">
                    {children}
                  </code>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside ml-2 space-y-1 my-2">
                    {children}
                  </ul>
                ),
              }}
            >
              {stripEmoji(text)}
            </ReactMarkdown>
            {status === "streaming" && (
              <span className="inline-block w-2 h-4 bg-accent ml-1 animate-pulse align-middle" />
            )}
          </article>
        )}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const map: Record<Status, { label: string; cls: string }> = {
    loading: {
      label: "连接中",
      cls: "text-text-tertiary border-border bg-surface-alt",
    },
    streaming: {
      label: "解读中",
      cls: "text-accent border-accent/30 bg-accent-muted",
    },
    done: {
      label: "完成",
      cls: "text-success border-success/30 bg-success/10",
    },
    error: {
      label: "失败",
      cls: "text-error border-error/30 bg-error/10",
    },
  };
  const { label, cls } = map[status];
  return (
    <span
      className={cn(
        "inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border",
        cls,
      )}
    >
      {label}
    </span>
  );
}
