"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { drawCards, SPREADS, type DrawResult, type SpreadKey } from "@/lib/tarot";
import { TarotCard } from "@/components/tarot/TarotCard";
import { ReadingStream } from "@/components/reading/ReadingStream";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Phase = "input" | "shuffle" | "reveal";

interface DrawFlowProps {
  spreadKey: SpreadKey;
}

const SHUFFLE_DURATION = 2200; // ms
const FLIP_INTERVAL = 600; // ms per card

export function DrawFlow({ spreadKey }: DrawFlowProps) {
  const def = SPREADS[spreadKey];
  const { data: session } = useSession();

  const [phase, setPhase] = useState<Phase>("input");
  const [question, setQuestion] = useState("");
  const [anchor, setAnchor] = useState("");
  const [result, setResult] = useState<DrawResult | null>(null);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  // 自动落库：登录态 + 抽到结果（每个 result 只保存一次）
  const savedSeedsRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (!session?.user?.id) return;
    if (!result) return;
    if (savedSeedsRef.current.has(result.seed)) return;
    savedSeedsRef.current.add(result.seed);

    fetch("/api/readings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        spread: result.spread,
        spreadName: result.spreadName,
        seed: result.seed,
        question: result.question,
        anchor: anchor.trim() || undefined,
        cards: result.cards,
        timeFactor: result.timeFactor,
      }),
    }).catch(() => {
      // 静默失败：保存失败不阻断解读流程
    });
  }, [session?.user?.id, result, anchor]);

  // 触发抽牌：从 input → shuffle → reveal
  function handleStart() {
    if (!question.trim()) {
      // 单张牌可以不带问题；其他牌阵建议有
      if (def.positions.length > 1 && !confirm("没输入问题，要继续吗？")) return;
    }

    const r = drawCards({
      spread: spreadKey,
      question: question.trim(),
    });
    setResult(r);
    setFlipped(new Set());
    setPhase("shuffle");
  }

  function handleReset() {
    setResult(null);
    setFlipped(new Set());
    setPhase("input");
  }

  function handleRedraw() {
    setResult(null);
    setFlipped(new Set());
    setPhase("input");
    setTimeout(handleStart, 50);
  }

  // 仪式调度：以 result 为唯一依赖（独立于 phase），避免 phase 切换时被 cleanup 误杀
  // - SHUFFLE_DURATION 后切到 reveal
  // - 同时逐张翻牌
  useEffect(() => {
    if (!result) return;

    const enterReveal = setTimeout(() => setPhase("reveal"), SHUFFLE_DURATION);

    const flipTimers: ReturnType<typeof setTimeout>[] = [];
    result.cards.forEach((_, idx) => {
      const t = setTimeout(
        () => setFlipped((prev) => new Set(prev).add(idx)),
        SHUFFLE_DURATION + idx * FLIP_INTERVAL,
      );
      flipTimers.push(t);
    });

    return () => {
      clearTimeout(enterReveal);
      flipTimers.forEach(clearTimeout);
    };
  }, [result]);

  return (
    <div className="flex flex-col gap-10">
      <AnimatePresence mode="wait">
        {phase === "input" && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
          >
            <InputForm
              question={question}
              setQuestion={setQuestion}
              anchor={anchor}
              setAnchor={setAnchor}
              onStart={handleStart}
              spreadCardCount={def.positions.length}
            />
          </motion.div>
        )}

        {phase === "shuffle" && (
          <motion.div
            key="shuffle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ShuffleCeremony question={question} />
          </motion.div>
        )}

        {phase === "reveal" && result && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-10"
          >
            {/* 元信息 */}
            <header className="text-center text-sm text-text-tertiary space-y-1">
              {result.question && (
                <p className="text-text font-serif text-base md:text-lg italic">
                  「{result.question}」
                </p>
              )}
              <p className="font-mono text-xs">
                🕐 {result.timeFactorLabel} · 🌱 seed:{" "}
                <span className="text-text-secondary">{result.seed}</span>
              </p>
            </header>

            {/* 牌阵展示 */}
            <div
              className={cn(
                "flex flex-wrap justify-center gap-4 md:gap-6 w-full",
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
                  delay={idx * 0.1}
                />
              ))}
            </div>

            {/* AI 解读（全部翻开后触发） */}
            {flipped.size === result.cards.length && (
              <ReadingStream draw={result} anchor={anchor.trim() || undefined} />
            )}

            {/* 底部操作 */}
            {flipped.size === result.cards.length && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <Button onClick={handleRedraw} size="md">
                  再抽一次（同牌阵）
                </Button>
                <Button onClick={handleReset} variant="secondary" size="md">
                  重新提问
                </Button>
                <Button href="/spreads" variant="ghost" size="md">
                  换个牌阵
                </Button>
              </motion.div>
            )}

            <p className="text-text-tertiary text-xs italic max-w-md text-center">
              本工具仅供自我觉察使用，不构成任何决策建议。
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────

