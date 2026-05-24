"use client";

import { MAJOR_ARCANA } from "@/lib/tarot";

/**
 * 78 张牌名横滚带 — 第 3 个爆点位（首页底部）。
 * 纯 CSS keyframes，性能成本极低（仅 transform 单层）。
 */
export function CardsMarquee() {
  // 复制一次保证滚动无缝
  const sequence = [...MAJOR_ARCANA, ...MAJOR_ARCANA];

  return (
    <div
      className="relative overflow-hidden border-y border-border py-6 select-none"
      role="presentation"
      aria-hidden="true"
    >
      {/* 左右渐隐遮罩 */}
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-bg to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-bg to-transparent z-10 pointer-events-none" />

      <div className="flex gap-8 animate-[cards-marquee_60s_linear_infinite]">
        {sequence.map((name, i) => (
          <span
            key={i}
            className="font-serif text-xl md:text-2xl text-text-tertiary whitespace-nowrap shrink-0 tracking-wider"
          >
            <span className="text-accent mr-3">◐</span>
            {name}
          </span>
        ))}
      </div>

      <style>{`
        @keyframes cards-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
