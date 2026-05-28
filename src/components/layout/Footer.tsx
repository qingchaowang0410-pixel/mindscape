import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="container max-w-screen-xl mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          {/* Brand */}
          <div className="max-w-sm">
            <p className="font-display text-lg text-text mb-2">心境 Mindscape</p>
            <p className="text-text-tertiary text-sm leading-relaxed">
              一面安静的镜子，一段诚实的对话。
              <br />
              本工具仅供自我觉察使用，不构成任何决策建议。
            </p>
          </div>

          {/* Links */}
          <nav className="flex gap-8 text-sm" aria-label="底部导航">
            <div>
              <p className="text-text-tertiary uppercase tracking-[0.12em] text-xs mb-3">
                探索
              </p>
              <ul className="space-y-2">
                <li>
                  <Link href="/spreads" className="text-text-secondary hover:text-accent transition-colors">
                    牌阵
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-text-secondary hover:text-accent transition-colors">
                    关于
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-text-tertiary uppercase tracking-[0.12em] text-xs mb-3">
                法律
              </p>
              <ul className="space-y-2">
                <li>
                  <Link href="/privacy" className="text-text-secondary hover:text-accent transition-colors">
                    隐私政策
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-text-secondary hover:text-accent transition-colors">
                    用户协议
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs text-text-tertiary">
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
            <p>© {new Date().getFullYear()} 心境 Mindscape · 心理映照工具</p>
            {process.env.NEXT_PUBLIC_ICP_NUMBER && (
              <a
                href="https://beian.miit.gov.cn/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-text-secondary transition-colors"
              >
                {process.env.NEXT_PUBLIC_ICP_NUMBER}
              </a>
            )}
          </div>
          <p className="italic">
            「牌显示的是当下能量，你的选择随时可以改变走向」
          </p>
        </div>
      </div>
    </footer>
  );
}