interface InputFormProps {
  question: string;
  setQuestion: (v: string) => void;
  anchor: string;
  setAnchor: (v: string) => void;
  onStart: () => void;
  spreadCardCount: number;
}

function InputForm({
  question,
  setQuestion,
  anchor,
  setAnchor,
  onStart,
  spreadCardCount,
}: InputFormProps) {
  const qHint = spreadCardCount === 1 ? "可留空，让牌给你一份当下的能量提示" : "建议输入一个具体的问题";

  return (
    <div className="max-w-2xl mx-auto bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onStart();
        }}
        className="flex flex-col gap-6"
      >
        <div>
          <label
            htmlFor="question"
            className="block text-xs uppercase tracking-[0.12em] text-text-tertiary mb-2"
          >
            你想问什么？{" "}
            <span className="text-text-quaternary normal-case tracking-normal">
              （{qHint}）
            </span>
          </label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={100}
            rows={3}
            placeholder="比如：我应该接受那个新机会吗？"
            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-quaternary focus:outline-none focus:border-accent focus:bg-surface resize-none transition-colors duration-200"
            autoFocus
          />
          <div className="text-xs text-text-tertiary text-right mt-1">
            {question.length} / 100
          </div>
        </div>

        <div>
          <label
            htmlFor="anchor"
            className="block text-xs uppercase tracking-[0.12em] text-text-tertiary mb-2"
          >
            行为锚点{" "}
            <span className="text-text-quaternary normal-case tracking-normal">
              （可选 · 最近一周你做了或回避了什么具体的事？）
            </span>
          </label>
          <textarea
            id="anchor"
            value={anchor}
            onChange={(e) => setAnchor(e.target.value)}
            maxLength={300}
            rows={2}
            placeholder="比如：上周我推掉了一个面试，理由是「准备不够」，但其实我已经准备 3 个月了"
            className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-quaternary focus:outline-none focus:border-accent focus:bg-surface resize-none transition-colors duration-200 text-sm"
          />
          <div className="text-xs text-text-tertiary text-right mt-1">
            {anchor.length} / 300 · 给得越具体，解读越避开「相信你的直觉」这种空话
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <Button type="submit" size="lg">
            ✦ 开始抽牌
          </Button>
        </div>
      </form>
    </div>
  );
}

// ──────────────────────────────────────────────

function ShuffleCeremony({ question }: { question: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 text-center">
      {/* 呼吸光环 */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-accent/10 animate-ping" style={{ animationDuration: "2.4s" }} />
        <div className="absolute inset-4 rounded-full bg-accent/15 animate-ping" style={{ animationDuration: "1.8s", animationDelay: "0.3s" }} />
        <div className="relative w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center text-3xl text-accent">
          ◐
        </div>
      </div>

      <div className="space-y-2 max-w-md">
        <p className="text-text font-serif text-lg md:text-xl italic">
          🌀 请在心中默念你的问题……
        </p>
        <p className="text-text-secondary text-sm">
          牌正在为你洗净、排列……
        </p>
        {question && (
          <p className="text-text-tertiary text-sm italic pt-4 border-t border-border mt-4">
            「{question}」
          </p>
        )}
      </div>
    </div>
  );
}
