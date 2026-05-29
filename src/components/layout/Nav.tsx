"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/spreads", label: "牌阵" },
  { href: "/about", label: "关于" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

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

          {/* 登录态 */}
          {status === "loading" ? (
            <span className="px-3 py-1.5 text-sm text-text-tertiary">…</span>
          ) : session?.user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="ml-1 inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text rounded-md transition-colors"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <span className="w-6 h-6 rounded-full bg-accent-muted border border-accent/30 inline-flex items-center justify-center text-accent text-xs uppercase">
                  {session.user.email?.[0] ?? session.user.nickname?.[0] ?? "我"}
                </span>
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg overflow-hidden"
                  role="menu"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <p className="px-3 py-2 text-xs text-text-tertiary border-b border-border font-mono truncate">
                    {session.user.email ?? "已登录"}
                  </p>
                  <Link
                    href="/history"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-sm text-text-secondary hover:text-text hover:bg-surface-hover"
                  >
                    我的历史
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:text-text hover:bg-surface-hover border-t border-border"
                  >
                    退出登录
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-1 px-3 py-1.5 text-sm font-medium text-accent hover:text-accent-hover rounded-md transition-colors"
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
