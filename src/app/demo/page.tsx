import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoClient } from "./DemoClient";

export const metadata: Metadata = {
  title: "抽牌引擎预览",
  description: "Task #4 验证：drawCards() 真随机抽牌 + 3D 翻牌动效",
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  // 生产环境 404，避免普通用户进入工程预览页
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="flex-1 flex flex-col px-4 md:px-8 py-12 md:py-20 max-w-6xl mx-auto w-full">
      <header className="text-center mb-12 md:mb-16">
        <p className="text-xs uppercase tracking-[0.18em] text-accent mb-4">
          Engine Preview · Task #4
        </p>
        <h1 className="hero-title font-display text-4xl md:text-6xl font-medium leading-tight mb-4">
          抽牌引擎预览
        </h1>
        <p className="text-text-secondary text-base max-w-xl mx-auto">
          选一种牌阵，输入你想问的（也可以留空），看看牌会说些什么。
          <br />
          <span className="text-text-tertiary text-sm">
            真实首页与解读页将在 Task #6 完成，这里仅展示核心抽牌+翻牌效果。
          </span>
        </p>
      </header>

      <DemoClient />
    </main>
  );
}
