"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import type { SpreadDef } from "@/lib/tarot";
import { cn } from "@/lib/cn";

interface SpreadCardProps {
  spread: SpreadDef;
  /** 是否启用 spotlight 跟随光（仅 hover 设备） */
  spotlight?: boolean;
  className?: string;
}

const SYMBOLS: Record<string, string> = {
  single: "◯",
  three: "◯ ◯ ◯",
  diamond: "◇",
  moon: "🌑 🌓 🌕 🌗",
  horseshoe: "◯ ◯ ◯ ◯ ◯ ◯ ◯",
  celtic: "✚",
};

export function SpreadCard({ spread, spotlight = true, className }: SpreadCardProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  function onMove(e: MouseEvent<HTMLAnchorElement>) {
    if (!spotlight || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <Link
      ref={ref}
      href={`/draw/${spread.key}`}
      onMouseMove={onMove}
      className={cn(
        "spotlight group block bg-surface/60 backdrop-blur-sm border border-border rounded-xl p-6 transition-all duration-medium hover:border-border-hover hover:bg-surface-hover hover:-translate-y-1",
        className,
      )}
    >
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="font-serif text-xl md:text-2xl text-text font-medium">
          {spread.name}
        </h3>
        <span className="text-text-tertiary text-xs font-mono tracking-wider">
          ~{spread.estimateMinutes}min
        </span>
      </div>

      <div className="font-display text-accent text-2xl md:text-3xl mb-4 tracking-widest opacity-80 group-hover:opacity-100 transition-opacity">
        {SYMBOLS[spread.key] ?? "◐"}
      </div>

      <p className="text-text-secondary text-sm leading-relaxed mb-6 min-h-[2.5rem]">
        {spread.description}
      </p>

      <div className="flex items-center justify-between text-xs">
        <span className="text-text-tertiary">
          {spread.positions.length} 张牌
        </span>
        <span className="text-accent inline-flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
          开始 →
        </span>
      </div>
    </Link>
  );
}
