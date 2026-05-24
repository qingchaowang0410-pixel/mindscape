"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { drawCards, type DrawResult, type SpreadKey } from "@/lib/tarot";
import { SPREADS, P0_SPREADS } from "@/lib/tarot/spreads";
import { TarotCard } from "@/components/tarot/TarotCard";
import { cn } from "@/lib/cn";

type Phase = "select" | "drawing" | "revealed";

export function DemoClient() {
  const [spread, setSpread] = useState<SpreadKey>("three");
  const [question, setQuestion] = useState("");
  const [phase, setPhase] = useState<Phase>("select");
  const [result, setResult] = useState<DrawResult | null>(null);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  function handleDraw() {
    const r = drawCards({ spread, question: question.trim() });
    setResult(r);
    setFlipped(new Set());
    setPhase("drawing");

    // 仪式：先停留 600ms（"洗牌"），再开始逐张翻牌
    setTimeout(() => {
      setPhase("revealed");
      r.cards.forEach((_, idx) => {
        setTimeout(() => {
          setFlipped((prev) => new Set(prev).add(idx));
        }, idx * 600);
      });
    }, 600);
  }

  function handleReset() {
    setResult(null);
    setFlipped(new Set());
    setPhase("select");
  }

  function handleRedraw() {
    handleReset();
    // 下一帧再触发，让 UI 先回到 select 状态
    setTimeout(handleDraw, 50);
  }

  return (
    <div className="flex-1 flex flex-col gap-10">
      {/* ─── 控制区 ─── */}
      <section className="bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {/* 牌阵选择 */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.12em] text-text-tertiary mb-3">
              选择牌阵
            </label>
            <div className="grid grid-cols-2 gap-2">
              {P0_SPREADS.map((key) => {
                const def = SPREADS[key];
                const active = spread === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSpread(key)}
                    disabled={phase === "drawing"}
                    className={cn(
                      "spotlight text-left px-4 py-3 rounded-lg border transition-all duration-200",
                      active
                        ? "border-accent bg-accent-muted text-text"
                        : "border-border hover:border-border-hover bg-surface-alt text-text-secondary hover:text-text",
                    )}
                  >
                    <div className="text-sm font-medium mb-0.5">{def.name}</div>
                    <div className="text-xs text-text-tertiary">
                      {def.positions.length} 张 · ~{def.estimateMinutes}min
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 问题输入 */}
          <div>
            <label
              htmlFor="question-input"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-text-tertiary mb-3"
            >
              你想问什么？<span className="text-text-quaternary normal-case tracking-normal ml-2">（可选）</span>
            </label>
            <textarea
              id="question-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={phase === "drawing"}
              maxLength={100}
              rows={3}
              placeholder="比如：我应该接受那个新机会吗？"
              className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-quaternary focus:outline-none focus:border-accent focus:bg-surface resize-none transition-colors duration-200"
            />
            <div className="text-xs text-text-tertiary text-right mt-1">
              {question.length} / 100
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="mt-6 flex gap-3 justify-center">
          {phase === "select" && (
            <button
              type="button"
              onClick={handleDraw}
              className="px-8 py-3.5 bg-accent text-bg font-medium rounded-md hover:bg-accent-hover hover:shadow-[0_0_32px_rgba(232,200,133,0.25)] transition-all duration-240 hover:-translate-y-0.5 active:translate-y-0"
            >
              ✦ 开始抽牌
            </button>
          )}
          {phase === "revealed" && (
            <>
              <button
                type="button"
                onClick={handleRedraw}
                className="px-6 py-3 bg-accent text-bg font-medium rounded-md hover:bg-accent-hover transition-colors duration-200"
              >
                再抽一次
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 border border-border-hover text-text font-medium rounded-md hover:bg-surface-hover transition-colors duration-200"
              >
                重新选择
              </button>
            </>
          )}
          {phase === "drawing" && (
            <p className="text-text-secondary italic">
              🌀 牌正在为你洗净、排列……
            </p>
          )}
        </div>
      </section>

      {/* ─── 结果展示区 ─── */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.section
            key={result.seed}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-8"
          >
            {/* 元信息 */}
            <div className="text-center text-sm text-text-tertiary space-y-1">
              <p>
                🃏 <span className="text-text">{result.spreadName}</span>
                {result.question && (
                  <>
                    {" · ❓ "}
                    <span className="text-text">{result.question}</span>
                  </>
                )}
              </p>
              <p className="font-mono text-xs">
                🕐 {result.timeFactorLabel} · 🌱 seed: {result.seed}
              </p>
            </div>

            {/* 牌阵布局 */}
            <div
              className={cn(
                "flex flex-wrap justify-center gap-4 md:gap-6 max-w-full",
                result.cards.length > 5 && "max-w-4xl",
              )}
            >
              {result.cards.map((card, idx) => (
                <TarotCard
                  key={`${result.seed}-${idx}`}
                  card={card}
                  flipped={flipped.has(idx)}
                  onFlip={() =>
                    setFlipped((prev) => {
                      const next = new Set(prev);
                      if (next.has(idx)) next.delete(idx);
                      else next.add(idx);
                      return next;
                    })
                  }
                  delay={idx * 0.12}
                />
              ))}
            </div>

            {/* AI 解读占位（Task #5 会接 DeepSeek） */}
            {phase === "revealed" && flipped.size === result.cards.length && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mt-6 max-w-2xl text-center"
              >
                <div className="inline-block px-4 py-2 bg-surface border border-border rounded-md text-sm text-text-secondary">
                  ✦ AI 解读将在 Task #5 接入 DeepSeek 后流式输出
                </div>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
