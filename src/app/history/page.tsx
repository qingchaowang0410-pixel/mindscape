/**
 * 占卜历史列表 —— 需登录
 * Server Component：直接从数据库取数据 SSR，避免初次加载额外的 API 来回
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/client";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "我的历史",
  description: "查看你的占卜历史",
};

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/history");
  }

  const items = await prisma.reading.findMany({
    where: { userId: session.user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      spread: true,
      spreadName: true,
      question: true,
      seed: true,
      timeFactor: true,
      createdAt: true,
    },
  });

  return (
    <main className="flex-1 px-4 md:px-6 py-12 md:py-16">
      <div className="container max-w-3xl mx-auto">
        <header className="flex items-baseline justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-accent mb-2">
              History
            </p>
            <h1 className="font-serif text-3xl md:text-4xl text-text font-medium">
              我的历史
            </h1>
          </div>
          <Button href="/spreads" size="sm" variant="ghost">
            ✦ 新的抽牌
          </Button>
        </header>

        {items.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-3">
            {items.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/history/${r.id}`}
                  className="block bg-surface/60 backdrop-blur-sm border border-border rounded-xl p-5 hover:border-border-hover hover:bg-surface-hover transition-all duration-200"
                >
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <span className="text-accent text-sm font-medium">
                      {r.spreadName}
                    </span>
                    <time
                      className="text-text-tertiary text-xs font-mono shrink-0"
                      dateTime={r.createdAt.toISOString()}
                    >
                      {formatDate(r.createdAt)}
                    </time>
                  </div>
                  <p className="text-text text-sm leading-relaxed line-clamp-2">
                    {r.question || (
                      <span className="italic text-text-tertiary">
                        （未输入问题）
                      </span>
                    )}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="text-5xl text-text-quaternary mb-4">◯</div>
      <h2 className="font-serif text-xl text-text font-medium mb-2">
        还没有占卜历史
      </h2>
      <p className="text-text-tertiary text-sm mb-6">
        每次抽牌后会自动保存在这里
      </p>
      <Button href="/spreads" size="md">
        ✦ 开始第一次抽牌
      </Button>
    </div>
  );
}

function formatDate(d: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟前`;
  if (diffMin < 24 * 60) return `${Math.floor(diffMin / 60)} 小时前`;
  if (diffMin < 7 * 24 * 60) return `${Math.floor(diffMin / (24 * 60))} 天前`;
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
