"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const COOLDOWN_SEC = 60;

type Step = "phone" | "code";

export function LoginClient() {
  const router = useRouter();
  const search = useSearchParams();
  const callbackUrl = search?.get("callbackUrl") ?? "/history";

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [devCode, setDevCode] = useState<string>("");
  const codeInputRef = useRef<HTMLInputElement>(null);

  // 倒计时
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function handleSend() {
    setError("");
    if (!/^1\d{10}$/.test(phone)) {
      setError("手机号格式不正确（11 位中国大陆手机号）");
      return;
    }
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = (await resp.json()) as {
        ok: boolean;
        message?: string;
        devCode?: string;
        provider?: string;
      };
      if (!resp.ok || !data.ok) {
        setError(data.message ?? "验证码发送失败");
        return;
      }
      if (data.devCode) {
        // 开发期：mock 模式服务端会回传 code，直接显示
        setDevCode(data.devCode);
      }
      setStep("code");
      setCooldown(COOLDOWN_SEC);
      setTimeout(() => codeInputRef.current?.focus(), 50);
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    setError("");
    if (!/^\d{6}$/.test(code)) {
      setError("请输入 6 位验证码");
      return;
    }
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        phone,
        code,
        redirect: false,
      });
      if (!result || result.error) {
        setError("验证码错误或已过期");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("登录失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-surface/60 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "phone") handleSend();
          else handleLogin();
        }}
        className="flex flex-col gap-5"
      >
        <div>
          <label
            htmlFor="phone"
            className="block text-xs uppercase tracking-[0.12em] text-text-tertiary mb-2"
          >
            手机号
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={phone}
            disabled={step === "code"}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            placeholder="请输入 11 位手机号"
            className={cn(
              "w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text",
              "placeholder:text-text-quaternary focus:outline-none focus:border-accent",
              "focus:bg-surface transition-colors duration-200",
              "disabled:opacity-60 disabled:cursor-not-allowed",
            )}
          />
        </div>

        {step === "code" && (
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="code"
                className="text-xs uppercase tracking-[0.12em] text-text-tertiary"
              >
                验证码
              </label>
              <button
                type="button"
                onClick={handleSend}
                disabled={cooldown > 0 || loading}
                className="text-xs text-accent disabled:text-text-tertiary disabled:cursor-not-allowed hover:underline underline-offset-2"
              >
                {cooldown > 0 ? `${cooldown}s 后可重发` : "重新发送"}
              </button>
            </div>
            <input
              id="code"
              ref={codeInputRef}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6 位数字"
              className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-quaternary focus:outline-none focus:border-accent focus:bg-surface transition-colors duration-200 tracking-[0.5em] font-mono text-lg text-center"
            />
            {devCode && (
              <p className="mt-2 text-xs text-warning bg-warning/10 border border-warning/30 rounded px-3 py-2">
                🛠️ 开发模式（Mock SMS）：验证码为{" "}
                <code className="font-mono">{devCode}</code>
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="text-error text-sm">{error}</p>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={loading || (step === "phone" ? !phone : !code)}
          className="w-full"
        >
          {loading
            ? "处理中…"
            : step === "phone"
              ? "获取验证码"
              : "登录"}
        </Button>

        {step === "code" && (
          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setCode("");
              setDevCode("");
              setError("");
            }}
            className="text-xs text-text-tertiary hover:text-text-secondary underline-offset-2 hover:underline self-center"
          >
            换个手机号
          </button>
        )}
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
