import Link from "next/link";
import { HeroTitle } from "@/components/marketing/HeroTitle";
import { CardsMarquee } from "@/components/marketing/CardsMarquee";
import { SpreadCard } from "@/components/spread/SpreadCard";
import { Button } from "@/components/ui/Button";
import { SPREADS, P0_SPREADS } from "@/lib/tarot";

export default function HomePage() {
  return (
    <main className="flex-1">
      {/* ─── 第 1 屏：Hero ─── */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center px-6 text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-accent mb-6 animate-[fade-up_600ms_ease-out_forwards] opacity-0 [animation-delay:0.1s]">
          Mindscape · 心境
        </p>

        <HeroTitle
          lines={["看见你已经知道", "但尚未说出口的"]}
          className="text-[2.2rem] sm:text-5xl md:text-7xl lg:text-8xl mb-10 max-w-4xl"
        />

        <p className="text-text-secondary text-base md:text-lg max-w-xl leading-relaxed mb-12 reveal animate-[fade-up_800ms_ease-out_1.4s_forwards]">
          一面安静的镜子，一段诚实的对话。
          <br className="hidden sm:inline" />
          基于塔罗符号体系的 AI 心灵指引工具。
        </p>

        <div className="flex flex-col sm:flex-row gap-3 reveal animate-[fade-up_800ms_ease-out_1.6s_forwards]">
          <Button href="/spreads" size="lg">
            ✦ 开始一次抽牌
          </Button>
          <Button href="/about" size="lg" variant="secondary">
            了解我们
          </Button>
        </div>

        {/* 滚动提示 */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-text-tertiary text-xs uppercase tracking-[0.18em] animate-pulse">
          ↓ 选一种牌阵
        </div>
      </section>

      {/* ─── 第 2 屏：4 个牌阵卡片 ─── */}
      <section className="px-4 md:px-6 py-20 md:py-28">
        <div className="container max-w-screen-xl mx-auto">
          <header className="text-center mb-12 md:mb-16">
            <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
              Spreads · 牌阵
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-text font-medium mb-4">
              选一种和自己说话的方式
            </h2>
            <p className="text-text-secondary text-base max-w-xl mx-auto">
              不是占卜，是给自己的一次提问。
              <br />
              不同的牌阵照见不同的角度。
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {P0_SPREADS.map((key) => (
              <SpreadCard key={key} spread={SPREADS[key]} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── 第 3 屏：78 张牌横滚带 ─── */}
      <section className="py-12 md:py-20">
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            22 Major + 56 Minor
          </p>
          <h2 className="font-serif text-2xl md:text-3xl text-text font-medium">
            78 张牌，每一张都是一面镜子
          </h2>
        </div>
        <CardsMarquee />
      </section>

      {/* ─── 第 4 屏：价值主张 + 二次 CTA ─── */}
      <section className="px-4 md:px-6 py-20 md:py-28">
        <div className="container max-w-screen-md mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            Why Mindscape
          </p>
          <h2 className="font-serif text-3xl md:text-5xl text-text font-medium mb-12 leading-tight">
            <span className="hero-title">不预测命运</span>
            <br />
            只递给你一面镜子
          </h2>

          <div className="grid md:grid-cols-3 gap-6 mb-16 text-left">
            {VALUE_POINTS.map((p) => (
              <article
                key={p.title}
                className="bg-surface/40 backdrop-blur-sm border border-border rounded-xl p-6"
              >
                <p className="font-serif text-accent text-2xl mb-3">{p.emoji}</p>
                <h3 className="font-serif text-text text-lg font-medium mb-2">
                  {p.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {p.body}
                </p>
              </article>
            ))}
          </div>

          <Button href="/spreads" size="lg">
            ✦ 开始一次抽牌
          </Button>

          <p className="mt-8 text-text-tertiary text-xs">
            未登录可免费体验完整流程 ·{" "}
            <Link href="/privacy" className="underline-offset-4 hover:underline hover:text-text-secondary">
              隐私政策
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

const VALUE_POINTS = [
  {
    emoji: "🪞",
    title: "镜子，不是水晶球",
    body: "我们不替你预测未来。每张牌只是把你已经知道但尚未说出口的东西映照出来。",
  },
  {
    emoji: "🚪",
    title: "落点是「下一步」",
    body: "禁用「相信直觉」「保持平衡」等空话。每次解读都给出本周可执行的具体行动。",
  },
  {
    emoji: "🌑",
    title: "你才是主语",
    body: "牌显示当下能量，你的选择随时可以改变走向。主权永远在你这里。",
  },
];
