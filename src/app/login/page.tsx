import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginClient } from "./LoginClient";

export const metadata: Metadata = {
  title: "登录",
  description: "手机号 + 验证码登录心境",
};

export default function LoginPage() {
  return (
    <main className="flex-1 px-4 md:px-6 py-16 md:py-24">
      <div className="container max-w-md mx-auto">
        <header className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            Sign In
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-text font-medium mb-3">
            登录或注册
          </h1>
          <p className="text-text-tertiary text-sm">
            一次手机号验证，下次自动登录
          </p>
        </header>

        <Suspense fallback={null}>
          <LoginClient />
        </Suspense>
      </div>
    </main>
  );
}
