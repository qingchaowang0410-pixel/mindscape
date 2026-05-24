/**
 * 占位首页 — Task #3 scaffold 阶段
 * 真正的首页实现在 Task #6（含 SplitText / ShinyText / Spotlight 等签名动效）
 * 这里只验证：CSS 变量、@theme 映射、字体加载、Aurora 背景可用
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-eyebrow text-xs uppercase tracking-[0.12em] text-accent mb-6">
        Mindscape · 心境
      </p>

      <h1 className="hero-title font-display text-5xl md:text-7xl font-medium leading-tight mb-8 max-w-3xl">
        看见你已经知道
        <br />
        但尚未说出口的
      </h1>

      <p className="text-text-secondary text-base md:text-lg max-w-xl leading-relaxed mb-12">
        一面安静的镜子，一段诚实的对话。
        <br />
        本工具仅供自我觉察使用，不构成任何决策建议。
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href="/demo"
          className="px-7 py-3.5 bg-accent text-bg font-medium rounded-md hover:bg-accent-hover hover:shadow-[0_0_32px_rgba(232,200,133,0.25)] transition-all duration-240 hover:-translate-y-0.5"
        >
          ✦ 体验抽牌引擎
        </a>
        <a
          href="#"
          aria-disabled
          className="px-7 py-3.5 border border-border-hover text-text-secondary font-medium rounded-md cursor-not-allowed opacity-60"
        >
          了解更多 · 即将开放
        </a>
      </div>

      <p className="mt-16 text-text-tertiary text-xs font-mono">
        skeleton @ task #3 + #4 · 真实首页见 task #6
      </p>
    </main>
  );
}
