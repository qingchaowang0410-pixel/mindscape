"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/spreads", label: "牌阵" },
  { href: "/about", label: "关于" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-320",
        scrolled
          ? "bg-bg/70 backdrop-blur-md border-b border-border"
          : "bg-transparent",
      )}
      aria-label="主导航"
    >
      <div className="container max-w-screen-xl mx-auto flex items-center justify-between px-4 md:px-6 h-14 md:h-16">
        <Link
          href="/"
          className="font-display text-xl md:text-2xl font-medium tracking-wide text-text hover:text-accent transition-colors"
        >
          心境<span className="text-text-tertiary text-sm font-sans ml-2 hidden sm:inline">Mindscape</span>
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                  active
                    ? "text-accent"
                    : "text-text-secondary hover:text-text",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
