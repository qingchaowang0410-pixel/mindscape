import type { Metadata } from "next";
import { SpreadCard } from "@/components/spread/SpreadCard";
import { SPREADS, P0_SPREADS } from "@/lib/tarot";

export const metadata: Metadata = {
  title: "选择牌阵",
  description: "4 种牌阵：单张 / 三牌阵 / 五牌阵 / 凯尔特十字，按当下议题选一种。",
};

export default function SpreadsPage() {
  return (
    <main className="flex-1 px-4 md:px-6 py-16 md:py-24">
      <div className="container max-w-screen-xl mx-auto">
        <header className="text-center mb-12 md:mb-16 max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            Spreads
          </p>
          <h1 className="font-serif text-3xl md:text-5xl text-text font-medium mb-4 leading-tight">
            选一种和自己说话的方式
          </h1>
          <p className="text-text-secondary text-base leading-relaxed">
            不同的牌阵适合不同的议题。
            <br />
            点开任意一张卡片就可以开始。
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-16">
          {P0_SPREADS.map((key) => (
            <SpreadCard key={key} spread={SPREADS[key]} />
          ))}
        </div>

        <SpreadsGuide />
      </div>
    </main>
  );
}

function SpreadsGuide() {
  const rows = [
    { qns: "每日运势 / 当下能量", rec: "单张牌", time: "~2min" },
    { qns: "简单是非 / 二选一", rec: "单张牌 或 三牌阵", time: "~2-5min" },
    { qns: "感情 / 关系", rec: "三牌阵（关系版）", time: "~5min" },
    { qns: "事业决策 / 行动方向", rec: "五牌阵（菱形）", time: "~7min" },
    { qns: "重大转折 / 复杂局面", rec: "凯尔特十字", time: "~12min" },
    { qns: "了解自己 / 内在成长", rec: "五牌阵", time: "~7min" },
  ];

  return (
    <section className="max-w-3xl mx-auto bg-surface/40 backdrop-blur-sm border border-border rounded-xl p-6 md:p-8">
      <h2 className="font-serif text-xl text-text font-medium mb-5">
        🧭 不知道选哪个？
      </h2>
      <div className="divide-y divide-border text-sm">
        {rows.map((r) => (
          <div
            key={r.qns}
            className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_60px] gap-3 py-3 items-baseline"
          >
            <span className="text-text-secondary">{r.qns}</span>
            <span className="text-accent font-medium">{r.rec}</span>
            <span className="hidden md:inline text-text-tertiary text-xs font-mono text-right">
              {r.time}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
