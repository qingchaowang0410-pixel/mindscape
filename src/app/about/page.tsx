import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "关于",
  description: "心境 Mindscape — 不预测命运，只递给你一面镜子。",
};

export default function AboutPage() {
  return (
    <main className="flex-1 px-4 md:px-6 py-16 md:py-24">
      <article className="container max-w-2xl mx-auto">
        <header className="mb-12 text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-accent mb-3">
            About
          </p>
          <h1 className="hero-title font-display text-4xl md:text-6xl font-medium mb-6">
            不预测命运
          </h1>
          <p className="text-text-secondary text-lg italic">
            只递给你一面镜子。
          </p>
        </header>

        <div className="prose-reading space-y-6">
          <p>
            「心境」是一款基于塔罗符号体系的 AI 自我觉察工具。
          </p>
          <p>
            我们不是占卜 App，也不算命。塔罗 78 张牌在这里被当作
            <strong className="text-text">「心理映照符号」</strong>
            ——配合大模型，把你心里已经知道、但还没说出口的东西，温柔地映照出来。
          </p>

          <h2 className="font-serif text-2xl text-text font-medium mt-12 mb-4">
            三条原则
          </h2>
          <ul className="space-y-3">
            <li>
              <strong className="text-accent">Presence-first：</strong>
              先共情再解读。每次解读都是对话，不是宣判。
            </li>
            <li>
              <strong className="text-accent">Agency-first：</strong>
              所有解读的落点是「你可以怎么选」，而不是「命运会怎么样」。主权永远在你这里。
            </li>
            <li>
              <strong className="text-accent">Non-clinical：</strong>
              日常的纠结、焦虑、犹豫是正常的人类体验。不把它们医疗化。
            </li>
          </ul>

          <h2 className="font-serif text-2xl text-text font-medium mt-12 mb-4">
            我们禁用的话术
          </h2>
          <p>
            「相信你的直觉」「新的机会即将到来」「宇宙会给你答案」——
            这些话对谁都成立，所以对谁都没用。在「心境」里，每次解读都会给出一个
            <strong className="text-text">本周可执行的具体行动</strong>
            （比如「下午 3 点前发那条消息」），而不是空泛的建议。
          </p>

          <h2 className="font-serif text-2xl text-text font-medium mt-12 mb-4">
            安全边界
          </h2>
          <p>
            我们不做：医疗诊断、法律建议、具体投资指导、替你做人生重大决定。
            <br />
            如果你在解读中表达明确的自伤意图，AI 会立刻停止占卜，给你心理援助热线。
          </p>
          <p className="text-text-secondary text-sm italic mt-8">
            「牌显示的是当下能量，你的选择随时可以改变走向。」
          </p>
        </div>
      </article>
    </main>
  );
}
