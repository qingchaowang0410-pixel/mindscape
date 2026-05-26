/**
 * 历史详情 + 用相同 seed 重新解读
 *
 * 本页 SSR 取数据；客户端 Hydrate 后用 ReadingStream 重新触发 AI 解读。
 * 卡片直接渲染（不重新跑动画），保持"回顾"语义。
 */

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/client";
import { TarotCard } from "@/components/tarot/TarotCard";
import { ReadingStream } from "@/components/reading/ReadingStream";
import { Button } from "@/components/ui/Button";
import type { DrawnCard, DrawResult, SpreadKey, TimeFactor } from "@/lib/tarot";

type RouteParams = Promise<{ id: string }>;

const TIME_FACTOR_LABEL: Record<TimeFactor, string> = {
  morning: "早晨（火 / 风元素活跃期）",
  afternoon: "午后（水 / 土元素活跃期）",
  night: "夜晚（灵性 / 潜意识活跃期）",
};

export default async function HistoryDetailPage({
  params,
}: {
  params: RouteParams;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/history/${id}`);
  }

  const r = await prisma.reading.findFirst({
    where: { id, userId: session.user.id, deletedAt: null },
  });
  if (!r) notFound();

  const cards = JSON.parse(r.cardsJson) as DrawnCard[];
  const draw: DrawResult = {
    seed: r.seed,
    spread: r.spread as SpreadKey,
    spreadName: r.spreadName,
    question: r.question,
    timeFactor: r.timeFactor as TimeFactor,
    timeFactorLabel: TIME_FACTOR_LABEL[r.timeFactor as TimeFactor],
    cards,
    drawnAt: r.createdAt.toISOString(),
  };

  return (
    <main className="flex-1 px-4 md:px-6 py-12 md:py-16">
      <div className="container max-w-screen-lg mx-auto">
        <header className="mb-10 md:mb-14">
          <Link
            href="/history"
            className="inline-block text-text-tertiary text-sm hover:text-text-secondary transition-colors mb-6"
          >
            ← 返回历史
          </Link>
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            {draw.spreadName} · {draw.cards.length} 张
          </p>
          {draw.question && (
            <h1 className="font-serif text-2xl md:text-3xl text-text font-medium italic">
              「{draw.question}」
            </h1>
          )}
          <p className="mt-3 text-text-tertiary text-xs font-mono">
            🕐 {draw.timeFactorLabel} · 🌱 seed: {draw.seed} · {new Date(draw.drawnAt).toLocaleString("zh-CN")}
          </p>
        </header>

        {/* 牌阵（已翻开） */}
        <section className="flex flex-wrap justify-center gap-4 md:gap-6 mb-10">
          {draw.cards.map((card, idx) => (
            <TarotCard
              key={idx}
              card={card}
              flipped={true}
              delay={0}
            />
          ))}
        </section>

        {/* 重新触发 AI 解读 */}
        <ReadingStream draw={draw} />

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Button href={`/draw/${draw.spread}`} size="md">
            ✦ 再抽一次（同牌阵）
          </Button>
          <Button href="/history" size="md" variant="ghost">
            返回历史
          </Button>
        </div>
      </div>
    </main>
  );
}
