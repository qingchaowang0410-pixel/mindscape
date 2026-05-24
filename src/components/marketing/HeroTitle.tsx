"use client";

import { useEffect, useRef } from "react";

interface HeroTitleProps {
  /** 字符串数组，每个数组项渲染为独立的一行 */
  lines: string[];
  className?: string;
}

/**
 * SplitText 效果：把每个字符切成独立 span，按 stagger 0.05s 入场。
 * 配合 globals.css 的 .hero-char + split-text-enter keyframes。
 */
export function HeroTitle({ lines, className }: HeroTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chars = ref.current.querySelectorAll<HTMLSpanElement>(".hero-char");
    chars.forEach((char, i) => {
      char.style.animationDelay = `${i * 0.04}s`;
    });
  }, [lines]);

  return (
    <h1
      ref={ref}
      className={`hero-title font-display font-medium leading-[1.1] ${className ?? ""}`}
    >
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {[...line].map((ch, idx) => (
            <span
              key={`${lineIdx}-${idx}`}
              className="hero-char"
              aria-hidden={ch === " " ? "true" : undefined}
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
