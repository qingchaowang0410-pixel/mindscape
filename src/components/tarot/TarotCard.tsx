"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { DrawnCard } from "@/lib/tarot";

interface TarotCardProps {
  card: DrawnCard;
  flipped: boolean;
  onFlip?: () => void;
  /** 翻牌动画延迟（秒） */
  delay?: number;
}

/**
 * 单张塔罗牌组件 — 3D 翻牌动效
 * 默认显示牌背（月相符号），flipped=true 时翻转露出牌面
 */
export function TarotCard({ card, flipped, onFlip, delay = 0 }: TarotCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center gap-3"
    >
      {/* 牌位标签 */}
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-tertiary">
        {card.position}
      </p>

      {/* 牌身（3D 翻转容器） */}
      <button
        type="button"
        onClick={onFlip}
        className={cn(
          "tarot-card relative w-[140px] h-[245px] md:w-[170px] md:h-[297px] rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg",
          flipped && "tarot-card--flipped",
        )}
        aria-label={flipped ? `${card.card} ${card.orientation}` : `第 ${card.position} 张牌（未翻开）`}
      >
        <div className="tarot-card__inner rounded-xl">
          {/* 牌背 */}
          <div className="tarot-card__back rounded-xl">
            <span className="text-5xl text-accent opacity-60 select-none drop-shadow-[0_0_20px_rgba(232,200,133,0.3)]">
              ◐
            </span>
          </div>

          {/* 牌面 */}
          <div
            className={cn(
              "tarot-card__face rounded-xl flex flex-col items-center justify-between p-4 md:p-5",
              card.orientation === "逆位" && "tarot-card__face--reversed",
            )}
          >
            {/* 顶部装饰边 */}
            <div className="w-full h-px bg-[color:var(--card-gold)] opacity-50" />

            {/* 中心符号区 */}
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="font-display text-3xl md:text-4xl text-[color:var(--card-ink)] mb-2">
                  {card.isMajor ? "✦" : card.card.charAt(0)}
                </p>
                {card.isMajor && (
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[color:var(--card-gold)]">
                    Major Arcana
                  </p>
                )}
              </div>
            </div>

            {/* 牌名 */}
            <div className="w-full">
              <div className="w-full h-px bg-[color:var(--card-gold)] opacity-50 mb-2" />
              <p className="font-serif text-base md:text-lg text-center text-[color:var(--card-ink)] tracking-wide">
                {card.card}
              </p>
            </div>
          </div>
        </div>
      </button>

      {/* 翻开后显示正逆位徽章 */}
      <div className="h-5">
        {flipped && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border",
              card.orientation === "正位"
                ? "text-accent border-accent/30 bg-accent-muted"
                : "text-accent-2 border-accent-2/30 bg-accent-2-muted",
            )}
          >
            {card.orientation === "正位" ? "⬆ 正位" : "⬇ 逆位"}
            {card.isMajor && " · 大阿卡纳"}
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
