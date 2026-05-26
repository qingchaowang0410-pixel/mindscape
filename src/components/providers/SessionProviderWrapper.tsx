"use client";

import { SessionProvider } from "next-auth/react";

/**
 * 客户端 SessionProvider 壳层。
 * 让根 layout 是 server component 同时让下游能用 useSession()。
 */
export function SessionProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionProvider>{children}</SessionProvider>;
}
