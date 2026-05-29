"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Stage = "input" | "sent";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginClient() {
  const search = useSearchParams();
  // /login?check=email 是 Auth.js 默认 verifyRequest 跳转，直接展示 sent 态
  const initialStage: Stage = search?.get("check") === "email" ? "sent" : "input";

  const [stage, setStage] = useState<Stage>(initialStage);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSend() {
    setError("");
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError("请填写有效的邮箱地址");
      return;
    }
    setLoading(true);
    try {
      const result = await signIn("email", {
        email: trimmed,
        redirect: false,
        callbackUrl: "/history",
      });
      if (!result || result.error) {
        setError("邮件发送失败，请稍后再试");
        return;
      }
      setStage("sent");
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  if (stage === "sent") {
    return <SentState email={email} onResend={() => setStage("input")} />;
  }

  return (
    <div className="bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex flex-col gap-5"
      >
        <div>
          <label
            htmlFor="email"
            className="block text-xs uppercase tracking-[0.12em] text-text-tertiary mb-2"
          >
            邮箱地址
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={cn(
              "w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text",
              "placeholder:text-text-quaternary focus:outline-none focus:border-accent",
              "focus:bg-surface transition-colors duration-200",
            )}
          />
        </div>

        {error && <p className="text-error text-sm">{error}</p>}

        <Button
          type="submit"
          size="lg"
          disabled={loading || !email}
          className="w-full"
        >
          {loading ? "发送中…" : "发送登录链接"}
        </Button>

        <p className="text-xs text-text-tertiary text-center leading-relaxed">
          我们会发一封登录邮件到你的邮箱<br />
          点邮件里的链接即可自动登录，无需密码。
        </p>
      </form>

      <p className="mt-6 pt-5 border-t border-border text-xs text-text-tertiary text-center leading-relaxed">
        登录即视为同意{" "}
        <a href="/terms" className="text-text-secondary hover:text-accent">
          用户协议
        </a>{" "}
        与{" "}
        <a href="/privacy" className="text-text-secondary hover:text-accent">
          隐私政策
        </a>
      </p>
    </div>
  );
}

function SentState({
  email,
  onResend,
}: {
  email: string;
  onResend: () => void;
}) {
  return (
    <div className="bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 text-center">
      <div className="w-12 h-12 mx-auto mb-5 rounded-full bg-accent-muted border border-accent/30 flex items-center justify-center text-2xl text-accent">
        ✉
      </div>
      <h2 className="font-serif text-xl text-text font-medium mb-3">
        请查收邮件
      </h2>
      <p className="text-text-secondary text-sm leading-relaxed mb-6">
        {email ? (
          <>
            登录链接已发到 <span className="text-text font-mono">{email}</span>
            <br />
          </>
        ) : (
          <>
            登录链接已发到你的邮箱。
            <br />
          </>
        )}
        点邮件里的「✦ 登录心境」按钮即可登录。
      </p>
      <div className="text-xs text-text-tertiary space-y-2 mb-6">
        <p>· 链接 10 分钟内有效</p>
        <p>· 找不到邮件？检查一下垃圾邮件文件夹</p>
      </div>
      <button
        type="button"
        onClick={onResend}
        className="text-xs text-accent hover:text-accent-hover underline-offset-4 hover:underline"
      >
        换个邮箱 / 重新发送
      </button>
    </div>
  );
}
